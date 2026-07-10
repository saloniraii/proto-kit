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

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.feature = getFeature(id);
        }
        // Consume the one-shot nav source hint (see data/navSource). When
        // the user arrived here from the Salesforce Go landing we tighten
        // the breadcrumb; on refresh / deep-link this is null and the full
        // breadcrumb renders.
        this.navSource = takeNavSource();
        // Seed PEC completion from the source data so steps that ship
        // in the 'complete' state (or manual + completed=true) count as
        // done before the user clicks anything.
        //
        // Product rule ("Keep Going" / in-progress and beyond): if the
        // feature's card state means Turn On is already on (in-progress
        // = "Keep Going", complete, view-only, monitor), then by
        // definition PEC is fully complete — you can't have flipped
        // Turn On without clearing prerequisites. Auto-seed every PEC
        // step id in those states so the section renders "done" and
        // pecIncomplete → turnOnDisabled correctly returns false.
        const seed = new Set();
        const featureIsOn = ['in-progress', 'complete', 'view-only', 'monitor']
            .includes(this.feature?.state);
        for (const s of getFeatureSteps(this.feature)) {
            if (featureIsOn || s.state === 'complete' || s.completed === true) {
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
     * Feature-body visibility rule (product spec, "establishing one more
     * truth"): when the card state is `upsell` — i.e. the card CTA reads
     * "View Feature" and the header CTA reads "View Purchase Options" —
     * the feature page skips the four setup sections (PEC, Turn On,
     * Required, Advanced Functionality) entirely. Nothing to configure
     * yet: the user is still deciding whether to buy the feature, so
     * the page opens straight into Benefits → Resources → Purchase
     * Options. All other card states render the full setup stack.
     */
    get showSetupSections() {
        return this.feature?.state !== 'upsell';
    }

    /** Middle breadcrumb crumb: derived from the feature's section. */
    get sectionLabel() {
        return getFeatureSectionLabel(this.feature);
    }

    /** Skip the middle "Feature Set" crumb when the user came from the
     * Salesforce Go landing — the landing → feature journey doesn't need
     * the intermediate JTBD grouping. */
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
     *    in-progress / complete / view-only → 'on'      (user can flip off)
     *    monitor                            → 'on-disabled' (locked on)
     *    suggested / not-started / upsell / placeholder
     *                                       → 'not-started'
     *  Product rule for in-progress ("Keep Going"): the feature is
     *  already turned on and the user is working through Required
     *  steps, so Turn On renders as an active toggle. There's no
     *  direct "loading" card state today — that value is reserved
     *  for when an actual turn-on is in flight (future). */
    get turnOnState() {
        const s = this.feature?.state;
        if (s === 'monitor') return 'on-disabled';
        if (s === 'complete' || s === 'view-only' || s === 'in-progress') return 'on';
        return 'not-started';
    }

    /** Which control the Turn On action renders — orthogonal to state
     *  per Figma. On the feature page we want:
     *    not-started → 'button'  (primary CTA the user clicks to activate)
     *    on / on-disabled → 'toggle'  (settings-style; user can flip
     *                                  back off if it's not locked on)
     *  A separate getter (rather than hard-coding in the template) so
     *  a future feature-record override can point specific features
     *  either way (e.g., a settings-style feature that starts as a
     *  toggle even when it's not-started). */
    get turnOnControl() {
        const s = this.turnOnState;
        if (s === 'on' || s === 'on-disabled') return 'toggle';
        return 'button';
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

    /** Convenience predicate — "Keep Going" / in-progress features have
     *  a distinct opening posture (PEC and Turn On collapsed, Required
     *  expanded). Kept as a getter so future rules can layer on the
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
     *  Collapsed for in-progress (checklist is already done — see
     *  connectedCallback seed — let Required take focus) and for
     *  complete (everything is done; all sections collapse). */
    get pecExpanded() {
        return !(this.isFeatureInProgress || this.isFeatureComplete);
    }

    /** Initial expanded state for the Turn On section. Default open
     *  because Turn On is the primary action for most states.
     *  Collapsed for in-progress (toggle is already on; nothing to
     *  click here) and complete (feature is fully done; all sections
     *  collapse). */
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
     *  Product rule: whenever Turn On is on ('on' or 'on-disabled'),
     *  every automation step by definition already ran to completion —
     *  the toggle can't be in the on posture with pending automation
     *  work. Override each step's state to 'complete' so the timeline
     *  reads as a finished checklist. */
    get turnOnSteps() {
        const steps = getFeatureTurnOnSteps(this.feature);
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
     *  steps have no nested content and render as compact rows. */
    get requiredSteps() {
        return getFeatureRequiredSteps(this.feature);
    }

    /** Advanced-Functionality Steps stack — nice-to-have optional
     *  setup (analytics, integrations, webhooks). Section header
     *  already carries the "Optional" pill; the individual steps
     *  mix toggle and button actions plus one Limited Access pill
     *  so all major sfg-step variants render on one screen. */
    get advancedSteps() {
        return getFeatureAdvancedSteps(this.feature);
    }

    handleStepToggle(event) {
        // Prototype: log the toggle flip. Real implementation will
        // persist the per-step on/off state so a page refresh
        // remembers what the user turned on or off.
        // eslint-disable-next-line no-console
        console.info('[feature] step toggle', event.detail);
    }

    handleStepCheckedChange(event) {
        // Prototype: log the manual completion toggle. Real
        // implementation will persist the per-step completed state
        // so a page refresh remembers what the user checked off.
        // eslint-disable-next-line no-console
        console.info('[feature] step checked change', event.detail);
        // Track PEC step completions so pecIncomplete → turnOnDisabled
        // stays live. Only PEC sfg-step elements carry data-section="pec",
        // so this handler is a no-op for Required / Advanced checkboxes.
        const el = event.currentTarget;
        if (el?.dataset?.section !== 'pec') return;
        const id = el.dataset.stepId;
        if (!id) return;
        const next = new Set(this._completedPecStepIds);
        if (event.detail?.completed) next.add(id);
        else next.delete(id);
        this._completedPecStepIds = next;
    }

    handleStepPrimaryAction(event) {
        // Prototype simulation: clicking "Manage" on a system PEC step
        // (which in production opens a setup UI where the admin
        // configures the org and the system detects completion) is
        // treated here as the completion signal. This lets the demo
        // fully exercise the PEC → Turn On unlock flow without a real
        // downstream integration. Preserve the anchor default so the
        // href still navigates if the consumer wired a real URL.
        const el = event.currentTarget;
        if (el?.dataset?.section !== 'pec') return;
        const id = el.dataset.stepId;
        if (!id) return;
        const next = new Set(this._completedPecStepIds);
        next.add(id);
        this._completedPecStepIds = next;
    }

    handleSectionToggle(event) {
        // Prototype: log the expand/collapse so we can see the events
        // wire correctly. Later this becomes analytics + persistence.
        // eslint-disable-next-line no-console
        console.info('[feature] section toggle', event.detail);
    }

    handleSectionTurnOn(event) {
        // Prototype: log the turn-on click; real implementation will
        // flip the feature's state and re-render dependent sections.
        // eslint-disable-next-line no-console
        console.info('[feature] section turn-on', event.detail);
    }

    handleHeaderCta(event) {
        // Prototype: card → page navigation happens on the landing; the header
        // CTA on the feature page currently just logs. Wire the actual
        // purchase / setup destinations here when they exist.
        // eslint-disable-next-line no-console
        console.info('[feature] header CTA', event.detail);
    }

    handleBack() {
        navigate('/setup/salesforce-go');
    }
}
