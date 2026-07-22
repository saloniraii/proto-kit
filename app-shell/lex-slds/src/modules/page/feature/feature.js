import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import {
    getFeature,
    getFeatureBenefits,
    getFeaturePurchaseTiers,
    getFeatureResources,
    getFeatureAdvancedSteps,
    getFeatureRequiredSteps,
    getFeatureSectionLabel,
    getFeatureSteps,
    getFeatureTurnOnSteps,
    getFeatureUpgradeInfo,
    getPageHeaderState,
    getPurchaseType,
    setFeatureCardState,
    setFeatureOverride,
} from 'data/features';
import { takeNavSource } from 'data/navSource';
import { getCloud } from 'data/clouds';
import { getTemplatesForFeature } from 'data/agentforceTemplates';
import SetupNewConnectionModal from 'ui/setupNewConnectionModal';
import TurnOnConsentModal from 'ui/turnOnConsentModal';
import AddPartnerUsersEacModal from 'ui/addPartnerUsersEacModal';
import ObjectMappingFlowModal from 'ui/objectMappingFlowModal';

/**
 * Feature detail page — the destination of clicking the primary CTA on any
 * sfg-feature-card (except placeholder). Reads the feature id from the URL
 * (route param) and renders <sfg-page-header> in the state that matches the
 * source card, plus a placeholder body panel where per-feature configuration
 * will live once wired.
 *
 * The header state is derived from the card state via
 * getPageHeaderState() — see data/features.js for the mapping rationale.
 */
export default class Feature extends LightningElement {
    feature = null;
    navSource = null;

    // Set of PEC step ids that the user has completed in this session.
    // Drives the pecIncomplete → turnOnDisabled + turnOnHasDependency
    // chain: as long as any step in PEC is not in this set, the Turn
    // On section stays disabled with a dependency warning. Rebuilt via
    // reassignment (Set mutations don't trigger LWC reactivity) — see
    // handleStepCheckedChange / handleStepPrimaryAction.
    _completedPecStepIds = new Set();

    // Extra partner-connection rows appended during this session by the
    // Setup New Connection modal (fired from the Map Partner's Account
    // step). Passed to <sfg-partner-connections> via the additional-
    // connections @api so a fresh save shows up at the top of the table.
    _extraPartnerConnections = [];

    // ─── Turn On loading sequence (transient) ─────────────────────────
    // When the user flips the Turn On toggle from off to on, we don't
    // jump straight to the activated state — the section shows a
    // spinner ("This may take several minutes..."), every automation
    // step inside the section flips to the in-progress spinner, and
    // then each step marks complete at a 2s interval. When the last
    // step completes the section transitions to the on state and the
    // downstream Required / Advanced sections come out of hiding.
    //
    // Everything below is transient — no persistence. On navigate-
    // away-mid-flight, disconnectedCallback clears the timers so no
    // detached write happens; the user's click is effectively lost
    // and the feature stays not-activated. Re-clicking Turn On on
    // return kicks off a fresh sequence.
    _turnOnLoading = false;
    _completedTurnOnStepIds = new Set();
    _turnOnLoadingTimers = [];

    // ─── Nested-step loading (transient) ──────────────────────────────
    // Same animation contract as the Turn On section but scoped to a
    // single sfg-step that carries its own nestedSteps in the body slot
    // (e.g., the Required section's "Turn on Voice Recorders" step
    // holds a nested sfg-automation-steps timeline). When the user
    // flips such a step's toggle to on we run the same sequence:
    // the step's actions row becomes a spinner + message, each nested
    // automation step spins → completes at a 2s interval, and once the
    // last one lands we clear the loading flag and mark the outer
    // step as complete + toggle-on.
    //
    // Every collection reassigns to a new instance on write so LWC's
    // reactivity picks up the change (mutating a Set / plain object
    // in place doesn't trigger a re-render).
    _stepLoadingIds = new Set();
    _completedNestedByStepId = {};
    _userCompletedStepIds = new Set();
    _stepAnimationTimers = [];

    // ─── Just-completed-in-session flag (transient) ───────────────────
    // Set true the instant _checkAllStepsComplete flips the feature to
    // 'complete' during this page view. While true, the four setup
    // sections keep their pre-transition expanded/collapsed state
    // instead of snapping to the Completed-layout defaults (which
    // collapse everything). The flag is per-instance and resets to
    // false on the next mount, so nav-away → nav-back correctly
    // shows the collapsed Completed layout — matching the user's
    // rule: "don't collapse immediately; collapse on next visit".
    //
    // User manual toggles still take precedence via sfg-section's
    // own _internalExpanded — a section the user collapsed by hand
    // stays collapsed regardless of this flag.
    _justCompletedInSession = false;

    // ─── Agentforce template per-template state ───────────────────────
    // Each Agentforce feature page can host many <sfg-template-section>
    // instances (one per record returned by getTemplatesForFeature).
    // Every template carries four independent bits of user state that
    // survive nav-away → nav-back via sessionStorage:
    //
    //   activated  — the template's Turn On toggle has been flipped.
    //                One-way per product rule ("cannot be turned off").
    //   expanded   — main chevron open/closed. Defaults to closed
    //                so the page opens compactly and the user drills
    //                in intentionally.
    //   pecExpanded— once PEC is complete, controls the mini
    //                "Prerequisite Steps" collapsible inside the
    //                expanded body. Defaults to closed since PEC is
    //                done and no longer needs attention.
    //   completedPecStepIds — per-template PEC completion set.
    //                Drives the yellow container → mini collapse
    //                transition and unlocks the toggle from
    //                'disabled' → 'off'.
    //
    // Kept as four separate Sets/Maps rather than one nested object
    // so reassignment (LWC reactivity requirement) stays cheap and
    // the shape mirrors _completedPecStepIds / _userCompletedStepIds
    // above. Persisted together under a single `templateState` key
    // on the feature override so a single setFeatureOverride call
    // captures every dimension.
    _templateActivatedIds = new Set();
    _templateExpandedIds = new Set();
    _templatePecExpandedIds = new Set();
    _templateCompletedPecStepIds = {}; // { [templateId]: Set<stepId> }
    // Per-template post-turn-on step completion (Manage/Configure
    // steps in the expanded body). Once every id in a template's
    // Set matches every id in its samplePostTurnOnSteps list, the
    // header badge flips from "In Progress" → "Completed". Kept
    // alongside completedPecStepIds so both wipe together on hydrate.
    _templateCompletedStepIds = {}; // { [templateId]: Set<stepId> }

    // Transient turn-on loading (per template). Same contract as the
    // section-level _turnOnLoading + _turnOnLoadingTimers but keyed
    // by templateId so multiple templates can be in flight without
    // interfering. Cleared in disconnectedCallback.
    _templateLoadingIds = new Set();
    _templateLoadingTimers = {}; // { [templateId]: number[] }

