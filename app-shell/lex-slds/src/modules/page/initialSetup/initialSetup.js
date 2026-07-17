import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import {
    getInitialSetup,
    getInitialSetupTurnOnSteps,
    getInitialSetupBenefits,
    getInitialSetupRequiredSteps,
} from 'data/initialSetups';
import { getCloud } from 'data/clouds';

/**
 * Initial Setup page — destination of the "Get Started" CTA on any
 * sfg-initial-setup-card on the Salesforce Go landing.
 *
 * View state machine (two mutually-exclusive body views):
 *
 *   1. OPTION SELECTION (default on page mount) — the option-selection
 *      view: sfg-page-header-feature-set on top, sfg-option-section in
 *      the body listing the alternative setup paths (Figma 18111-11773).
 *
 *   2. SETUP IN PROGRESS (after a non-upsell option's CTA fires) — the
 *      option section disappears and is replaced by:
 *        • sfg-section type="turn-on" — heading reads "Install
 *          {optionTitle}" (turnOnHeadingPrefix="Install") and the CTA
 *          reads "Install" instead of "Turn On" (turnOnButtonLabel).
 *          Steps are the option/setup-scoped Turn On automation list;
 *          click → 2s-per-step cascade → completed → CTA settles.
 *        • sfg-section type="general" — the Required section. Shows
 *          only after the install cascade completes (turnOnState ===
 *          'on'). Renders sfg-step atoms for the option's / setup's
 *          `requiredSteps`. Individual steps track their own
 *          "completed" state via _completedRequiredStepIds and the
 *          checkedchange / primaryaction / toggle handlers.
 *        • sfg-benefit-section (type=text-image, 3-up grid) below —
 *          Figma node 18445-42830 variant.
 *      Back-nav lives in the header breadcrumb (see
 *      sfg-page-header-feature-set intermediate-crumbs).
 *
 * Upsell options (`Learn More`) never enter view 2 — they surface a
 * paywall / marketing surface instead. That routing is a follow-up;
 * for now upsell clicks are dropped (event fires but the view doesn't
 * flip).
 *
 * URL: /setup/salesforce-go/initial-setup/:id
 */
export default class InitialSetup extends LightningElement {
    setup = null;

    // ─── Option selection ─────────────────────────────────────────────
    // Populated by handleOptionAction when a non-upsell option's CTA
    // fires. Structure: { id, state, title }. When null, the
    // sfg-option-section view is active.
    _selectedOption = null;

    // ─── Turn On cascade (mirrors page-feature) ───────────────────────
    // Same three-piece contract as the feature page:
    //   _turnOnState        — 'not-started' | 'loading' | 'on'
    //   _turnOnLoading      — transient loading flag; while true the
    //                         steps overlay derives from
    //                         _completedTurnOnStepIds. On completion
    //                         we flip _turnOnState → 'on' and drop the
    //                         loading flag.
    //   _completedTurnOnStepIds — Set of step ids that have flipped to
    //                         'complete' during the current cascade.
    //                         Reassigned (not mutated) so LWC re-derives.
    //   _turnOnLoadingTimers — outstanding setTimeout handles, cleared
    //                         on disconnect or on option-change.
    _turnOnState = 'not-started';
    _turnOnLoading = false;
    _completedTurnOnStepIds = new Set();
    _turnOnLoadingTimers = [];

