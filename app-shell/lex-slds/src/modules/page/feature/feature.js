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
        this._completedPecStepIds = seed;
    }

    get hasFeature() {
        return !!this.feature;
    }

    get headerState() {
        return this.feature ? getPageHeaderState(this.feature.state) : 'configuration';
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
     *  per Figma. On the feature page we render the toggle variant
     *  for every state so the affordance stays visually stable across
     *  the whole lifecycle:
     *    not-started      → grey unchecked toggle (user clicks to activate)
     *    on / on-disabled → filled blue toggle (user can flip back off
     *                                            unless it's locked)
     *  Kept as a getter (rather than hard-coding in the template) so
     *  a future feature-record override can still push specific
     *  features back to the button variant if their setup story
     *  warrants a stronger CTA. */
    get turnOnControl() {
        return 'toggle';
    }

    /** Warning icon on the Turn On header row. Product rule: the icon
     *  appears whenever any step inside PEC is still incomplete. Tied
     *  directly to pecIncomplete so the icon and the disabled control
     *  always agree (see turnOnDisabled below). */
    get turnOnHasDependency() {
        return this.pecIncomplete;
    }

    /** Master disable flag for the Turn On control. Product rule (from
     *  chat, "establishing one more truth"): if there is even one
     *  non-completed step in the PEC section then the Turn On section
     *  remains disabled with the dependency icon shown next to the
     *  title. Both signals derive from pecIncomplete so they stay in
     *  lockstep. */
    get turnOnDisabled() {
        return this.pecIncomplete;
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

    get showAdvancedSection() {
        return this.isTurnOnActivated;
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

    /** Initial expanded state for the PEC section. Default open so
     *  the user sees the prerequisite checklist front and center.
     *  Collapsed only for complete features (everything is done, so
     *  the whole stack collapses). In-progress opens PEC expanded so
     *  the user sees the incomplete-step list they need to clear
     *  before Turn On unlocks — matching the "PEC gates Turn On"
     *  product rule. */
    get pecExpanded() {
        return !this.isFeatureComplete;
    }

    /** Initial expanded state for the Turn On section. Default open
     *  so Turn On is discoverable. Collapsed for in-progress (the
     *  section is disabled by the PEC dependency — the dep icon in
     *  the collapsed header conveys that; expanding it before PEC is
     *  cleared just adds visual noise) and for complete (everything
     *  is done; whole stack collapses). */
    get turnOnExpanded() {
        return !(this.isFeatureInProgress || this.isFeatureComplete);
    }

    /** Initial expanded state for the Required section. Default open
     *  because this is where day-to-day setup work lives. Collapsed
     *  for complete features per the "everything done → all sections
     *  collapse" rule; in-progress leaves it open since Required is
     *  the actionable block for that state. */
    get requiredExpanded() {
        return !this.isFeatureComplete;
    }

    /** Initial expanded state for the Advanced Functionality section.
     *  Default open so optional configuration is discoverable.
     *  Collapsed for complete features per the "everything done →
     *  all sections collapse" rule. */
    get advancedExpanded() {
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
        // Feature-complete implies every step underneath is complete —
        // otherwise we couldn't have transitioned. This branch matters on
        // refresh of an already-Completed feature: the transient
        // _userCompletedStepIds set is empty on mount, but the authored
        // step baseline shouldn't reappear as Not Started. Same rule
        // powers Advanced too (which doesn't gate the transition but
        // should still render complete once the feature is Completed).
        const isUserComplete =
            this._userCompletedStepIds.has(step.id) || this.isFeatureComplete;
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
        } else if (section === 'required' || section === 'advanced') {
            const next = new Set(this._userCompletedStepIds);
            if (event.detail?.completed) next.add(id);
            else next.delete(id);
            this._userCompletedStepIds = next;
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
        } else if (section === 'required' || section === 'advanced') {
            if (this._userCompletedStepIds.has(id)) return;
            this._userCompletedStepIds = new Set(
                this._userCompletedStepIds,
            ).add(id);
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
        // All gates cleared — persist Completed via REPLACE-semantic
        // setFeatureCardState (turnOnActivated becomes implicit under
        // the 'complete' state; isTurnOnActivated still returns true
        // for complete). Re-hydrate the local feature record so every
        // getter that keys off feature.state — headerState,
        // isFeatureComplete, showMonitorCard, requiredExpanded,
        // advancedExpanded — re-derives on the same tick and the
        // page rerenders as the Completed layout.
        const featureId = this.feature.id;
        setFeatureCardState(featureId, 'complete');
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
                        setFeatureOverride(featureId, { turnOnActivated: true });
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
                        }
                    }
                },
                (i + 1) * 2000,
            );
            this._turnOnLoadingTimers.push(timer);
        }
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
    }

    handleBack() {
        navigate('/setup/salesforce-go');
    }
}