    // ─── Scroll-position anchor (transient, one-shot) ─────────────────
    // When _checkAllStepsComplete flips the feature to Complete, the
    // monitor card gets inserted at the top of the body — pushing
    // every section (and the user's current viewport contents) down
    // by exactly that card's height. Without compensation the user
    // sees the page "jump" and loses their scroll place.
    //
    // Fix: right before the state mutation, snapshot the top offset of
    // a stable reference element (the first .feature-page__section,
    // i.e. PEC — always in the DOM whenever a Complete transition can
    // fire). renderedCallback then measures the same element's new
    // top offset, computes the delta, and adds it to the scrollable
    // ancestor's scrollTop. Net effect: the anchor (and everything
    // below it) stays pinned in the viewport, so the user only sees
    // the new monitor card if they explicitly scroll back to the top.
    //
    // One-shot — the getter is cleared as soon as it fires so
    // renderedCallback (which runs after every render) doesn't
    // repeatedly nudge the scroll position.
    _scrollAnchor = null;

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.feature = getFeature(id);
        }
        // Read the persisted nav source hint (see data/navSource). Passing
        // the current feature id activates the stale-target guard, so a
        // hint set for a different feature (e.g. the user hit back and
        // manually deep-linked elsewhere) won't shorten this breadcrumb.
        // On refresh the hint persists via sessionStorage, so the compact
        // crumb stays put — deep links from a cold tab still see nothing
        // and render the full breadcrumb.
        this.navSource = takeNavSource(id);
        this._seedPecCompletions();
        this._hydrateStepCompletions();
        this._hydrateTemplateState();
        this._maybeResumeMappingFlow();
    }

    /**
     * When the user navigates back from the Flow Builder page with
     * `?mapping=resume`, land them on the third and final step of the
     * Object Mapping Flow modal — the same "View Mapping" step the
     * HubSpot Direct Sync flow ends on. The flag is a single-shot;
     * clear it from the URL so a refresh doesn't reopen the modal.
     */
    _maybeResumeMappingFlow() {
        const raw = window.location.hash || window.location.search;
        if (!raw || !raw.includes('mapping=resume')) return;

        // Strip the flag from the URL so a refresh is idempotent.
        const idx = raw.indexOf('?');
        if (idx !== -1) {
            const path = raw.slice(0, idx);
            const params = new URLSearchParams(raw.slice(idx + 1));
            params.delete('mapping');
            const rest = params.toString();
            const next = rest ? `${path}?${rest}` : path;
            if (raw.startsWith('#')) {
                window.history.replaceState(null, '', next);
            } else {
                window.history.replaceState(null, '', next || window.location.pathname);
            }
        }

        // Open the terminal view-mapping step of the Direct Sync flow.
        Promise.resolve().then(() =>
            ObjectMappingFlowModal.open({
                size: 'large',
                label: 'Object and Field Mapping',
                mode: 'direct',
                startStep: 3,
            }),
        );
    }

    renderedCallback() {
        // LWC re-invokes this after every render (any reactive change);
        // the null-check keeps the common path free. Only fires the
        // compensation when _checkAllStepsComplete armed an anchor
        // just before mutating state (see _captureScrollAnchor).
        if (this._scrollAnchor) {
            this._applyScrollCompensation();
        }
    }

    /**
     * Seed the local PEC-completion set from the authored feature data.
     *
     * Product rule ("Keep Going" / in-progress, revised):
     *   • `in-progress` = active setup phase. PEC is fresh — the user
     *     has just committed to configuring the feature and must work
     *     through prerequisites step-by-step. Turn On stays disabled
     *     with a dependency warning until every PEC step is complete.
     *     Only per-step authored `state === 'complete'` (or manual +
     *     `completed === true`) counts as pre-done here; nothing is
     *     bulk-auto-completed.
     *   • `complete` / `view-only` / `monitor` = the feature is fully
     *     configured (or configured-and-locked). By definition PEC is
     *     done in those states, so auto-seed every PEC step id so the
     *     section reads "done" and pecIncomplete → turnOnDisabled
     *     correctly returns false without any user click.
     *
     * Called from both connectedCallback (initial mount) and
     * handleHeaderCta (when Get Started flips the card to in-progress)
     * so the two entry points stay in lockstep.
     */
    _seedPecCompletions() {
        const seed = new Set();
        const featureIsFullyOn = ['complete', 'view-only', 'monitor']
            .includes(this.feature?.state);
        for (const s of getFeatureSteps(this.feature)) {
            if (
                featureIsFullyOn ||
                s.state === 'complete' ||
                s.completed === true
            ) {
                seed.add(s.id);
            }
        }
        // Layer in any per-user PEC completions previously persisted to
        // the feature override (see data/features setFeatureOverride).
        // Session storage is the source of truth for "which steps the
        // user has ticked off in this session", so a nav-away → nav-back
        // (or a refresh) resumes exactly where they left off instead of
        // silently losing the user's progress.
        if (Array.isArray(this.feature?.completedPecStepIds)) {
            for (const id of this.feature.completedPecStepIds) seed.add(id);
        }
        this._completedPecStepIds = seed;
    }

    /**
     * Hydrate the Required/Advanced completion set from any persisted
     * ids on the feature override. Same rationale as
     * _seedPecCompletions: the user's per-step progress must survive
     * a nav-away / refresh so returning to the page resumes exactly
     * where they left off. Called from connectedCallback (initial
     * mount) and from handleHeaderCta after the Get-Started wipe so
     * the two entry points stay in lockstep.
     *
     * Always reassigns (either from the persisted array or an empty
     * Set) so a wipe-then-hydrate cycle correctly clears any
     * leftover in-memory state.
     */
    _hydrateStepCompletions() {
        this._userCompletedStepIds = Array.isArray(
            this.feature?.completedStepIds,
        )
            ? new Set(this.feature.completedStepIds)
            : new Set();
    }

    /** Snapshot the current PEC completion set to the feature override
     *  so it survives navigation, refresh, and re-entry to this page.
     *  MERGE-semantic (setFeatureOverride), so it doesn't disturb
     *  turnOnActivated, completedStepIds, or the base state. */
    _persistCompletedPecStepIds() {
        if (!this.feature?.id) return;
        setFeatureOverride(this.feature.id, {
            completedPecStepIds: Array.from(this._completedPecStepIds),
        });
    }

    /** Snapshot the current Required/Advanced completion set to the
     *  feature override. See _persistCompletedPecStepIds for
     *  rationale; this variant persists the _userCompletedStepIds
     *  bucket which serves both Required and Advanced. */
    _persistCompletedStepIds() {
        if (!this.feature?.id) return;
        setFeatureOverride(this.feature.id, {
            completedStepIds: Array.from(this._userCompletedStepIds),
        });
    }

    /**
     * Hydrate per-template state (activated / expanded / pecExpanded /
     * per-template PEC completions) from any persisted `templateState`
     * on the feature override. Same rationale as _hydrateStepCompletions:
     * a user who turned on Sales Coaching, then navigated back to the
     * landing, then re-opened the Agentforce feature page must see
     * Sales Coaching still ON and its steps still completed.
     *
     * Shape stored on the override (all fields optional per template):
     *   templateState: {
     *     [templateId]: {
     *       activated?: boolean,
     *       expanded?: boolean,
     *       pecExpanded?: boolean,
     *       completedPecStepIds?: string[],
     *       completedStepIds?: string[],  // post-turn-on steps
     *     }
     *   }
     *
     * Always reassigns so a wipe-then-hydrate cycle correctly clears
     * leftover in-memory state.
     */
    _hydrateTemplateState() {
        const persisted = this.feature?.templateState;
        const activated = new Set();
        const expanded = new Set();
        const pecExpanded = new Set();
        const completedPecByTemplate = {};
        const completedStepsByTemplate = {};
        if (persisted && typeof persisted === 'object') {
            for (const [tid, tstate] of Object.entries(persisted)) {
                if (!tstate) continue;
                if (tstate.activated) activated.add(tid);
                if (tstate.expanded) expanded.add(tid);
                if (tstate.pecExpanded) pecExpanded.add(tid);
                if (Array.isArray(tstate.completedPecStepIds)) {
                    completedPecByTemplate[tid] = new Set(
                        tstate.completedPecStepIds,
                    );
                }
                if (Array.isArray(tstate.completedStepIds)) {
                    completedStepsByTemplate[tid] = new Set(
                        tstate.completedStepIds,
                    );
                }
            }
        }
        this._templateActivatedIds = activated;
        this._templateExpandedIds = expanded;
        this._templatePecExpandedIds = pecExpanded;
        this._templateCompletedPecStepIds = completedPecByTemplate;
        this._templateCompletedStepIds = completedStepsByTemplate;
    }

    /** Snapshot the full per-template state map onto the feature
     *  override. MERGE-semantic — every call rebuilds the
     *  `templateState` object from the current in-memory Sets/Maps
     *  and writes the whole thing back, since we treat templateState
     *  as an all-or-nothing bag. Individual toggle / step handlers
     *  call this after any mutation. */
    _persistTemplateState() {
        if (!this.feature?.id) return;
        const templates = getTemplatesForFeature(this.feature.id);
        const templateState = {};
        for (const t of templates) {
            const completedPecSet = this._templateCompletedPecStepIds[t.id];
            const completedStepSet = this._templateCompletedStepIds[t.id];
            const activated = this._templateActivatedIds.has(t.id);
            const expanded = this._templateExpandedIds.has(t.id);
            const pecExpanded = this._templatePecExpandedIds.has(t.id);
            // Only write an entry if any dimension differs from the
            // pristine default — keeps the sessionStorage payload
            // trim and avoids leaking bookkeeping keys for templates
            // the user hasn't touched.
            const hasCompletedPec = completedPecSet && completedPecSet.size > 0;
            const hasCompletedSteps =
                completedStepSet && completedStepSet.size > 0;
            if (
                !activated &&
                !expanded &&
                !pecExpanded &&
                !hasCompletedPec &&
                !hasCompletedSteps
            ) {
                continue;
            }
            templateState[t.id] = {
                ...(activated && { activated: true }),
                ...(expanded && { expanded: true }),
                ...(pecExpanded && { pecExpanded: true }),
                ...(hasCompletedPec && {
                    completedPecStepIds: Array.from(completedPecSet),
                }),
                ...(hasCompletedSteps && {
                    completedStepIds: Array.from(completedStepSet),
                }),
            };
        }
        setFeatureOverride(this.feature.id, { templateState });
    }

    /**
     * Snapshot the current viewport position of a stable reference
     * element (the first setup section — PEC) so renderedCallback can
     * compensate for any content inserted above it during the same
     * render cycle. Called by _checkAllStepsComplete just before it
     * flips the feature to `complete`, because that transition renders
     * the monitor card above every setup section and would otherwise
     * shove the user's scroll place down under their eyes.
     *
     * We deliberately do NOT snapshot scrollTop directly — the anchor-
     * delta approach is agnostic to what actually shifts (monitor card
     * height, header re-layout, whatever) and keeps whatever the user
     * was looking at in the same viewport position.
     */
    _captureScrollAnchor() {
        const anchor = this.template.querySelector('.feature-page__section');
        if (!anchor) return;
        this._scrollAnchor = {
            el: anchor,
            prevTop: anchor.getBoundingClientRect().top,
        };
    }

    /**
     * Consume the pending _scrollAnchor: measure how far the anchor
     * moved during this render and nudge the scrollable ancestor's
     * scrollTop by exactly that amount. Result: the anchor (and every
     * following element the user might be viewing) stays in the same
     * viewport slot, so the newly-inserted monitor card sits invisibly
     * above the fold until the user scrolls up to see it.
     *
     * Always clears the anchor first — this is a one-shot compensation
     * and renderedCallback will fire again on subsequent renders.
     */
    _applyScrollCompensation() {
        const anchor = this._scrollAnchor;
        this._scrollAnchor = null;
        if (!anchor?.el?.isConnected) return;
        const newTop = anchor.el.getBoundingClientRect().top;
        const delta = newTop - anchor.prevTop;
        // Sub-pixel jitter isn't worth adjusting for and can accumulate
        // across renders — clamp to a meaningful shift.
        if (Math.abs(delta) < 0.5) return;
        const scroller = this._findScrollableAncestor();
        if (scroller) {
            scroller.scrollTop += delta;
        }
    }

    /**
     * Walk up the DOM (crossing shadow boundaries via getRootNode().host)
     * to find the nearest vertically-scrollable ancestor. In lex-slds
     * this is shell-app's `.app-main`, but the walker stays generic so
     * this code doesn't break if the surrounding chrome ever changes
     * or if this page is embedded in a different shell. Returns null
     * when no such ancestor exists (e.g. during a detached measure) —
     * caller must no-op in that case.
     */
    _findScrollableAncestor() {
        let node = this.template.host;
        while (node) {
            if (node.nodeType === 1) {
                const cs = getComputedStyle(node);
                const overflowY = cs.overflowY;
                if (
                    (overflowY === 'auto' || overflowY === 'scroll') &&
                    node.scrollHeight > node.clientHeight
                ) {
                    return node;
                }
            }
            if (node.parentElement) {
                node = node.parentElement;
            } else {
                const root =
                    typeof node.getRootNode === 'function'
                        ? node.getRootNode()
                        : null;
                node = root && 'host' in root ? root.host : null;
            }
        }
        return null;
    }

    get hasFeature() {
        return !!this.feature;
    }

    /**
     * Feature-page rendering variant. Two shapes today:
     *   • undefined / anything else → standard page (setup section
     *     stack + Benefits + Resources + Purchase). This is the
     *     default and covers every non-Agentforce feature.
     *   • 'agentforce' → shares the header with the standard page
     *     but the body swaps to an installable-template gallery.
     *     Template body is placeholder for now until the Figma
     *     spec for it lands.
     *
     * Kept as a getter (rather than reading feature.type inline all
     * over the template) so a future third variant can join with a
     * single new branch here + one new getter.
     */
    get isAgentforce() {
        return this.feature?.type === 'agentforce';
    }

    /** Complement of isAgentforce — used by the template's top-level
     *  lwc:else so the standard body only renders when we're NOT on
     *  an Agentforce page. Reads cleaner than negating in-template. */
    get isStandardFeature() {
        return !this.isAgentforce;
    }

    /** Title for the Agentforce "Background Section" (Figma
     *  7852-16204 → "Start with an Agent Template"). Held as a
     *  constant getter so the template can bind to it symbolically
     *  and any future copy tweak lands here rather than in the
     *  template file. */
    get agentforceTemplateSectionTitle() {
        return 'Start with an Agent Template';
    }

    /** Cloud-aware description for the Agentforce Background
     *  Section. Matches the Figma copy verbatim, with the cloud
     *  label swapped in so "Agentforce for Sales" reads correctly
     *  on the Sales page, "Agentforce for Service" on the Service
     *  page, etc. Falls back to a bare "Agentforce" when the cloud
     *  isn't resolvable so we never leave a "{cloudLabel}" template
     *  hole visible to the user. */
    get agentforceTemplateSectionDescription() {
        const cloud = getCloud(this.feature?.cloud);
        const label = cloud?.label;
        const name = label ? `Agentforce for ${label}` : 'Agentforce';
        return `${name} includes prebuilt templates with specialized skills based on the agent’s primary job. Select an option below to get started. After enabling, complete a short setup process before building your agent.`;
    }

    /**
     * Templates for this Agentforce feature, with runtime state
     * overlaid onto each record so the template file can render
     * <sfg-template-section> declaratively.
     *
     * Fields added on top of the raw data record:
     *   hasPec         — pecSteps.length > 0
     *   pecCompleted   — every pecSteps id is in the per-template
     *                    completion Set. Trivially true when hasPec
     *                    is false (no PEC → nothing to block on).
     *   activated      — from _templateActivatedIds
     *   loading        — from _templateLoadingIds
     *   expanded       — from _templateExpandedIds
     *   pecExpanded    — from _templatePecExpandedIds
     *   showPecSteps   — hasPec. Deliberately NOT gated on
     *                    !pecCompleted: sfg-templateSection runs its
     *                    own 1600ms collapse animation (800ms hold +
     *                    800ms shrink) when pecCompleted flips true,
     *                    during which the yellow container stays
     *                    mounted. Hiding the steps at the moment
     *                    pecCompleted flips would leave the yellow
     *                    card empty for that whole window. Keeping
     *                    showPecSteps tied to hasPec lets the steps
     *                    ride the collapse down with the container
     *                    and disappear only when showPecContainer
     *                    unmounts (inside templateSection).
     *   showSteps      — activated (post-turn-on steps rendered)
     *   pecStepsHydrated — pecSteps with each step's `completed`
     *                    flag overlaid from the per-template set,
     *                    so sfg-step renders the checkmark state
     *                    matching what the user has ticked.
     *   resourcesHydrated — resources with a stable key added for
     *                    the for:each iteration on the template
     *                    file (Figma has 2 sections per template).
     *
     * Returns an empty array for non-Agentforce features so the
     * template file can uniformly bind without a null check.
     */
    get agentforceTemplates() {
        if (!this.isAgentforce || !this.feature) return [];
        const raw = getTemplatesForFeature(this.feature.id);
        return raw.map((t) => {
            const hasPec = Array.isArray(t.pecSteps) && t.pecSteps.length > 0;
            const pecCompletedSet =
                this._templateCompletedPecStepIds[t.id] || new Set();
            const postCompletedSet =
                this._templateCompletedStepIds[t.id] || new Set();
            const pecCompleted = hasPec
                ? t.pecSteps.every((s) => pecCompletedSet.has(s.id))
                : true;
            const activated = this._templateActivatedIds.has(t.id);
            const loading = this._templateLoadingIds.has(t.id);
            const expanded = this._templateExpandedIds.has(t.id);
            const pecExpanded = this._templatePecExpandedIds.has(t.id);
            // hasPec (not hasPec && !pecCompleted) so the steps
            // stay projected into the `pec` slot for the full
            // duration of sfg-templateSection's collapse animation
            // — otherwise the yellow container would empty out
            // the instant the last step ticks over, then sit
            // there hollow for the 1600ms hold+shrink window
            // before finally unmounting. Slot content unmounts
            // naturally with its host slot when showPecContainer
            // flips false inside templateSection.
            const showPecSteps = hasPec;
            const showSteps = activated;

            // Header badge = "Completed" once every post-turn-on
            // step is done, "In Progress" otherwise. Only meaningful
            // when the template is activated (the badge itself hides
            // on non-activated templates via sfg-template-section's
            // showBadge getter). Templates with zero post-turn-on
            // steps are treated as immediately Completed the moment
            // they're activated so the badge stays consistent.
            const hasPostSteps = Array.isArray(t.steps) && t.steps.length > 0;
            const completed = hasPostSteps
                ? t.steps.every((s) => postCompletedSet.has(s.id))
                : true;

            const pecStepsHydrated = hasPec
                ? t.pecSteps.map((s) => ({
                      ...s,
                      completed: pecCompletedSet.has(s.id),
                      // sfg-step reads `state` too — if the user has
                      // completed a step, force state='complete' so
                      // the indicator/checkmark visuals line up with
                      // the completed flag.
                      state: pecCompletedSet.has(s.id) ? 'complete' : s.state,
                  }))
                : [];
            // Read-only PEC history — always rendered in the
            // completed state (state='complete', completed=true).
            // Feeds the mini "Prerequisite Steps" collapsible inside
            // the expanded body (Figma 22175-72919). We iterate the
            // raw pecSteps so titles/CTAs stay stable; the template
            // sets state/completed via attribute in feature.html.
            const pecStepsHistory =
                hasPec && pecCompleted
                    ? t.pecSteps.map((s) => ({
                          id: s.id,
                          type: 'system',
                          title: s.title,
                          primaryActionLabel: s.primaryActionLabel || 'Manage',
                          primaryActionHref: s.primaryActionHref || '#',
                      }))
                    : [];
            const stepsHydrated = hasPostSteps
                ? t.steps.map((s) => ({
                      ...s,
                      completed: postCompletedSet.has(s.id),
                      state: postCompletedSet.has(s.id) ? 'complete' : s.state,
                  }))
                : [];
            const resourcesHydrated = Array.isArray(t.resources)
                ? t.resources.map((r, idx) => ({
                      ...r,
                      key: `${t.id}-res-${idx}`,
                  }))
                : [];
            return {
                ...t,
                hasPec,
                pecCompleted,
                activated,
                loading,
                expanded,
                pecExpanded,
                completed,
                showPecSteps,
                showSteps,
                pecStepsHydrated,
                pecStepsHistory,
                // Overwrite the raw `steps` with the hydrated copy so
                // the template file's for:each iterates over the
                // overlaid state (checkmark/complete indicator flip).
                steps: stepsHydrated,
                resourcesHydrated,
            };
        });
    }

    /** True when there is at least one template for this feature —
     *  drives the template list vs. placeholder switch inside the
     *  Background Section body slot. */
    get hasAgentforceTemplates() {
        return this.agentforceTemplates.length > 0;
    }

    /**
     * Whether every template's Turn On toggle should be blocked
     * because the main feature Turn On section on the Agentforce
     * page hasn't been activated yet.
     *
     * Product rule: on Agentforce pages the feature-level Turn On
     * (Turn on Agentforce for <Cloud>) is the gate for every
     * per-template Turn On below. Until the user clicks that
     * button, every template renders with its toggle in the
     * "Disabled" state — the same visual we already use when a
     * template's own PEC is incomplete, so both blockers read as
     * one "can't do this yet" pattern.
     *
     * Templates that have already been activated pre-block (e.g.
     * seeded demo data, or a re-visit where activation was
     * persisted) stay "On" — the block only prevents new
     * activations, it doesn't retroactively lock earlier ones.
     * The templateSection component enforces that itself via the
     * `if (isTurnOnActivated) return 'on'` short-circuit in
     * toggleState.
     */
    get templatesBlockedByFeatureTurnOn() {
        return this.isAgentforce && !this.isTurnOnActivated;
    }

    get headerState() {
        if (!this.feature) return 'configuration';
        // Agentforce feature pages (Figma 17010-133219) never show
        // the "Get Started" header CTA — Turn On lives in the body
        // and drives the transition itself. Force 'configuration'
        // for every owned Agentforce state so the header stays
        // quiet and the Turn On section (always rendered on
        // Agentforce, see the template) becomes the primary
        // action. Upsell is the only exception: those cards still
        // need the "View Purchase Options" CTA in the header
        // because the user doesn't own the feature and Turn On
        // wouldn't help them.
        if (this.isAgentforce && this.feature.state !== 'upsell') {
            return 'configuration';
        }
        return getPageHeaderState(this.feature.state);
    }

    /**
     * Card-state value bound to the header's status badge.
     *
     * Standard features: passes the raw feature state through, so
     * the header badge exactly mirrors what the sfg-feature-card
     * on the Salesforce Go homepage renders.
     *
     * Agentforce features (Figma 17010-133219): the badge is
     * driven by Turn On activation, not by the underlying card
     * state. Rationale — the Agentforce page is text-only until
     * the user actually flips Turn On; the header should stay
     * unadorned in that pre-activation moment (no "In Progress",
     * no "Suggested for You") so nothing competes with the Turn
     * On section as the primary action. Rules:
     *   • !turnOnActivated and state isn't complete    → no badge
     *   • state === 'complete'                         → 'complete' badge
     *   • otherwise (turn-on flipped and not complete) → 'in-progress' badge
     *
     * We treat state === 'in-progress' as implicitly turnOn-activated
     * so seeded demo records (e.g. agentforce-service) surface the
     * badge on first load without requiring a matching seeded
     * turnOnActivated override.
     */
    get headerCardState() {
        if (!this.feature) return undefined;
        if (!this.isAgentforce) return this.feature.state;
        const s = this.feature.state;
        if (s === 'complete') return 'complete';
        const turnedOn = !!this.feature.turnOnActivated || s === 'in-progress';
        return turnedOn ? 'in-progress' : undefined;
    }

    /**
     * Whether to suppress the header's media panel. Agentforce
     * feature pages are text-only across every state per
     * Figma 17010-133219 — they never render the illustration.
     */
    get hideHeaderMedia() {
        return this.isAgentforce;
    }

    /**
     * Feature-body visibility rule (product spec).
     *
     * The four setup sections (PEC, Turn On, Required, Advanced
     * Functionality) only render when the header is in its
     * `configuration` variant — i.e. once the user has committed
     * to configuring the feature. Every other header variant is
     * a decision moment ("Get Started" for suggested / not-started
     * cards; "View Purchase Options" for upsell cards) where the
     * setup stack would compete with the single header CTA.
     *
     * Derived from headerState — not from the raw card state —
     * so this rule stays in lockstep with getPageHeaderState() in
     * data/features.js. Any future card state that maps to
     * `not-started` (Get Started) or `not-owned` (View Purchase
     * Options) automatically inherits the "hide setup" behavior
     * with no change here.
     *
     * Card-state → header-state mapping today:
     *   • upsell                  → not-owned      (hidden)
     *   • suggested / not-started → not-started    (hidden)
     *   • in-progress             → configuration  (shown)
     *   • complete                → configuration  (shown)
     *   • view-only / monitor     → configuration  (shown)
     */
    get showSetupSections() {
        return this.headerState === 'configuration';
    }

    /** Middle breadcrumb crumb: derived from the feature's section. */
    get sectionLabel() {
        return getFeatureSectionLabel(this.feature);
    }

    /** Skip the middle "Feature Set" crumb when the user came from the
     * Salesforce Go landing — the landing → feature journey doesn't need
     * the intermediate JTBD grouping. The hint is persisted in
     * sessionStorage (see data/navSource) so a refresh or a back-and-
     * forward on the same tab keeps the compact crumb; only a cold-tab
     * deep link opens with the full breadcrumb. */
    get hideFeatureSet() {
        return this.navSource === 'salesforce-go-homepage';
    }

    /** Header media type — 'video' | 'guided-tour' | 'image'. Falls back
     *  to 'video' when the feature record doesn't specify. */
    get mediaType() {
        return this.feature?.mediaType || 'video';
    }

    /** Header illustration backdrop URL. Absent → CSS gradient fallback
     *  (see sfg/pageHeader/assets/README.md for how to drop in the
     *  Figma-exported PNG). */
    get mediaImageUrl() {
        return this.feature?.mediaImageUrl || null;
    }

    /** Resources shown at the bottom of every feature page. Falls back
     *  to the shared default when the feature record doesn't override —
     *  guarantees the card renders on any feature, present or future. */
    get resources() {
        return getFeatureResources(this.feature);
    }

    /** Benefits section content — 3 marketing benefits per feature,
     *  falls back to the shared SAMPLE_BENEFITS default. The section
     *  renders without a heading per Figma's default variant
     *  (showTitle=false); pass `heading=` on the element to enable. */
    get benefits() {
        return getFeatureBenefits(this.feature);
    }

    /**
     * Purchase Options accordion — type is derived from the card
     * state (upsell → purchase, otherwise → upgrade). Data for
     * either variant falls back to the shared samples so the
     * section renders on every feature page.
     */
    get purchaseType() {
        return this.feature ? getPurchaseType(this.feature.state) : 'upgrade';
    }

    get purchaseTiers() {
        return getFeaturePurchaseTiers(this.feature);
    }

    get upgradeInfo() {
        return getFeatureUpgradeInfo(this.feature);
    }

    /* --- Feature body sections ------------------------------------------
     * The feature-page body is a stack of four sfg-section instances that
     * represent the sequential setup journey for a feature. Section
     * headings are FIXED across every feature page (product spec) so
     * the vocabulary reads the same everywhere:
     *
     *   1. PEC       — "Complete the Prerequisites"       (fixed)
     *   2. Turn On   — "Turn on {featureName}"            (feature-scoped)
     *   3. Required  — "Complete the Required Steps"      (fixed)
     *   4. Advanced  — "Unlock Advanced Functionality"    (fixed)
     *
     * Only Turn On interpolates the feature name — the primary switch
     * is inherently feature-scoped. All other headings are hard-coded
     * in feature.html and must never be overridden per-feature.
     *
     * Turn On is the only section with a right-side action (button/toggle).
     * Its state, dependency, and ownership flags derive from the feature's
     * card state so a card that reads "in progress" on the Go homepage
     * shows a Turn On section in the correct posture on its feature page.
     *
     * Downstream (PEC-completes-first, Required-follows-Turn-On, etc.)
     * gating is intentionally basic in this pass — every section is
     * user-toggleable and defaults to collapsed except Turn On. The full
     * cross-section state roll-up is still open (see the three
     * clarifying questions in chat) and will land in a follow-up.
     */

    /** Feature name injected into the Turn On section header
     *  ("Turn on {featureName}"). */
    get turnOnFeatureName() {
        return this.feature?.title || '';
    }

    /** Turn On lifecycle state, per Figma's TurnOnActions component
     *  (node 17161:51180). Mapped from the feature's card state:
     *    _turnOnLoading (transient)     → 'loading'    (spinner + msg)
     *    complete / view-only           → 'on'         (user can flip off)
     *    monitor                        → 'on-disabled' (locked on)
     *    in-progress + turnOnActivated  → 'on'         (post-activation)
     *    everything else                → 'not-started' (Turn On needs a click)
     *
     *  Loading takes precedence over every card-state mapping so the
     *  section paints the spinner variant the moment the user clicks
     *  the toggle, before any persistent state has flipped. When the
     *  loading sequence finishes handleSectionTurnOn writes
     *  turnOnActivated → next paint reads 'on' and the spinner is
     *  replaced by the filled-blue toggle. */
    get turnOnState() {
        if (this._turnOnLoading) return 'loading';
        const s = this.feature?.state;
        if (s === 'monitor') return 'on-disabled';
        if (s === 'complete' || s === 'view-only') return 'on';
        if (this.isTurnOnActivated) return 'on';
        return 'not-started';
    }

    /** Which control the Turn On action renders — orthogonal to state
     *  per Figma. Standard feature pages use the toggle variant across
     *  the whole lifecycle:
     *    not-started      → grey unchecked toggle (user clicks to activate)
     *    on / on-disabled → filled blue toggle (user can flip back off
     *                                            unless it's locked)
     *
     *  Agentforce feature pages use the button variant instead — the
     *  Turn On step for Agentforce is a heavier "provision the runtime
     *  + install the base agent" action that warrants a stronger CTA
     *  than a toggle flip. */
    get turnOnControl() {
        return this.isAgentforce ? 'button' : 'toggle';
    }

    /** Warning icon on the Turn On header row. Product rule: the icon
     *  appears whenever any step inside PEC is still incomplete. Tied
     *  directly to pecIncomplete so the icon and the disabled control
     *  always agree (see turnOnDisabled below).
     *
     *  Agentforce pages don't have a PEC section, so there's no
     *  dependency to warn about — always false there. */
    get turnOnHasDependency() {
        return false;
    }

    /** Master disable flag for the Turn On control. Product rule (from
     *  chat, "establishing one more truth"): if there is even one
     *  non-completed step in the PEC section then the Turn On section
     *  remains disabled with the dependency icon shown next to the
     *  title. Both signals derive from pecIncomplete so they stay in
     *  lockstep.
     *
     *  Agentforce pages don't have a PEC section — Turn On is the
     *  primary action and is always enabled once the header is in
     *  the configuration variant. */
    get turnOnDisabled() {
        return false;
    }

    /** Whether any step in the PEC section is still not complete. A
     *  step counts as complete if it's a manual step the user has
     *  checked off OR a system step currently in the 'complete' state
     *  — both cases land the step's id in _completedPecStepIds via
     *  connectedCallback (seed) or the checkedchange / primaryaction
     *  handlers (user interaction). */
    get pecIncomplete() {
        for (const s of getFeatureSteps(this.feature)) {
            if (!this._completedPecStepIds.has(s.id)) return true;
        }
        return false;
    }

    /** Whether the Turn On section still has work to do. Just the
     *  inverse of isTurnOnActivated — kept as a named getter so the
     *  four expanded-state getters read as one uniform "is this
     *  section incomplete?" pattern instead of mixing predicates. */
    get turnOnIncomplete() {
        return !this.isTurnOnActivated;
    }

    /** Whether any authored Required step is still not user-completed.
     *  Mirrors pecIncomplete's shape against the Required source list
     *  + the shared _userCompletedStepIds bucket. Used both by
     *  _checkAllStepsComplete (as one of the auto-transition gates)
     *  and by requiredExpanded (so a Completed feature with residual
     *  incomplete Required work still opens its Required section). */
    get requiredIncomplete() {
        if (!this.feature) return false;
        for (const s of getFeatureRequiredSteps(this.feature)) {
            if (!this._userCompletedStepIds.has(s.id)) return true;
        }
        return false;
    }

    /** Whether any authored Advanced step is still not user-completed.
     *  Advanced doesn't gate the Completed transition (it's Optional),
     *  so it's the section most likely to carry incomplete steps into
     *  the Completed layout. advancedExpanded uses this to keep the
     *  section open on a fresh mount of a Completed feature whenever
     *  the user has unfinished Advanced work — matching product rule
     *  "collapse completed sections, keep incomplete sections open." */
    get advancedIncomplete() {
        if (!this.feature) return false;
        for (const s of getFeatureAdvancedSteps(this.feature)) {
            if (!this._userCompletedStepIds.has(s.id)) return true;
        }
        return false;
    }

    /** Lock icon on the Turn On header row. Signals the org doesn't own
     *  the feature — mapped from the "upsell" card state where the user
     *  sees the pitch but can't turn it on. */
    get turnOnNotOwned() {
        return this.feature?.state === 'upsell';
    }

    /** Default asset links row for the Turn On section. Shared across
     *  features today; can be lifted into data/features.js when we start
     *  authoring per-feature setup docs. */
    get turnOnAssets() {
        return [
            { label: 'Preview Default Settings', href: '#' },
            { label: 'See Considerations', href: '#' },
            { label: 'Setup Help', href: '#' },
        ];
    }

    /** Convenience predicate — "Keep Going" / in-progress features are
     *  in the active-setup phase (PEC in progress, Turn On disabled by
     *  dependency). Kept as a getter so future rules can layer on the
     *  same signal without stringly-typed checks scattered around. */
    get isFeatureInProgress() {
        return this.feature?.state === 'in-progress';
    }

    /** Convenience predicate — "Completed" features open with every
     *  setup section collapsed. There's nothing left to do, so the
     *  page becomes a compact review surface: the user can still
     *  drill into any section by clicking its chevron. */
    get isFeatureComplete() {
        return this.feature?.state === 'complete';
    }

    /**
     * True once the feature's Turn On CTA has been activated — either
     * because the card state is one of the always-on lifecycle stages
     * (complete / view-only / monitor) or because the user hit Turn On
     * on an in-progress feature (see handleSectionTurnOn — that
     * persists `turnOnActivated: true` into the override).
     *
     * Drives two things:
     *   • `turnOnState` — lifts the section to 'on' so the toggle and
     *     completed-automation timeline render.
     *   • `showRequiredSection` / `showAdvancedSection` — gates
     *     sections 3 and 4 so they only appear once Turn On has fired.
     */
    get isTurnOnActivated() {
        const s = this.feature?.state;
        if (s === 'complete' || s === 'view-only' || s === 'monitor') {
            return true;
        }
        return !!this.feature?.turnOnActivated;
    }

    /**
     * Required and Advanced section visibility.
     *
     * Product rule: on an in-progress feature the two setup sections
     * beyond Turn On stay hidden until the user has actually flipped
     * Turn On. Sequence is PEC → Turn On → Required → Advanced, and
     * revealing the downstream stack prematurely would let users start
     * on tasks that aren't yet applicable (Required steps configure
     * the feature that isn't yet enabled).
     *
     * Complete / view-only / monitor render both — the feature is
     * fully on and the sections are historical/review surfaces.
     */
    get showRequiredSection() {
        return this.isTurnOnActivated;
    }

    /** Calendar Sync for Partner is the only feature whose Required
     *  section renders a "Learn More in Help" link at the top of the
     *  body — the Required steps EAC design references a broader help
     *  page that walks the admin through the three configuration
     *  groups. Other features leave the link off so the section reads
     *  cleaner. */
    get showRequiredLearnMore() {
        return this.feature?.id === 'calendar-sync-partner';
    }

    get showAdvancedSection() {
        if (this.feature?.id === 'partner-connect') return false;
        return this.isTurnOnActivated;
    }

    get showPurchaseSection() {
        return this.feature?.id !== 'partner-connect';
    }

    /** Calendar Sync for Partner renders the 4 turn-on automation
     *  steps inside the Turn On section body (per the loading-state
     *  mockup). Other standard features keep their existing empty
     *  Turn On section body. */
    get showTurnOnSteps() {
        return (
            this.feature?.id === 'calendar-sync-partner' ||
            this.feature?.id === 'partner-connect'
        );
    }

    /** Accent color for the Turn On control. Calendar Sync for
     *  Partner uses green per the After-Loading reference; every
     *  other feature keeps the default blue. */
    get turnOnAccent() {
        return this.feature?.id === 'calendar-sync-partner' ? 'green' : 'blue';
    }

    /** Calendar Sync for Partner renders the "Email-to-Case" info
     *  card immediately under the Turn On section — a Partner cloud
     *  chip + title + Assigned/Active user progress bars. Gated on
     *  the last Required step ("Update Appointment Flows") being
     *  checked off so the card only appears once the user finishes
     *  the scheduler setup chain. */
    get showEmailToCaseCard() {
        if (this.feature?.id !== 'calendar-sync-partner') return false;
        if (!this.isTurnOnActivated) return false;
        return this._userCompletedStepIds.has(
            'csp-req-scheduler-flows-followup',
        );
    }

    /** Partner Connect-only: render the "Manage Partner Connections"
     *  table beneath the Required section, matching the Completed-
     *  the-required-steps reference. Only appears once Turn On is on
     *  so it shares the Required/Advanced visibility gate. */
    get showPartnerConnections() {
        return (
            this.isTurnOnActivated && this.feature?.id === 'partner-connect'
        );
    }

    /** Session-scoped extra rows to prepend to the Manage Partner
     *  Connections table. Rebuilt via reassignment so LWC picks up the
     *  change; see handleStepPrimaryAction's map-account branch. */
    get extraPartnerConnections() {
        return this._extraPartnerConnections;
    }

    /**
     * Monitor card slot — completed features open with a monitor-type
     * sfg-feature-card pinned at the top of the stack, right below
     * the page header. Mirrors the "License Usage" pattern on the
     * Salesforce Go landing (state='monitor' + two mini progress
     * bars): once a feature is fully set up, the page's job flips
     * from "help me finish setup" to "show me how this is doing in
     * my org." The setup sections still render below (collapsed) so
     * the admin can drill back in when needed.
     */
    get showMonitorCard() {
        return this.isFeatureComplete;
    }

    /** Progress metrics rendered inside the monitor card. Falls back
     *  to a shared adoption/activity sample when the feature record
     *  doesn't declare `monitorProgress` — keeps every completed
     *  feature rendering a populated card without per-feature data
     *  authoring. Same shape as sfg-feature-card's progressItems @api. */
    get monitorProgress() {
        if (!this.feature) return [];
        return this.feature.monitorProgress || [
            { label: 'Assigned 240', value: 240, total: 400 },
            { label: 'Active 180', value: 180, total: 400 },
        ];
    }

    /**
     * "Render as in-progress" — true when either the feature is still
     * in-progress OR it JUST transitioned to complete in this session
     * view (see _justCompletedInSession). While this is true, the
     * expanded/collapsed defaults for every setup section behave as
     * though the feature were still in-progress, so the transition
     * moment doesn't snap sections closed under the user's finger.
     * The flag clears on the next mount, so nav-away → nav-back
     * lands on the fully collapsed Completed layout.
     */
    get _renderAsInProgress() {
        return (
            this.isFeatureInProgress ||
            (this.isFeatureComplete && this._justCompletedInSession)
        );
    }

    /**
     * Initial expanded state for the PEC section.
     *
     *   • In-progress (or just-completed-in-session) → expanded, so the
     *     user sees the prerequisite checklist front and center as they
     *     work through setup, and so the transition to Completed
     *     doesn't collapse the section under their finger.
     *   • Complete (fresh mount) → collapsed if PEC is all done, but
     *     open if any PEC step is still incomplete. Product rule:
     *     "collapse completed sections on a return visit, keep
     *     incomplete sections open." PEC is a gating section so this
     *     usually reads as collapsed, but the rule is uniform across
     *     all four setup sections for consistency.
     */
    get pecExpanded() {
        if (this._renderAsInProgress) return true;
        if (this.isFeatureComplete) return this.pecIncomplete;
        return !this.isFeatureComplete;
    }

    /**
     * Initial expanded state for the Turn On section.
     *
     *   • Just-completed-in-session → collapsed (matches the in-progress
     *     posture so nothing shifts under the user at the transition).
     *   • In-progress → collapsed on standard pages (the section is
     *     disabled by the PEC dependency — the dep icon in the
     *     collapsed header conveys that; expanding before PEC is
     *     cleared just adds visual noise). EXPANDED on Agentforce
     *     pages because there's no PEC dependency and Turn On is
     *     the primary action above the template gallery.
     *   • Complete (fresh mount) → collapsed when Turn On has been
     *     activated (which it must have been to reach Complete), open
     *     if somehow it hasn't. Matches the general "collapse when
     *     done, open when incomplete" rule.
     */
    get turnOnExpanded() {
        if (this._renderAsInProgress) return this.isAgentforce;
        if (this.isFeatureComplete) return this.turnOnIncomplete;
        return !(this.isFeatureInProgress || this.isFeatureComplete);
    }

    /**
     * Initial expanded state for the Required section.
     *
     *   • In-progress (or just-completed-in-session) → expanded. This
     *     is where day-to-day setup work lives and the transition
     *     mustn't snap the section closed on the user.
     *   • Complete (fresh mount) → collapsed when every Required step
     *     is done (the usual case, since Required gates Complete),
     *     open if any Required step is still incomplete. Same rule as
     *     PEC — collapse completed, open incomplete.
     */
    get requiredExpanded() {
        if (this._renderAsInProgress) return true;
        if (this.isFeatureComplete) return this.requiredIncomplete;
        return !this.isFeatureComplete;
    }

    /**
     * Initial expanded state for the Advanced Functionality section.
     *
     *   • In-progress (or just-completed-in-session) → expanded so
     *     optional configuration is discoverable and the transition
     *     doesn't snap it closed.
     *   • Complete (fresh mount) → collapsed if the user has completed
     *     every Advanced step, otherwise OPEN. Advanced is Optional
     *     and doesn't gate the Complete transition, so it's the
     *     section most likely to carry unfinished work into Completed.
     *     Product rule (revised): a Completed feature with residual
     *     Advanced work still surfaces that work on return — the
     *     Advanced section stays open until every step is done.
     */
    get advancedExpanded() {
        if (this._renderAsInProgress) return true;
        if (this.isFeatureComplete) return this.advancedIncomplete;
        return !this.isFeatureComplete;
    }

    /** Automation steps rendered in the Turn On section body slot.
     *  Turn On sections only accept Automation-type steps per product
     *  rule; the container (sfg-automationSteps) enforces the timeline
     *  visual and event surface. Falls back to a shared 3-step sample
     *  when the feature record doesn't override.
     *
     *  Overlay logic (precedence order):
     *   1. Loading in flight — every step is either 'complete' (already
     *      ticked over inside _completedTurnOnStepIds) or 'in-progress'
     *      (spinner). Drives the timeline animation seeded by
     *      handleSectionTurnOn.
     *   2. Turn On is on ('on' / 'on-disabled') — every step forced
     *      complete: the toggle can't be in the on posture with
     *      pending automation work.
     *   3. Otherwise — steps render in their authored base state
     *      (Turn On hasn't been flipped yet). */
    get turnOnSteps() {
        const steps = getFeatureTurnOnSteps(this.feature);
        if (this._turnOnLoading) {
            return steps.map((step) => ({
                ...step,
                state: this._completedTurnOnStepIds.has(step.id)
                    ? 'complete'
                    : 'in-progress',
            }));
        }
        const s = this.turnOnState;
        if (s === 'on' || s === 'on-disabled') {
            return steps.map((step) => ({ ...step, state: 'complete' }));
        }
        return steps;
    }

    /** PEC setup Steps rendered inside the PEC section body slot.
     *  By product rule these MUST NOT be placed inside the Turn On
     *  section — that section is reserved for Automation steps. The
     *  base data comes from getFeatureSteps(); we overlay the
     *  in-session completion state so system steps flip from 'active'
     *  ring to a 'complete' filled ring and manual steps carry
     *  completed=true once the user has interacted. This overlay is
     *  what closes the loop with pecIncomplete → turnOnDisabled. */
    get steps() {
        return getFeatureSteps(this.feature).map((s) =>
            this._completedPecStepIds.has(s.id)
                ? { ...s, state: 'complete', completed: true }
                : s,
        );
    }

    /** Required-section Steps stack — mirrors Figma 22239-95722
     *  ("Complete the Required Steps"). Step 2 (Voice Recorders)
     *  carries a `nestedSteps` array which the template projects
     *  into that step's body slot as <sfg-automation-steps>. Other
     *  steps have no nested content and render as compact rows.
     *
     *  Runs the per-step overlay (see _applyStepOverlay) so a step
     *  currently animating shows the loading row + spinning nested
     *  timeline, and a step whose animation has finished reads as
     *  complete + toggle-on. */
    get requiredSteps() {
        return getFeatureRequiredSteps(this.feature).map((s) =>
            this._applyStepOverlay(s),
        );
    }

    /** Overlay for one sfg-step record — layers on the transient
     *  loading / user-completed state so the parent renders the
     *  correct visual without mutating the authored data.
     *
     *  Precedence (highest wins):
     *   1. Currently animating (in _stepLoadingIds) →
     *      loading:true, nestedSteps rewritten so each nested atom
     *      is 'in-progress' or 'complete' per its per-tick set.
     *   2. User has completed it (in _userCompletedStepIds) →
     *      state:'complete', toggleOn:true, nestedSteps all 'complete'.
     *   3. Fresh (default) — force the not-started baseline
     *      (state:'active', toggleOn:false, completed:false, nested
     *      atoms 'not-started'). Product rule: when Required and
     *      Advanced first appear post Turn-On activation, every
     *      step's progress indicator opens as Not Started regardless
     *      of what the authored sample declares — the sample states
     *      are design-time variants, not the user's real config.
     */
    _applyStepOverlay(step) {
        const isLoading = this._stepLoadingIds.has(step.id);
        // Only user-driven completions count here — we do NOT infer
        // completeness from feature.state anymore. That earlier
        // "isFeatureComplete → treat as complete" fallback was
        // over-eager: it auto-ticked Advanced steps the user had
        // never touched the moment the last Required step tipped
        // the feature into Complete. Advanced is Optional; its
        // per-step state must reflect only what the user actually
        // did. The refresh case still works because the auto-
        // transition uses setFeatureOverride (MERGE) rather than
        // setFeatureCardState (REPLACE), so completedStepIds
        // survives to hydrate _userCompletedStepIds on next mount.
        const isUserComplete = this._userCompletedStepIds.has(step.id);
        const doneSet = this._completedNestedByStepId[step.id] || new Set();
        let nested = step.nestedSteps;
        if (Array.isArray(nested)) {
            if (isLoading) {
                nested = nested.map((n) => ({
                    ...n,
                    state: doneSet.has(n.id) ? 'complete' : 'in-progress',
                }));
            } else if (isUserComplete) {
                nested = nested.map((n) => ({ ...n, state: 'complete' }));
            } else {
                // Baseline: nested atoms match their parent step's
                // fresh state so the timeline reads uniformly empty.
                nested = nested.map((n) => ({ ...n, state: 'not-started' }));
            }
        }
        const out = { ...step };
        if (nested !== step.nestedSteps) out.nestedSteps = nested;
        if (isLoading) {
            out.loading = true;
        } else if (isUserComplete) {
            out.state = 'complete';
            out.toggleOn = true;
        } else if (step.state === 'complete') {
            // Authored-complete default (e.g. Partner Connect's first
            // two Required steps ship pre-done to reflect the user's
            // real starting posture). Preserve the state; don't force
            // toggleOn/completed since these authored-complete steps
            // are action=button/link, not toggle/checkbox variants.
            out.state = 'complete';
        } else {
            out.state = 'active';
            out.toggleOn = false;
            out.completed = false;
        }
        return out;
    }

    /** Advanced-Functionality Steps stack — nice-to-have optional
     *  setup (analytics, integrations, webhooks). Section header
     *  already carries the "Optional" pill; the individual steps
     *  mix toggle and button actions plus one Limited Access pill
     *  so all major sfg-step variants render on one screen.
     *
     *  Runs the same per-step overlay as requiredSteps so the "fresh
     *  = Not Started" baseline applies uniformly across sections 3
     *  and 4 the moment they appear post Turn-On activation. */
    get advancedSteps() {
        return getFeatureAdvancedSteps(this.feature).map((s) =>
            this._applyStepOverlay(s),
        );
    }

    handleStepToggle(event) {
        // eslint-disable-next-line no-console
        console.info('[feature] step toggle', event.detail);
        const el = event.currentTarget;
        const stepId = el?.dataset?.stepId;
        if (!stepId) return;

        // Off flip — undo the parent's completion tracking for this
        // step so a Complete transition can't spuriously fire from a
        // stale set (and so a user who flips a completed toggle off
        // reverses the completion signal). Loading state can't be
        // aborted mid-flight, so ignore off during animation.
        if (event.detail?.on !== true) {
            if (
                this._userCompletedStepIds.has(stepId) &&
                !this._stepLoadingIds.has(stepId)
            ) {
                const next = new Set(this._userCompletedStepIds);
                next.delete(stepId);
                this._userCompletedStepIds = next;
                this._persistCompletedStepIds();
            }
            return;
        }

        // On flip — find the step in either Required or Advanced so
        // toggle actions in the Advanced section also register as
        // user-completed (kept in sync with the visual state, even
        // though Advanced doesn't gate the auto-Complete transition).
        const source =
            getFeatureRequiredSteps(this.feature).find(
                (s) => s.id === stepId,
            ) ||
            getFeatureAdvancedSteps(this.feature).find(
                (s) => s.id === stepId,
            );
        if (!source) return;

        // Guard against double-clicks and clicks on already-completed
        // steps — either would restart the animation mid-flight or
        // duplicate the completion signal.
        if (
            this._stepLoadingIds.has(stepId) ||
            this._userCompletedStepIds.has(stepId)
        ) {
            return;
        }

        const nested = source.nestedSteps;
        // Leaf toggle (no nested content) — instant complete. Mark
        // user-completed on the parent so the overlay pins state
        // and _checkAllStepsComplete can see it, then re-run the
        // Complete-transition gate in case this was the last step.
        if (!Array.isArray(nested) || nested.length === 0) {
            this._userCompletedStepIds = new Set(
                this._userCompletedStepIds,
            ).add(stepId);
            // Persist BEFORE the check — if the check transitions
            // the feature to Complete it REPLACES the override and
            // wipes completedStepIds (which is fine, because
            // isFeatureComplete then drives the overlay), but if it
            // doesn't transition we want this step to stay ticked
            // off through a nav-away / refresh.
            this._persistCompletedStepIds();
            this._checkAllStepsComplete();
            return;
        }

        // Animated (has nestedSteps): kick off the sequence. The
        // moment we set _stepLoadingIds:
        //   • the step repaints as its loading variant (spinner +
        //     message) via the loading @api the overlay stamps on.
        //   • Each nested automation atom flips to in-progress via
        //     _applyStepOverlay's isLoading branch.
        // Then each nested step marks complete on a 2s interval.
        // When the last one lands we clear loading, mark the outer
        // step user-completed, and re-run the Complete-transition
        // gate — same shape as handleSectionTurnOn.
        this._stepLoadingIds = new Set(this._stepLoadingIds).add(stepId);
        this._completedNestedByStepId = {
            ...this._completedNestedByStepId,
            [stepId]: new Set(),
        };
        for (let i = 0; i < nested.length; i += 1) {
            const n = nested[i];
            const isLast = i === nested.length - 1;
            const timer = setTimeout(
                () => {
                    const currentSet =
                        this._completedNestedByStepId[stepId] || new Set();
                    const next = new Set(currentSet).add(n.id);
                    this._completedNestedByStepId = {
                        ...this._completedNestedByStepId,
                        [stepId]: next,
                    };
                    if (isLast) {
                        const loadingNext = new Set(this._stepLoadingIds);
                        loadingNext.delete(stepId);
                        this._stepLoadingIds = loadingNext;
                        this._userCompletedStepIds = new Set(
                            this._userCompletedStepIds,
                        ).add(stepId);
                        // Persist BEFORE the transition check for
                        // the same reason as the leaf-toggle path
                        // (see above).
                        this._persistCompletedStepIds();
                        // Post-animation: re-run the gate — the last
                        // step to complete on the page should trigger
                        // the transition to Completed on the same tick.
                        this._checkAllStepsComplete();
                    }
                },
                (i + 1) * 2000,
            );
            this._stepAnimationTimers.push(timer);
        }
    }

    handleStepCheckedChange(event) {
        // Prototype: log the manual completion toggle. Real
        // implementation will persist the per-step completed state
        // so a page refresh remembers what the user checked off.
        // eslint-disable-next-line no-console
        console.info('[feature] step checked change', event.detail);
        const el = event.currentTarget;
        const section = el?.dataset?.section;
        const id = el?.dataset?.stepId;
        if (!id) return;

        // PEC checkboxes drive the PEC-incomplete → Turn-On-disabled
        // chain via _completedPecStepIds; Required checkboxes drive
        // the same _userCompletedStepIds set the toggle flow uses so
        // the Complete-transition gate sees them uniformly. Advanced
        // doesn't gate transition but we still mirror its checkbox
        // state into _userCompletedStepIds so the overlay stays in
        // sync with the visual toggle.
        if (section === 'pec') {
            const next = new Set(this._completedPecStepIds);
            if (event.detail?.completed) next.add(id);
            else next.delete(id);
            this._completedPecStepIds = next;
            this._persistCompletedPecStepIds();
        } else if (
            section === 'required'
            || section === 'required-sub'
            || section === 'required-leaf'
            || section === 'advanced'
        ) {
            const next = new Set(this._userCompletedStepIds);
            if (event.detail?.completed) next.add(id);
            else next.delete(id);
            this._userCompletedStepIds = next;
            this._persistCompletedStepIds();
        } else if (section === 'template-pec') {
            // Per-template PEC completion — route into the
            // per-template Set so the yellow container collapses to
            // the mini "Prerequisite Steps" row + the toggle unlocks
            // from Disabled → OFF the moment every PEC step for
            // this template is done. The template's data-template-id
            // marker tells us which bucket to write into.
            const templateId = el?.dataset?.templateId;
            if (!templateId) return;
            const bucket = this._templateCompletedPecStepIds[templateId]
                || new Set();
            const next = new Set(bucket);
            if (event.detail?.completed) next.add(id);
            else next.delete(id);
            this._templateCompletedPecStepIds = {
                ...this._templateCompletedPecStepIds,
                [templateId]: next,
            };
            this._persistTemplateState();
            return; // template PEC doesn't gate the feature-level Complete transition
        } else if (section === 'template-post') {
            // Per-template post-turn-on step completion — drives the
            // header badge flip ("In Progress" → "Completed") on
            // sfg-template-section. Same shape as template-pec but
            // targets _templateCompletedStepIds instead.
            const templateId = el?.dataset?.templateId;
            if (!templateId) return;
            const bucket =
                this._templateCompletedStepIds[templateId] || new Set();
            const next = new Set(bucket);
            if (event.detail?.completed) next.add(id);
            else next.delete(id);
            this._templateCompletedStepIds = {
                ...this._templateCompletedStepIds,
                [templateId]: next,
            };
            this._persistTemplateState();
            return; // doesn't gate the feature-level Complete transition
        } else {
            return;
        }
        // Any completion event may be the last one — re-run the gate.
        this._checkAllStepsComplete();
    }

    handleStepPrimaryAction(event) {
        // Prototype simulation: clicking a step's primary CTA (e.g.
        // "Manage" on a system PEC step, or "Configure" on a Required
        // system step) is treated as the completion signal. In
        // production this would open a setup UI and the system would
        // detect completion via a downstream signal; the prototype
        // just marks the step done immediately so the demo can
        // exercise the full PEC → Turn On → Required → Completed
        // unlock chain without any real integration.
        const el = event.currentTarget;
        const section = el?.dataset?.section;
        const id = el?.dataset?.stepId;
        if (!id) return;

        if (id === 'adv-custom-integrations') {
            const featureId = this.feature?.id;
            if (featureId) {
                navigate(`/salesforce-go/feature/${featureId}/integrations/mulesoft`);
            }
            return;
        }

        if (id === 'pc-req-create-connection') {
            const featureId = this.feature?.id;
            if (featureId) {
                navigate(
                    `/salesforce-go/feature/${featureId}/partner-connect/create-connection`,
                );
            }
            return;
        }

        if (id === 'csp-req-scheduler-service-resources') {
            const featureId = this.feature?.id;
            if (featureId) {
                navigate(`/salesforce-go/feature/${featureId}/scheduling-policy-edit`);
            }
            return;
        }

        if (
            id === 'csp-req-create-eac-config' ||
            id === 'csp-req-eac-partner-portal' ||
            id === 'pc-req-register-connected-app'
        ) {
            if (!this._userCompletedStepIds.has(id)) {
                this._userCompletedStepIds = new Set(
                    this._userCompletedStepIds,
                ).add(id);
                this._persistCompletedStepIds();
                this._checkAllStepsComplete();
            }
            const featureId = this.feature?.id;
            if (featureId) {
                navigate(`/salesforce-go/feature/${featureId}/eac-setup`);
            }
            return;
        }

        if (id === 'csp-req-scheduler-flows-followup') {
            if (!this._userCompletedStepIds.has(id)) {
                this._userCompletedStepIds = new Set(
                    this._userCompletedStepIds,
                ).add(id);
                this._persistCompletedStepIds();
                this._checkAllStepsComplete();
            }
            return;
        }

        if (id === 'csp-req-add-partner-users-eac') {
            AddPartnerUsersEacModal.open({
                size: 'large',
                label: 'Manage Account Plans with Partners User Access',
                featureId: this.feature?.id,
            });
            return;
        }

        if (id === 'csp-req-manage-user-access') {
            AddPartnerUsersEacModal.open({
                size: 'large',
                label: 'Manage Partner Connect User Access',
                featureId: this.feature?.id,
            });
            return;
        }

        if (id === 'csp-req-connected-components') {
            AddPartnerUsersEacModal.open({
                size: 'large',
                label: 'Manage Partner Connect User Access',
                featureId: this.feature?.id,
            });
            return;
        }

        if (id === 'pc-req-user-access-partners') {
            AddPartnerUsersEacModal.open({
                size: 'large',
                label: 'Manage Partner Connect User Access',
                featureId: this.feature?.id,
            });
            return;
        }

        if (
            id === 'pc-req-enable-partner-connect' ||
            id === 'pc-req-configure-named-credentials'
        ) {
            AddPartnerUsersEacModal.open({
                size: 'large',
                label: 'Manage Partner Connect User Access',
                featureId: this.feature?.id,
            });
            return;
        }

        if (id === 'pc-req-map-account') {
            SetupNewConnectionModal.open({
                size: 'medium',
                label: 'Setup New Connection',
            }).then((result) => {
                if (!result || result.action !== 'save') return;
                this._addPartnerConnectionFromModal(result.data);
            });
            return;
        }

        if (section === 'pec') {
            const next = new Set(this._completedPecStepIds);
            next.add(id);
            this._completedPecStepIds = next;
            this._persistCompletedPecStepIds();
        } else if (section === 'required' || section === 'advanced') {
            if (this._userCompletedStepIds.has(id)) return;
            this._userCompletedStepIds = new Set(
                this._userCompletedStepIds,
            ).add(id);
            this._persistCompletedStepIds();
        } else if (section === 'template-pec') {
            // Per-template PEC "Configure" click → mark this step
            // complete for the template it belongs to. Same rule as
            // the checkbox case above: doesn't gate the feature-
            // level Complete transition, so we return early.
            const templateId = el?.dataset?.templateId;
            this._markTemplatePecStepComplete(templateId, id);
            return;
        } else if (section === 'template-post') {
            // Per-template post-turn-on "Manage" click → mark
            // complete for the template it belongs to. Idempotent
            // (same-step re-clicks are no-ops via the has() guard).
            const templateId = el?.dataset?.templateId;
            if (!templateId) return;
            const bucket =
                this._templateCompletedStepIds[templateId] || new Set();
            if (bucket.has(id)) return;
            const next = new Set(bucket);
            next.add(id);
            this._templateCompletedStepIds = {
                ...this._templateCompletedStepIds,
                [templateId]: next,
            };
            this._persistTemplateState();
            return; // doesn't gate the feature-level Complete transition
        } else {
            return;
        }
        this._checkAllStepsComplete();
    }

    /**
     * Append a partner-connection row from the Setup New Connection
     * modal's Save result. The row lands at the top of the Manage
     * Partner Connections table (Completed status, today's date) and
     * counts the step as done for the feature-level completion gate.
     */
    _addPartnerConnectionFromModal(data) {
        const account = (data?.partnerAccount || '').trim() || 'Partner';
        const connectionKey = data?.connection || 'salesforce';
        const connectionLabelMap = {
            salesforce: 'Salesforce',
            hubspot: 'HubSpot',
            pipedrive: 'Pipedrive',
            freshsales: 'Freshsales',
        };
        const connectionLabel = connectionLabelMap[connectionKey] || account;
        const today = new Date().toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
        });
        const row = {
            id: `partner-new-${Date.now()}`,
            index: 0, // re-computed by the child getter
            name: account,
            connectionLabel,
            connectionHref: '#',
            lastModified: today,
            createdDate: today,
            status: 'In Process',
            partnerCrm: connectionLabel,
            recordPages: '-',
            mappingLabel: 'Review Mapping',
            mappingHref: '#',
        };
        this._extraPartnerConnections = [row, ...this._extraPartnerConnections];

        // Mark the map-account step complete as part of the save so the
        // step's checkbox fills and the completion gate re-evaluates.
        const id = 'pc-req-map-account';
        if (!this._userCompletedStepIds.has(id)) {
            this._userCompletedStepIds = new Set(this._userCompletedStepIds).add(id);
            this._persistCompletedStepIds();
            this._checkAllStepsComplete();
        }
    }

    /**
     * Gate for the auto-transition to the Completed feature state.
     *
     * Product rule: when every gating step on the feature page reaches
     * complete, the feature card flips to `complete` (and the page
     * re-derives to the Completed layout — monitor card on top, all
     * setup sections collapsed).
     *
     * Gating steps = PEC + Turn On + Required. Advanced is explicitly
     * excluded because it wears the "Optional" pill; requiring optional
     * work to reach Complete would leave users stuck.
     *
     * Called at the end of every step-mutation handler + the last
     * Turn-On timer so the transition fires on the same paint tick as
     * the final completion event. Idempotent — a second call after the
     * feature is already complete is a no-op.
     */
    _checkAllStepsComplete() {
        if (!this.feature) return;
        // Bail if we're already in a terminal Complete-like state so
        // this never re-transitions or re-persists.
        const s = this.feature.state;
        if (s === 'complete' || s === 'view-only' || s === 'monitor') return;
        // Agentforce pages don't reach Complete via this path — there's
        // no PEC or Required section here yet. Completion will be
        // driven by the template gallery once it lands (each template's
        // Installed state contributing to the roll-up). Bailing early
        // means Turn On activation on Agentforce fires its animation
        // and settles as 'in-progress' + turnOnActivated:true, without
        // silently jumping straight to Complete.
        if (this.isAgentforce) return;
        // PEC gate: every PEC step id must be in _completedPecStepIds.
        if (this.pecIncomplete) return;
        // Turn On gate: activation flag must have flipped (which also
        // means every Turn On automation step has ticked over).
        if (!this.isTurnOnActivated) return;
        // Required gate: every authored Required step must be
        // user-completed. Advanced is intentionally NOT checked.
        const required = getFeatureRequiredSteps(this.feature);
        for (const step of required) {
            if (!this._userCompletedStepIds.has(step.id)) return;
        }
        // All gates cleared — persist Completed via MERGE-semantic
        // setFeatureOverride (not the REPLACE-semantic
        // setFeatureCardState). MERGE preserves any sibling override
        // fields that were written along the way:
        //   • completedPecStepIds  — every PEC step (they had to be
        //                            complete to pass the pec gate),
        //     and any user-completed
        //   • completedStepIds     — every Required step (same
        //                            reason) plus any Advanced steps
        //                            the user has actually completed
        //   • turnOnActivated      — harmless leftover; the
        //                            isTurnOnActivated getter short-
        //                            circuits to true for
        //                            state==='complete' anyway
        // Preserving completedStepIds is critical: on refresh/nav-
        // back _hydrateStepCompletions reads it to re-populate
        // _userCompletedStepIds, so both Required and Advanced steps
        // render their real user-completion state. Using REPLACE
        // here (as we did previously) wiped that array and forced us
        // to fall back on `isFeatureComplete` in the overlay — which
        // over-marked untouched Advanced steps.
        const featureId = this.feature.id;
        // Snapshot the current scroll anchor before we mutate reactive
        // state — the transition renders the monitor card above every
        // setup section and would otherwise push the user's viewport
        // downward. renderedCallback picks this up on the very next
        // paint and adds the anchor's delta back to scrollTop, so the
        // user stays pinned to whatever they were looking at and only
        // sees the new card if they scroll to the top themselves.
        this._captureScrollAnchor();
        setFeatureOverride(featureId, { state: 'complete' });
        // Set the just-completed flag BEFORE the reactive assignment
        // to this.feature so the same paint tick that flips
        // isFeatureComplete → true also sees _justCompletedInSession
        // → true. Result: the four setup section getters read
        // _renderAsInProgress → true and stay in their pre-transition
        // expanded posture, so the sections don't snap closed under
        // the user's finger on the transition. The flag is transient
        // (per-instance), so nav-away → nav-back will land on the
        // normal collapsed Completed layout — matching product rule
        // "don't collapse on the same tick; collapse on next visit".
        this._justCompletedInSession = true;
        this.feature = getFeature(featureId);
    }

    handleSectionToggle(event) {
        // Prototype: log the expand/collapse so we can see the events
        // wire correctly. Later this becomes analytics + persistence.
        // eslint-disable-next-line no-console
        console.info('[feature] section toggle', event.detail);
    }

    async handleSectionTurnOn(event) {
        // eslint-disable-next-line no-console
        console.info('[feature] section turn-on', event.detail);
        // Belt: the section already refuses to fire this event while
        // turnOnDisabled is true (PEC-incomplete guard). Suspenders:
        // check it again here — a future consumer might dispatch the
        // turn-on event without honoring the disabled flag.
        if (this.turnOnDisabled || !this.feature) return;

        // Calendar Sync for Partner: gate the on-flow behind the
        // Einstein-terms consent modal. User must check the "I'm
        // authorized" box and click Turn On before we run the
        // loading + activation sequence. Off-flow (already-on toggle
        // click) falls through untouched.
        if (
            this.feature.id === 'calendar-sync-partner' &&
            !this.isTurnOnActivated
        ) {
            const featureId = this.feature.id;
            const result = await TurnOnConsentModal.open({
                size: 'medium',
                label: 'Turn on Einstein Activity Capture?',
                featureName: 'Einstein Activity Capture',
            });
            if (!result || result.action !== 'turn-on') return;
            if (!this.feature || this.feature.id !== featureId) return;
            // Run the standard loading sequence: spinner + "This may
            // take several minutes..." message, then flip to activated.
            this._runTurnOnLoading(featureId);
            return;
        }
        // Turn-off flow: when the section is toggle-controlled and
        // already activated, the same `turnon` event doubles as a
        // "turn off" click. Wipe the feature override entirely so
        // the sfg-feature-card article resets to its authored
        // baseline (state, turnOnActivated, and any completedStepIds
        // all go away), cancel any mid-flight loading timers, and
        // rehydrate the local feature record so downstream getters
        // see the reset on the same paint tick.
        if (this.isTurnOnActivated && this.turnOnControl === 'toggle') {
            const featureId = this.feature.id;
            // Cancel any in-flight loading timers from the on-flow and drop
            // its step-completion markers so a subsequent turn-on cleanly
            // re-runs the automation timeline.
            this._turnOnLoadingTimers.forEach(clearTimeout);
            this._turnOnLoadingTimers = [];
            this._turnOnLoading = false;
            this._completedTurnOnStepIds = new Set();
            // Wipe the whole feature override — clears both `turnOnActivated`
            // and any promoted `state` so the sfg-fcard on the landing page
            // resets to its authored baseline. We deliberately do NOT wipe
            // _completedPecStepIds / _userCompletedStepIds: those are the
            // user's PEC + Required progress, and they are what unlocked
            // the Turn On control in the first place. Clearing them would
            // flip turnOnDisabled back to true and block the user from
            // toggling the section back on.
            setFeatureCardState(featureId, null);
            if (this.feature?.id === featureId) {
                this.feature = getFeature(featureId);
            }
            return;
        }
        // Already activated → no-op.
        if (this.isTurnOnActivated) return;
        // Turn On activates immediately — no automation loading sequence.
        // Persist turnOnActivated so the landing card reads post-Turn-On
        // on return + refresh, then rehydrate the local feature record so
        // downstream getters (turnOnState, showRequiredSection,
        // showAdvancedSection) flip on the same paint tick as the toggle.
        const featureId = this.feature.id;
        const patch = { turnOnActivated: true };
        if (this.isAgentforce) {
            const s = this.feature?.state;
            if (s === 'not-started' || s === 'suggested') {
                patch.state = 'in-progress';
            }
        }
        setFeatureOverride(featureId, patch);
        if (this.feature?.id === featureId) {
            this.feature = getFeature(featureId);
            this._checkAllStepsComplete();
        }
    }

    // ─────────────────────────────────────────────────────────────
    //  Agentforce template handlers
    //
    //  Three intents wired to the <sfg-template-section> API:
    //    toggle    — expand/collapse the main chevron
    //    pectoggle — expand/collapse the mini "Prerequisite Steps"
    //                collapsible (only relevant post-PEC-complete)
    //    turnon    — kick off the per-template turn-on loading
    //                sequence, then mark the template activated
    //
    //  PEC step completions bubble up through the standard
    //  handleStepPrimaryAction / handleStepCheckedChange paths;
    //  those already know how to key by `data-section` on the
    //  dispatching sfg-step. We add a `data-section="template-pec"`
    //  case in those handlers below to route the mutation into the
    //  per-template Set instead of the shared _completedPecStepIds.
    // ─────────────────────────────────────────────────────────────

    handleTemplateToggle(event) {
        const tid = event?.detail?.templateId;
        if (!tid) return;
        const next = new Set(this._templateExpandedIds);
        if (next.has(tid)) next.delete(tid);
        else next.add(tid);
        this._templateExpandedIds = next;
        this._persistTemplateState();
    }

    handleTemplatePecToggle(event) {
        const tid = event?.detail?.templateId;
        if (!tid) return;
        const next = new Set(this._templatePecExpandedIds);
        if (next.has(tid)) next.delete(tid);
        else next.add(tid);
        this._templatePecExpandedIds = next;
        this._persistTemplateState();
    }

    handleTemplateTurnOn(event) {
        const tid = event?.detail?.templateId;
        if (!tid) return;
        // Guard against re-entry: an already-loading or already-
        // activated template is a no-op. The component filters
        // clicks in the same way (toggleInteractive), so this is
        // the defensive-copy check the same as handleSectionTurnOn.
        if (
            this._templateLoadingIds.has(tid) ||
            this._templateActivatedIds.has(tid)
        ) {
            return;
        }
        // Belt: the template's own toggleInteractive check already
        // suppresses the click while `blocked` is true. Suspenders:
        // re-check the gate here so a future consumer that
        // programmatically dispatches `turnon` can't slip past the
        // dependency on the main feature Turn On section.
        if (this.templatesBlockedByFeatureTurnOn) return;
        // Mark loading + schedule the activation. We keep the
        // per-template loading timer bag so a rapid nav-away
        // clears it in disconnectedCallback without touching
        // other templates that may also be mid-flight.
        this._templateLoadingIds = new Set(this._templateLoadingIds).add(tid);
        const timer = setTimeout(() => {
            // Verify we're still mounted and still on the same
            // feature — a mid-flight navigate away otherwise fires
            // a write against a detached component. The bag is
            // wiped in disconnectedCallback so the isConnected
            // check on `this.feature` is enough here (feature is
            // set on mount, cleared implicitly on unmount).
            if (!this.feature) return;
            const loading = new Set(this._templateLoadingIds);
            loading.delete(tid);
            this._templateLoadingIds = loading;
            this._templateActivatedIds = new Set(this._templateActivatedIds).add(
                tid,
            );
            // Auto-expand the template if it wasn't already open, so
            // the user sees the just-appeared post-turn-on steps
            // without another click.
            if (!this._templateExpandedIds.has(tid)) {
                this._templateExpandedIds = new Set(
                    this._templateExpandedIds,
                ).add(tid);
            }
            this._persistTemplateState();
            // Timer done; drop it from the bag so the disconnect
            // cleanup doesn't try to clear a fired timeout.
            const arr = this._templateLoadingTimers[tid] || [];
            this._templateLoadingTimers[tid] = arr.filter(
                (t) => t !== timer,
            );
        }, 2000);
        const bag = this._templateLoadingTimers[tid] || [];
        this._templateLoadingTimers[tid] = [...bag, timer];
    }

    /**
     * Mark a template PEC step complete when the user clicks its
     * primary action ("Configure") OR ticks its checkbox. Routed
     * from handleStepPrimaryAction / handleStepCheckedChange via
     * the `data-section="template-pec"` marker + `data-template-id`
     * attribute the template file sets on each PEC sfg-step.
     */
    _markTemplatePecStepComplete(templateId, stepId) {
        if (!templateId || !stepId) return;
        const existing = this._templateCompletedPecStepIds[templateId]
            || new Set();
        if (existing.has(stepId)) return;
        const nextSet = new Set(existing).add(stepId);
        // Rebuild the outer object so LWC picks up the change (a
        // mutation of a nested Set alone doesn't trigger the
        // getter). Same reactivity pattern used above for
        // _completedNestedByStepId.
        this._templateCompletedPecStepIds = {
            ...this._templateCompletedPecStepIds,
            [templateId]: nextSet,
        };
        this._persistTemplateState();
    }

    _runTurnOnLoading(featureId) {
        if (!featureId || this._turnOnLoading) return;
        this._turnOnLoading = true;
        this._completedTurnOnStepIds = new Set();

        const steps = getFeatureTurnOnSteps(this.feature) || [];
        const stepInterval = 900;
        const finalDelay = Math.max(steps.length, 1) * stepInterval + 400;

        steps.forEach((step, idx) => {
            const t = setTimeout(() => {
                if (!this.feature || this.feature.id !== featureId) return;
                this._completedTurnOnStepIds = new Set(
                    this._completedTurnOnStepIds,
                ).add(step.id);
            }, (idx + 1) * stepInterval);
            this._turnOnLoadingTimers.push(t);
        });

        const finish = setTimeout(() => {
            if (!this.feature || this.feature.id !== featureId) return;
            this._turnOnLoading = false;
            this._completedTurnOnStepIds = new Set();
            setFeatureOverride(featureId, { turnOnActivated: true });
            this.feature = getFeature(featureId);
            this._checkAllStepsComplete();
        }, finalDelay);
        this._turnOnLoadingTimers.push(finish);
    }

    disconnectedCallback() {
        // Cancel any in-flight loading timers so a mid-flight navigate
        // away doesn't fire mutations against a detached component and
        // doesn't accidentally activate the feature (the click is lost
        // and the user re-clicks on return). Same rationale for the
        // per-step animation timers below.
        for (const t of this._turnOnLoadingTimers) clearTimeout(t);
        this._turnOnLoadingTimers = [];
        for (const t of this._stepAnimationTimers) clearTimeout(t);
        this._stepAnimationTimers = [];
        // Per-template turn-on loading timers — mirror the section-
        // level cleanup above so navigating away mid-animation
        // doesn't fire a stale activation write for any template.
        for (const bag of Object.values(this._templateLoadingTimers)) {
            for (const t of bag) clearTimeout(t);
        }
        this._templateLoadingTimers = {};
    }

    handleHeaderCta(event) {
        // The header CTA fires with detail = { state, title } where `state`
        // is the *header* state (see sfg/pageHeader). We only intercept
        // the "Get Started" variant (`not-started` header) here — the
        // "View Purchase Options" variant is still a no-op prototype
        // stub until the purchase flow exists.
        //
        // Product rule ("Get Started" click, revised):
        //   • The feature card moves from `not-started` → `in-progress`
        //     ("Keep Going" on the landing). The change is persisted via
        //     data/features so the Salesforce Go landing shows the new
        //     state as soon as the user navigates back.
        //   • The feature-page header re-derives to the `configuration`
        //     variant (headerState getter), which in turn flips
        //     showSetupSections true and reveals the PEC / Turn On /
        //     Required / Advanced stack.
        //   • PEC is intentionally NOT bulk-completed — in-progress
        //     means the user is entering the active-setup phase, so
        //     PEC opens with its authored per-step states (incomplete).
        //     Turn On stays disabled with a dependency warning until
        //     every PEC step is checked off. _seedPecCompletions is the
        //     single source of truth for both the cold-load path and
        //     the here-and-now transition so the two behave identically.
        // eslint-disable-next-line no-console
        console.info('[feature] header CTA', event.detail);
        const headerState = event?.detail?.state;
        if (headerState !== 'not-started' || !this.feature) return;
        // setFeatureCardState uses REPLACE semantics, so any stale
        // turnOnActivated from a prior lifecycle is wiped here — a
        // fresh in-progress starts with no Turn On sub-state.
        setFeatureCardState(this.feature.id, 'in-progress');
        // Re-hydrate from the overlay so the local feature record
        // matches what the landing / other readers will see (and so
        // getters like isTurnOnActivated read the wiped-out override).
        this.feature = getFeature(this.feature.id);
        this._seedPecCompletions();
        // The setFeatureCardState REPLACE also wiped any prior
        // completedStepIds — re-hydrate so _userCompletedStepIds
        // matches the (now empty) persisted view. Same reason we
        // reseed PEC: keep the in-memory + persisted view aligned
        // across the lifecycle transition.
        this._hydrateStepCompletions();
    }

    handleBack() {
        navigate('/setup/salesforce-go');
    }
}