    // ─── Required-step completion tracking ───────────────────────────
    // Populated by handleRequiredStepPrimaryAction / -CheckedChange /
    // -Toggle as the user works through the post-install steps.
    // Reassigned (not mutated) so LWC re-derives requiredSteps.
    _completedRequiredStepIds = new Set();

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.setup = getInitialSetup(id);
        }
    }

    disconnectedCallback() {
        // Belt-and-suspenders — clear any in-flight cascade timers on
        // nav-away so they can't fire against a torn-down component.
        for (const t of this._turnOnLoadingTimers) clearTimeout(t);
        this._turnOnLoadingTimers = [];
    }

    get hasSetup() {
        return !!this.setup;
    }

    get cloudLabel() {
        const resolved = getCloud(this.setup?.cloud);
        return resolved ? resolved.label : this.setup?.cloud || '';
    }

    /** Page title — big display type at the top of the hero.
     *  • Option-selection view: "{record title} — {cloud}"
     *    (e.g. "Initial Cloud Setup — Sales").
     *  • Setup view (after an option is picked): the picked option's
     *    title verbatim (e.g. "IT Service Standard Initial Setup") so
     *    the header commits to the path the user chose. */
    get pageTitle() {
        if (!this.setup) return '';
        if (this._selectedOption) return this._selectedOption.title || '';
        return `${this.setup.title} — ${this.cloudLabel}`;
    }

    /** Shorter label for the breadcrumb crumb — Initial Setup pages
     *  drop the "— {Cloud}" suffix so the crumb reads as a category
     *  (e.g. "Initial Setup") rather than the full page title. In
     *  the setup view (after an option is picked) the current-page
     *  crumb becomes the picked option's title — the setup record's
     *  own label shifts into the intermediateCrumbs slot. */
    get crumbLabel() {
        if (this._selectedOption) return this._selectedOption.title || '';
        return this.setup?.title || '';
    }

    /** Intermediate crumbs handed to sfg-page-header-feature-set —
     *  only populated in the setup view, where we want the
     *  breadcrumb to read:
     *
     *    Salesforce Go > Initial Cloud Setup > {Option Title}
     *
     *  Clicking "Initial Cloud Setup" (the intermediate crumb)
     *  fires crumbclick, which handleCrumbClick uses to switch back
     *  to the option-selection view. */
    get intermediateCrumbs() {
        if (!this._selectedOption || !this.setup) return undefined;
        return [
            {
                id: 'option-selection',
                label: this.setup.title,
            },
        ];
    }

    get description() {
        return this.setup?.description || '';
    }

    /** Options surfaced by the sfg-option-section. Returns `undefined`
     *  (not `[]`) when the setup ships no options so the template can
     *  suppress the section entirely instead of rendering an empty
     *  container. */
    get options() {
        const list = this.setup?.options;
        return Array.isArray(list) && list.length ? list : undefined;
    }

    get hasOptions() {
        return !!this.options;
    }

    /** Section title mirrors the Figma placeholder "Choose How to Set
     *  Up [Cloud Name]" — we substitute the resolved cloud label so
     *  each cloud reads correctly (e.g. "Choose How to Set Up Sales"). */
    get optionsTitle() {
        return this.cloudLabel
            ? `Choose How to Set Up ${this.cloudLabel}`
            : 'Choose How to Set Up';
    }

    // ─── View switch ─────────────────────────────────────────────────
    /** True when the user has picked a non-upsell option; the page
     *  swaps its body to the Turn On + Resources view. */
    get isSetupView() {
        return !!this._selectedOption;
    }

    /** True when we should still be showing the option-selection
     *  view — either no option is picked yet, or the picked option
     *  was an upsell (which doesn't advance the view). */
    get isOptionView() {
        return !this._selectedOption && this.hasOptions;
    }

    // ─── Turn On section props ───────────────────────────────────────
    /** Turn On section title reads as the option name — sfg-section's
     *  turn-on variant prefixes `turnOnHeadingPrefix` (default
     *  "Turn on") automatically. The Initial Setup page overrides the
     *  prefix to "Install" so passing "IT Service Standard Initial
     *  Setup" renders "Install IT Service Standard Initial Setup"
     *  (matches Figma 18445-42828). */
    get selectedOptionTitle() {
        return this._selectedOption?.title || '';
    }

    /** Verb used in the Turn On section heading and button. Initial
     *  Setup is a provisioning flow, so it commits to "Install"
     *  across every option/cloud. If a future record needs a
     *  different verb, expose this as an @api or read it off the
     *  option record. */
    get turnOnHeadingPrefix() {
        return 'Install';
    }

    get turnOnButtonLabel() {
        return 'Install';
    }

    get turnOnDescription() {
        return 'Complete the setup steps below to install this option.';
    }

    /** Effective Turn On state — same map as the feature page but
     *  simpler because we have no card-state ladder to project onto.
     *  Loading beats everything so the spinner variant renders during
     *  the cascade. */
    get turnOnState() {
        if (this._turnOnLoading) return 'loading';
        return this._turnOnState;
    }

    /** Turn On steps overlay — while loading, project any completed
     *  ids onto the base list; when the state is 'on', every step is
     *  forced 'complete' (the toggle can't be on with unfinished
     *  automation). Mirrors page-feature's turnOnSteps getter. */
    get turnOnSteps() {
        const base = getInitialSetupTurnOnSteps(this.setup, this._selectedOption);
        if (this._turnOnLoading) {
            return base.map((step) => ({
                ...step,
                state: this._completedTurnOnStepIds.has(step.id)
                    ? 'complete'
                    : 'in-progress',
            }));
        }
        if (this._turnOnState === 'on') {
            return base.map((step) => ({ ...step, state: 'complete' }));
        }
        return base;
    }

    // ─── Required section (post-install) ─────────────────────────────
    /** Base Required-step list resolved for the current setup +
     *  picked option, with any in-session completions overlaid so
     *  sfg-step's ring flips from active → complete on interaction.
     *  Returns [] when the setup / option has no requiredSteps —
     *  the template gates on `showRequiredSection` so the whole
     *  section is suppressed cleanly. */
    get requiredSteps() {
        const base = getInitialSetupRequiredSteps(this.setup, this._selectedOption);
        return base.map((step) =>
            this._completedRequiredStepIds.has(step.id)
                ? { ...step, state: 'complete', completed: true }
                : step,
        );
    }

    /** Show the Required section iff:
     *   • we're in the setup view (option picked),
     *   • the Install cascade has completed (turnOnState === 'on'),
     *   • AND the record actually has Required steps to render.
     *  Any one missing → suppress the section entirely. */
    get showRequiredSection() {
        if (!this._selectedOption) return false;
        if (this._turnOnState !== 'on') return false;
        return this.requiredSteps.length > 0;
    }

    // ─── Benefits (below the Turn On section) ────────────────────────
    get benefits() {
        return getInitialSetupBenefits(this.setup, this._selectedOption);
    }

    // ─── Handlers ────────────────────────────────────────────────────
    handleBack(event) {
        event.preventDefault();
        navigate('/setup/salesforce-go');
    }

    /** Fires from sfg-option (bubbled via sfg-option-section). Upsell
     *  clicks are dropped — a follow-up will route them to the
     *  paywall / marketing surface. Non-upsell clicks flip the view
     *  to the Turn On + Resources setup panel. */
    handleOptionAction(event) {
        const { id, state, title } = event.detail || {};
        if (state === 'upsell') {
            // TODO: route to Purchase Options / paywall.
            // eslint-disable-next-line no-console
            console.info('[initial-setup] upsell option clicked', event.detail);
            return;
        }
        this._selectedOption = { id, state, title };
        // Reset Turn On state whenever the user picks (or re-picks)
        // an option so the cascade starts fresh.
        this._resetTurnOn();
        // Reset scroll to the top so the Turn On section is above the
        // fold — matches the "reset scroll on option pick" pattern
        // we use on the feature page.
        this._scrollToTop();
    }

    /** "Choose a different option" — surface a way back to the
     *  option-selection view without a full page reload. Also cancels
     *  any in-flight Turn On cascade. */
    handleChangeOption(event) {
        if (event) event.preventDefault();
        this._selectedOption = null;
        this._resetTurnOn();
        this._scrollToTop();
    }

    /** Intermediate breadcrumb click — right now there's only one
     *  intermediate crumb ("option-selection") that flips the view
     *  back to the option picker. If we add more crumbs later, key
     *  on `event.detail.id` for the route. */
    handleCrumbClick(event) {
        if (event.detail?.id === 'option-selection') {
            this.handleChangeOption();
        }
    }

    /** Sfg-section 'turnon' event — kicks off the 2s-per-step cascade,
     *  same contract as page-feature's handleSectionTurnOn. */
    handleTurnOn(event) {
        // eslint-disable-next-line no-console
        console.info('[initial-setup] section turn-on', event?.detail);
        // Belt: the section refuses to re-emit while loading / on, but
        // guard here too so a stale event can't restart the cascade.
        if (this._turnOnLoading || this._turnOnState === 'on') return;

        this._turnOnLoading = true;
        this._completedTurnOnStepIds = new Set();

        const steps = getInitialSetupTurnOnSteps(this.setup, this._selectedOption);
        for (let i = 0; i < steps.length; i += 1) {
            const step = steps[i];
            const isLast = i === steps.length - 1;
            const timer = setTimeout(
                () => {
                    // Reassign the Set (LWC doesn't observe mutations)
                    // so turnOnSteps re-derives with this step flipped
                    // to complete.
                    const next = new Set(this._completedTurnOnStepIds);
                    next.add(step.id);
                    this._completedTurnOnStepIds = next;
                    if (isLast) {
                        this._turnOnLoading = false;
                        this._turnOnState = 'on';
                    }
                },
                (i + 1) * 2000,
            );
            this._turnOnLoadingTimers.push(timer);
        }
    }

    /** sfg-step primary-action click — buttons on the Required
     *  section flip the step to 'complete' locally so the ring
     *  turns filled. No cascade / animation for Required steps
     *  (only the Install cascade uses that). Keyed on
     *  `data-step-id` because sfg-step's primaryaction event only
     *  carries { label, href } in detail — not the id. */
    handleRequiredStepPrimaryAction(event) {
        const stepId = event?.currentTarget?.dataset?.stepId;
        if (!stepId) return;
        this._markRequiredStepComplete(stepId);
    }

    /** sfg-step manual-checkbox click — same effect as clicking the
     *  primary action button on a system step. `event.detail.completed`
     *  tells us whether the checkbox went on or off; we only mark
     *  complete on transitions to true (one-way flow, mirrors the
     *  feature page). */
    handleRequiredStepCheckedChange(event) {
        const stepId = event?.currentTarget?.dataset?.stepId;
        if (!stepId) return;
        if (event?.detail?.completed === false) return;
        this._markRequiredStepComplete(stepId);
    }

    // ─── Internals ───────────────────────────────────────────────────
    _markRequiredStepComplete(stepId) {
        if (this._completedRequiredStepIds.has(stepId)) return;
        // Reassign (LWC doesn't observe Set mutations) so requiredSteps
        // re-derives with this id now marked complete.
        const next = new Set(this._completedRequiredStepIds);
        next.add(stepId);
        this._completedRequiredStepIds = next;
    }

    _resetTurnOn() {
        for (const t of this._turnOnLoadingTimers) clearTimeout(t);
        this._turnOnLoadingTimers = [];
        this._turnOnLoading = false;
        this._turnOnState = 'not-started';
        this._completedTurnOnStepIds = new Set();
        // Changing option also wipes Required-step progress — the
        // steps belong to the option/setup and don't carry across.
        this._completedRequiredStepIds = new Set();
    }

    _scrollToTop() {
        // The page scrolls at the .is-main container level (setup nav
        // is sticky), but window scroll is a safe fallback since the
        // is-main scroller is under a shadow root. Fire on the next
        // paint so the DOM has time to swap views first.
        requestAnimationFrame(() => {
            try {
                window.scrollTo({ top: 0, behavior: 'auto' });
            } catch (_) {
                // ignore — SSR / test envs without window.
            }
        });
    }
}
