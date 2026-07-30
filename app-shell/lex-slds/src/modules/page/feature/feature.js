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
import { takeNavSource, takeNavSourceExtra } from 'data/navSource';
import { getCloud } from 'data/clouds';
import { getTemplatesForFeature } from 'data/agentforceTemplates';
import {
    subscribeUserFeatures,
    isUserFeatureId,
    deleteUserFeature,
} from 'data/userFeatures';

/** Subtitle shown on a user-created feature's section header when
 *  that section has no authored content yet.  Replaces the generic
 *  hardcoded subtitle so an unconfigured section reads as an
 *  obvious "go author this" prompt rather than describing content
 *  that isn't there.  Hardcoded (non-user) features never use this
 *  — they always ship their sample content and keep their own
 *  purpose-written subtitles. */
const SECTION_EMPTY_DESCRIPTION = 'Enter details to populate your steps';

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
        // Optional context that a source page can attach — currently
        // used by the Feature Set page to inject its title + href as
        // the middle breadcrumb crumb (see data/navSource.setNavSource).
        this.navSourceExtra = takeNavSourceExtra(id);
        this._seedPecCompletions();
        this._hydrateStepCompletions();
        this._hydrateTemplateState();
        // If this page is rendering a user-created feature, watch the
        // store so an edit from any surface (e.g. another tab, or the
        // gear on this very page) triggers a re-read of the feature
        // record and a re-render of the header / body.
        if (isUserFeatureId(id)) {
            this._unsubscribeUserFeatures = subscribeUserFeatures(() => {
                const fresh = getFeature(id);
                // If the feature was deleted out from under us, kick
                // the user back to the landing so they aren't stuck
                // on a broken page.
                if (!fresh) {
                    navigate('/setup/salesforce-go');
                    return;
                }
                this.feature = fresh;
            });
        }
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
        // Apply the "first template auto-expanded when unblocked"
        // default. See _autoExpandFirstTemplate for the full rule.
        this._autoExpandFirstTemplate();
    }

    /**
     * Product rule (Agentforce feature pages only): when the main
     * feature Turn On section is ON, the first template in the list
     * should render expanded so the user always lands with visible
     * content to work through. When the main Turn On is OFF every
     * template stays collapsed (handled downstream in the
     * agentforceTemplates getter via `templatesBlockedByFeatureTurnOn
     * ? false : ...`) so the block reads as a hard gate.
     *
     * Behaviour:
     *   • Only fires when the persisted expanded set is empty —
     *     never overrides a user who has explicitly expanded /
     *     collapsed templates before.
     *   • On repeat visits where the user manually collapsed every
     *     template (leaving the set empty again), we DO re-apply the
     *     default. This is deliberate: the rule is "when main is on,
     *     first template expanded on entry", not "expanded exactly
     *     once ever".
     *   • Persists the auto-populated id so a subsequent
     *     handleTemplateToggle click correctly removes it via the
     *     `if (next.has(tid)) next.delete(tid)` branch (rather than
     *     re-adding it, which would leave the template stuck open).
     *
     * Called from _hydrateTemplateState (mount) and from the
     * main-feature Turn On completion callback (mid-session
     * activation) so both entry points stay in lockstep.
     */
    _autoExpandFirstTemplate() {
        if (!this.isAgentforce) return;
        if (this.templatesBlockedByFeatureTurnOn) return;
        if (this._templateExpandedIds.size > 0) return;
        const templates = getTemplatesForFeature(this.feature?.id);
        if (!templates || templates.length === 0) return;
        // v7 opts out of the "first template auto-expands when main
        // Turn On flips ON" default. Rationale: v7's PEC card is a
        // low-fi, template-agnostic "Complete the Prerequisite" row
        // by design (no info icon, no template-name repetition), so
        // popping the whole template open post-activation would
        // reintroduce exactly the visual weight v7 works to strip
        // out. Keeping the first template collapsed lets the user
        // opt into the prereqs on their own tempo. Every other
        // PEC approach (v1–v6) still auto-expands as before, so the
        // opt-out is scoped strictly to v7 to avoid regressing the
        // established Agentforce-page landing behaviour.
        if (templates[0].pecApproach === 'v7') return;
        this._templateExpandedIds = new Set([templates[0].id]);
        this._persistTemplateState();
    }

    /**
     * Companion to _autoExpandFirstTemplate — runs on the exact
     * transition where the Main feature Turn On finishes activating
     * and the templates block lifts. Removes every v7 template id
     * from the persisted expanded set so the user always lands on
     * "v7 template collapsed", even if they had manually opened it
     * in a prior session (which would otherwise be re-honoured by
     * the auto-populated expanded set).
     *
     * Scope is deliberately narrow:
     *   • Only touches v7 template ids — v1–v6 templates keep their
     *     persisted expanded state as usual.
     *   • Called ONLY from the Main Turn On completion callback (see
     *     the animation site above). A subsequent manual expand of
     *     the v7 template through its own chevron will re-add the id
     *     and persist, and stays sticky from that point forward.
     *   • Only writes back when the set actually changed, so the
     *     no-op case (already collapsed / no v7 template) doesn't
     *     churn sessionStorage.
     */
    _collapseV7TemplatesAfterMainTurnOn() {
        if (!this.isAgentforce) return;
        const templates = getTemplatesForFeature(this.feature?.id);
        if (!templates || templates.length === 0) return;
        const next = new Set(this._templateExpandedIds);
        let changed = false;
        for (const t of templates) {
            if (t.pecApproach === 'v7' && next.has(t.id)) {
                next.delete(t.id);
                changed = true;
            }
        }
        if (!changed) return;
        this._templateExpandedIds = next;
        this._persistTemplateState();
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
            // Blocked (main feature Turn On is OFF) collapses every
            // template regardless of the user's persisted expanded
            // set. The set itself is left untouched — when the user
            // activates the main Turn On the templates re-open to
            // whatever they were before the block (typically the
            // auto-populated "first template" seeded by
            // _autoExpandFirstTemplate below).
            const expanded = this.templatesBlockedByFeatureTurnOn
                ? false
                : this._templateExpandedIds.has(t.id);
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
            // Split by PEC approach so the parent template can
            // project into the right named slot on
            // sfg-templateSection:
            //   • Outer (slot="pec")        → v1, v2 (no
            //     pecApproach set, or 'v2')
            //   • Inline (slot="pec-inline") → v3
            //   • Flat  (slot="pec-flat")   → v4 (no PEC card;
            //     prereqs render as bare sfg-step rows between
            //     two hairline dividers inside the template body,
            //     see the isV4 block in sfg/templateSection)
            //   • v5    (slot="pec-v5")     → v5 (nested
            //     "Complete the Prerequisites steps" collapsible
            //     inside the body; the child's own chevron owns
            //     show/hide, see the isV5 block in
            //     sfg/templateSection)
            // Kept mutually exclusive — same template never
            // projects into more than one slot at once.
            const isV3Pec = t.pecApproach === 'v3';
            const isV4Pec = t.pecApproach === 'v4';
            const isV5Pec = t.pecApproach === 'v5';
            const showPecStepsOuter =
                showPecSteps && !isV3Pec && !isV4Pec && !isV5Pec;
            const showPecStepsInline = showPecSteps && isV3Pec;
            const showPecStepsFlat = showPecSteps && isV4Pec;
            const showPecStepsV5 = showPecSteps && isV5Pec;
            // v4 renders post-turn-on steps inside its nested
            // "Enable" sub-section, projected into the dedicated
            // `v4-steps` slot (LWC rejects duplicate named slots,
            // so we can't reuse `steps` for both the classic and
            // v4 branches). Slot the steps unconditionally on v4
            // so they're available for the sub-section to display
            // — the child's showV4EnableSteps getter handles the
            // actual show/hide via the sub-section's chevron.
            //
            // v5 renders post-turn-on steps ABOVE the nested PEC
            // collapsible, in a dedicated `v5-steps` slot for the
            // same LWC1137 reason. v5 keeps the classic "only
            // after activation" gate so we project into `v5-steps`
            // only when activated.
            //
            // Non-v4/v5 templates keep the classic behaviour,
            // projected into `steps`.
            const showSteps = !isV4Pec && !isV5Pec && activated;
            const showV4Steps = isV4Pec;
            const showV5Steps = isV5Pec && activated;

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
                showPecStepsOuter,
                showPecStepsInline,
                showPecStepsFlat,
                showPecStepsV5,
                showSteps,
                showV4Steps,
                showV5Steps,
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

    /**
     * Plain-text label shown inside the amber dependency tooltip on
     * every blocked template header. Substitutes the current feature
     * title (e.g. "Agentforce for Marketing") so the ask is
     * self-explanatory even when the user hasn't scrolled up to see
     * the disabled Turn On section. Kept as a computed getter so a
     * future feature-rename automatically propagates. Consumed by
     * sfg-template-section's `dependency-tooltip` @api prop, which
     * itself accepts any plain text — no HTML, no inline links (per
     * the sfg-tooltip contract).
     */
    get templateDependencyTooltip() {
        const name = this.feature?.title || 'Agentforce';
        return `Turn on ${name} first to activate this template.`;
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

    /** Middle breadcrumb crumb. Precedence:
     *   1. nav-source extra label — set by upstream pages (e.g. the
     *      Feature Set page passes its title + href).
     *   2. feature section label (JTBD grouping) — the default.
     */
    get sectionLabel() {
        if (this.navSourceExtra?.label) return this.navSourceExtra.label;
        return getFeatureSectionLabel(this.feature);
    }

    /** Optional href for the middle crumb. When present the crumb
     *  renders as a real link back to that page (sfg-page-header
     *  handles the click). Currently set only when arriving from
     *  the Feature Set page — the JTBD label has no natural back-
     *  destination so we leave it unlinked. */
    get sectionHref() {
        return this.navSourceExtra?.href || '';
    }

    /** Skip the middle "Feature Set" crumb when the user came from the
     * Salesforce Go landing — the landing → feature journey doesn't need
     * the intermediate JTBD grouping. The hint is persisted in
     * sessionStorage (see data/navSource) so a refresh or a back-and-
     * forward on the same tab keeps the compact crumb; only a cold-tab
     * deep link opens with the full breadcrumb. Extra-context sources
     * (Feature Set page) always show the crumb because they supply
     * their own label. */
    get hideFeatureSet() {
        if (this.navSourceExtra?.label) return false;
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
     *  than a toggle flip.
     *
     *  User-created features let the stakeholder choose per feature
     *  via the Setup panel (Turn On tab → Yes/No reversibility
     *  question).  The choice lives on setup.turnOnControl; anything
     *  other than the string 'button' falls back to the standard
     *  'toggle' default so a missing / malformed value can't wedge
     *  the section. */
    get turnOnControl() {
        if (this.isAgentforce) return 'button';
        if (this.isUserCreated) {
            return this.feature?.setup?.turnOnControl === 'button'
                ? 'button'
                : 'toggle';
        }
        return 'toggle';
    }

    /** Warning icon on the Turn On header row. Product rule: the icon
     *  appears whenever any step inside PEC is still incomplete. Tied
     *  directly to pecIncomplete so the icon and the disabled control
     *  always agree (see turnOnDisabled below).
     *
     *  Agentforce pages don't have a PEC section, so there's no
     *  dependency to warn about — always false there. */
    get turnOnHasDependency() {
        if (this.isAgentforce) return false;
        return this.pecIncomplete;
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
        if (this.isAgentforce) return false;
        return this.pecIncomplete;
    }

    /** Whether the standard feature page renders a PEC section for
     *  this feature. Default true; features can opt out via two
     *  paths:
     *
     *    • hardcoded features — `hasPec: false` on the data record
     *      (see Partner Connect in data/features/features.js).
     *    • user-created features — Setup panel's "no PEC" checkbox,
     *      which persists as `setup.noPec: true` on the user record
     *      (see data/userFeatures.saveFeatureSetup).
     *
     *  Consumed by the template (to gate the PEC <sfg-section>
     *  render) and by `pecIncomplete` (to short-circuit the
     *  Turn-On dependency check when there's nothing to gate on
     *  — Turn On becomes enabled with no dependency warning). */
    get hasPec() {
        if (this.feature?.setup?.noPec === true) return false;
        return this.feature?.hasPec !== false;
    }

    /** Whether any step in the PEC section is still not complete. A
     *  step counts as complete if it's a manual step the user has
     *  checked off OR a system step currently in the 'complete' state
     *  — both cases land the step's id in _completedPecStepIds via
     *  connectedCallback (seed) or the checkedchange / primaryaction
     *  handlers (user interaction).
     *
     *  Short-circuit: features that opt out of PEC (`hasPec: false`)
     *  have nothing to complete, so Turn On is enabled with no
     *  dependency icon and _checkAllStepsComplete's PEC gate passes
     *  trivially. */
    get pecIncomplete() {
        if (!this.hasPec) return false;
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

    /** Description text bound to the Turn On section on the feature
     *  page.  For user-created features this is authored per feature
     *  in the Setup panel (Turn On tab → Description input).
     *  Falls back to the standard-feature default when empty so a
     *  stale record with a blank description still renders a
     *  meaningful subtitle. */
    get turnOnDescriptionEffective() {
        if (this.isUserCreated) {
            const authored = (this.feature?.setup?.turnOnDescription || '')
                .trim();
            if (authored !== '') return authored;
            // User feature with no authored subtitle — prompt the
            // author to fill it in via the Setup panel rather than
            // showing a generic default they didn't write.
            return SECTION_EMPTY_DESCRIPTION;
        }
        return 'Turn on the feature once prerequisites are complete.';
    }

    /** Default asset links row for the Turn On section. Shared across
     *  features today; can be lifted into data/features.js when we start
     *  authoring per-feature setup docs.
     *
     *  User-created features route through their Setup panel choice:
     *  setup.turnOnAssets is a 0–3 element array of {label, href}
     *  that the stakeholder authored in the Turn On tab.  Rows with
     *  empty labels get filtered out here (defense-in-depth — the
     *  save path already drops them, but a bad payload from
     *  hand-edited localStorage still can't land as an empty chip
     *  on the header row).  If the stakeholder hasn't authored
     *  anything, we render *no* assets rather than falling back to
     *  the hardcoded default — that keeps the section faithful to
     *  the author's intent (silent = no chips). */
    get turnOnAssets() {
        if (this.isUserCreated) {
            const raw = this.feature?.setup?.turnOnAssets;
            if (!Array.isArray(raw)) return [];
            return raw
                .filter(
                    (a) =>
                        a &&
                        typeof a.label === 'string' &&
                        a.label.trim() !== '',
                )
                .slice(0, 3)
                .map((a) => ({
                    label: a.label,
                    href: (a.href && a.href.trim()) || '#',
                }));
        }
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

    /** Whether the standard feature page renders an Advanced
     *  Functionality section for this feature. Default true;
     *  features can opt out entirely by setting `hasAdvanced: false`
     *  on their record (see Partner Connect in data/features).
     *  Consumed by `showAdvancedSection` so the render gate stays a
     *  single expression on the template side. */
    get hasAdvanced() {
        return this.feature?.hasAdvanced !== false;
    }

    get showAdvancedSection() {
        return this.isTurnOnActivated && this.hasAdvanced;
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
        } else if (section === 'required' || section === 'advanced') {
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

    handleSectionTurnOn(event) {
        // eslint-disable-next-line no-console
        console.info('[feature] section turn-on', event.detail);
        // Belt: the section already refuses to fire this event while
        // turnOnDisabled is true (PEC-incomplete guard). Suspenders:
        // check it again here — a future consumer might dispatch the
        // turn-on event without honoring the disabled flag.
        if (this.turnOnDisabled || !this.feature) return;
        // Already activated (or a second click while loading is still
        // in flight) → no-op. Future: on-to-off flow.
        if (this.isTurnOnActivated || this._turnOnLoading) return;
        // Kick off the loading sequence. The moment we set
        // _turnOnLoading true:
        //   • sfg-section repaints as the loading variant (spinner +
        //     "This may take several minutes..." message) via
        //     turnOnState → 'loading'.
        //   • Every automation step in the body slot flips to the
        //     in-progress spinner via turnOnSteps.
        // Then each step marks complete on a 2s interval. When the
        // last one lands we persist turnOnActivated (via the overlay
        // so the landing card reads post-Turn-On on return + refresh
        // and re-hydrate the local feature record so downstream getters
        // — turnOnState, showRequiredSection, showAdvancedSection — see
        // the flag on the same paint tick as the animation finish.
        this._turnOnLoading = true;
        this._completedTurnOnStepIds = new Set();
        const steps = getFeatureTurnOnSteps(this.feature);
        const featureId = this.feature.id;
        for (let i = 0; i < steps.length; i += 1) {
            const step = steps[i];
            const isLast = i === steps.length - 1;
            const timer = setTimeout(
                () => {
                    // Reassign the Set (mutations aren't reactive in LWC)
                    // so the turnOnSteps overlay re-derives with this
                    // step now marked complete.
                    const next = new Set(this._completedTurnOnStepIds);
                    next.add(step.id);
                    this._completedTurnOnStepIds = next;
                    if (isLast) {
                        this._turnOnLoading = false;
                        // Base override: persist Turn On activation.
                        const patch = { turnOnActivated: true };
                        // Agentforce carve-out: the header's status
                        // badge is gated on `turnOnActivated` via
                        // `headerCardState`, but the homepage
                        // sfg-feature-card is still driven by raw
                        // `state`. Promote pre-Turn-On states
                        // (not-started / suggested) up to
                        // 'in-progress' at the same time so the
                        // card badge on the landing page stays in
                        // lockstep with the header once the user
                        // activates Turn On. States that already
                        // sit at 'in-progress' / 'complete' /
                        // 'view-only' / 'monitor' are left alone.
                        if (this.isAgentforce) {
                            const s = this.feature?.state;
                            if (s === 'not-started' || s === 'suggested') {
                                patch.state = 'in-progress';
                            }
                        }
                        setFeatureOverride(featureId, patch);
                        // Only rehydrate if we're still bound to the
                        // same feature — a rapid nav to another feature
                        // shouldn't hijack this one's post-load render.
                        if (this.feature?.id === featureId) {
                            this.feature = getFeature(featureId);
                            // Post-activation: if this feature has no
                            // Required steps at all, Turn On completing
                            // is the last remaining gate — re-run the
                            // Complete-transition check so we roll
                            // straight to Completed on the same tick
                            // instead of waiting for a subsequent step
                            // event that will never fire.
                            this._checkAllStepsComplete();
                            // v7 opt-out (Manufacturing / Production
                            // Alert Triage today): actively strip every
                            // v7 template id from the persisted expanded
                            // set at the exact moment the Main Turn On
                            // finishes activating. Skipping the auto-
                            // ADD (see _autoExpandFirstTemplate) isn't
                            // enough on its own — if the user had opened
                            // the v7 template in a prior session, its id
                            // is already persisted, and the templates-
                            // block-lift would re-reveal it in the
                            // expanded state. This one-shot strip
                            // guarantees "post-Main-Turn-On landing =
                            // v7 template collapsed" regardless of any
                            // prior expand history, and only fires on
                            // this specific transition (not on every
                            // render), so a subsequent manual expand of
                            // the v7 template still sticks.
                            this._collapseV7TemplatesAfterMainTurnOn();
                            // Mid-session activation: the block on
                            // templates just lifted, so apply the same
                            // "first template auto-expands" default
                            // that _hydrateTemplateState would run on
                            // a fresh mount. No-op unless this is an
                            // Agentforce feature with templates and
                            // the user hasn't already expanded any.
                            this._autoExpandFirstTemplate();
                        }
                    }
                },
                (i + 1) * 2000,
            );
            this._turnOnLoadingTimers.push(timer);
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
        // User-features subscription — only installed for pages
        // rendering a user-created feature; a straight function-
        // check keeps the disconnect path safe on non-user pages.
        if (typeof this._unsubscribeUserFeatures === 'function') {
            this._unsubscribeUserFeatures();
            this._unsubscribeUserFeatures = null;
        }
    }

    // ─── User-created feature: builder-bar wiring ────────────────
    //
    // The header component surfaces a coral "Builder" bar when
    // `showBuilderBar` is on (see sfg/pageHeader).  We turn that on
    // for user-created feature pages so stakeholders can see they're
    // inside the builder sandbox and can delete the page via the
    // trailing button in the bar.  The store subscription installed
    // in connectedCallback re-reads the feature record after any
    // save (e.g. edited from the homepage) so header/body refresh
    // live, and it navigates back to the landing on delete so the
    // user isn't stranded on a "Feature not found" screen.

    _unsubscribeUserFeatures = null;

    /**
     * True when the currently-loaded feature was created via the
     * builder (data/userFeatures store).  Drives the builder-bar
     * visibility on the header and the mounting of the delete-
     * confirmation modal below.
     */
    get isUserCreated() {
        return !!(this.feature && this.feature._userCreated);
    }

    // ─── User-feature empty-state gates ──────────────────────────
    //
    // User features render only what the stakeholder authored via
    // the Setup panel — no sample-step fallback (see the
    // `_userCreated ? []` branches in data/features.getFeature*Steps
    // helpers).  When a section is empty for a user feature we swap
    // its child list for a small empty-state pointer telling the
    // stakeholder how to add steps, instead of leaving a bare
    // section header.  The gate is (a) user feature + (b) zero
    // steps for that specific slot so authored sections render
    // normally and hardcoded features are never affected.

    get pecEmptyForUser() {
        return this.isUserCreated && (this.steps || []).length === 0;
    }

    // Note: no turnOnEmptyForUser — the Turn On tab in the Setup
    // panel doesn't author steps, so a user feature's Turn On
    // section is expected to be step-less.  Rendering an empty-
    // state pointer there would confuse the stakeholder into
    // looking for a way to add steps that doesn't exist.  The
    // <sfg-automation-steps> block in the template gates on
    // hasTurnOnSteps below so a step-less section just shows the
    // control cleanly.

    /** True when the Turn On section has at least one automation
     *  step to render.  Gates the timeline in the section body so
     *  user-created features (which never author Turn On steps —
     *  see the note above) get a clean section with just the
     *  toggle/button, no empty timeline artifact. */
    get hasTurnOnSteps() {
        return (this.turnOnSteps || []).length > 0;
    }

    get requiredEmptyForUser() {
        return this.isUserCreated && (this.requiredSteps || []).length === 0;
    }

    get advancedEmptyForUser() {
        return this.isUserCreated && (this.advancedSteps || []).length === 0;
    }

    // ─── Section subtitles (empty-aware) ─────────────────────────
    //
    // Each step section shows a subtitle under its title.  For
    // hardcoded features that's a purpose-written line; for a
    // user-created feature with nothing authored in that section
    // yet we swap in SECTION_EMPTY_DESCRIPTION so the header prompts
    // the author instead of describing content that isn't there.
    // (Turn On uses turnOnDescriptionEffective above, which already
    // folds in the same placeholder for the no-subtitle case.)

    get pecDescription() {
        return this.pecEmptyForUser
            ? SECTION_EMPTY_DESCRIPTION
            : 'Complete the org-level prerequisites required before this feature can be turned on.';
    }

    get requiredDescription() {
        return this.requiredEmptyForUser
            ? SECTION_EMPTY_DESCRIPTION
            : 'Get started with the basics of this feature.';
    }

    get advancedDescription() {
        return this.advancedEmptyForUser
            ? SECTION_EMPTY_DESCRIPTION
            : 'Configure advanced settings, integrations, and edge-case behavior.';
    }

    /**
     * Setup slide-in open state.  Driven by the builder-bar
     * Setup button (fires `setup` event on the header).  The
     * panel itself lives at the bottom of feature.html — see
     * <sfg-setup-panel>.
     */
    setupPanelOpen = false;

    handleHeaderSetupClick(event) {
        if (event) event.preventDefault();
        this.setupPanelOpen = true;
    }

    handleSetupPanelClose() {
        this.setupPanelOpen = false;
    }

    /**
     * Delete-page intent from the builder-bar Delete button.
     * Opens the inline confirmation modal below the page — a
     * custom modal (not window.confirm) because native confirm
     * dialogs get suppressed by some browsers in preview / iframe
     * contexts and users miss them entirely.  The modal renders
     * as a full-viewport overlay so it can't be missed.
     */
    confirmDeleteOpen = false;

    handleHeaderDeletePageClick(event) {
        if (event) event.preventDefault();
        if (!this.feature) return;
        this.confirmDeleteOpen = true;
    }

    /** Resolved title for the confirmation modal.  Guards against a
     *  missing title so the copy still reads coherently. */
    get confirmDeleteMessage() {
        const title = (this.feature && this.feature.title) || 'this feature';
        return `Do you really want to delete ${title} ?`;
    }

    handleConfirmDelete(event) {
        if (event) event.preventDefault();
        if (!this.feature) return;
        const id = this.feature.id;
        this.confirmDeleteOpen = false;
        deleteUserFeature(id);
        navigate('/setup/salesforce-go');
    }

    handleCancelDelete(event) {
        if (event) event.preventDefault();
        this.confirmDeleteOpen = false;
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
