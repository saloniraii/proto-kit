import { LightningElement, api, track } from 'lwc';
import {
    getFeatureSetup,
    saveFeatureSetup,
    generateSetupStepId,
    SETUP_SECTION_KEYS,
} from 'data/userFeatures';

/**
 * sfg-setup-panel — right-side slide-in for configuring the body
 * of a user-created feature page.
 *
 * The panel groups body configuration into four tabs, each mapping
 * 1:1 to a canonical Salesforce Go framework section that the
 * feature page renders below the header:
 *
 *   Pre-Requisites  → sfg-section (general) with sfg-step children,
 *                     title "Complete the Prerequisites"
 *   Turn On         → sfg-section (turn-on) with sfg-automation-step
 *                     children + the toggle CTA
 *   Required Steps  → sfg-section (general), title "Complete the
 *                     Required Steps"
 *   Optional Steps  → sfg-section (general), title "Unlock Advanced
 *                     Functionality"
 *
 * ## MVP scope
 *
 * Per-tab step editor: list of steps + add step + delete step.
 * Each step captures the minimum authoring set — title + optional
 * description — that the data/features normalizer needs to render
 * a real <sfg-step> / <sfg-automation-step> on the feature page.
 *
 * Save Changes writes the working copy into
 * data/userFeatures.saveFeatureSetup(featureId, ...), which merges
 * onto the feature record; the feature page re-reads and re-paints
 * via its existing userFeatures subscription.
 *
 * Richer step attributes (state, actionType, nested substeps,
 * tooltips, primary-action config) will layer in later without
 * changing this component's overall shape.
 *
 * ## API
 *
 *   @api open      — boolean, drives slide-in via CSS transform
 *   @api featureId — id of the feature being configured. Setup is
 *                    keyed by this in the userFeatures store.
 *
 * ## Events
 *
 *   close — user hit close-X / backdrop / Escape
 *   save  — user hit Save Changes.  Panel closes itself afterwards.
 *
 * ## Reactivity
 *
 * `_activeTab` and `_setup` are `@track` fields so tab switches
 * and step edits re-render without a manual reactivity bump.  On
 * open the working copy is (re)hydrated from the store — no
 * unsaved-change state survives a close, which matches how the
 * companion sfg-feature-builder behaves.
 */

const TABS = [
    { id: 'pec', label: 'Pre-Requisites' },
    { id: 'turnOn', label: 'Turn On' },
    { id: 'required', label: 'Required Steps' },
    { id: 'advanced', label: 'Optional Steps' },
];

/** Human-friendly copy per tab.  Kept as a lookup rather than
 *  inlined so the tab framework and the per-tab body stay
 *  cleanly separated. */
const TAB_META = {
    pec: {
        title: 'Complete the Prerequisites',
        description:
            'Steps the user must complete before Turn On becomes available. ' +
            "Renders as the 'Complete the Prerequisites' section at the top of the feature page. " +
            'Steps here are always system-validated; each authors a link-button (Internal or External) ' +
            'that jumps the user to the right setup surface.',
        addLabel: 'Add prerequisite step',
    },
    turnOn: {
        title: 'Turn On',
        description:
            'Author the section that flips the feature on. Pick a control ' +
            '(reversible toggle vs one-way button), write the subtitle, add 1–3 asset ' +
            "links for the section header (e.g. 'Preview Default Settings'), and — if " +
            'the feature needs it — script the automation-step timeline that runs when ' +
            'the user activates Turn On.',
        // Label for the submit button in the "Add a step" form
        // that renders inside the Turn On tab once the stakeholder
        // opts in to automation steps (see the `+ Add a step`
        // toggle at the bottom of the tab).
        addLabel: 'Add step',
    },
    required: {
        title: 'Complete the Required Steps',
        description:
            'Post-activation setup the user must complete before the feature is usable. ' +
            'Appears on the feature page after Turn On flips on. Steps here can be ' +
            'link-buttons or in-place toggles, and support a secondary CTA, an asset ' +
            'link, and an inline insight banner.',
        addLabel: 'Add required step',
    },
    advanced: {
        title: 'Unlock Advanced Functionality',
        description:
            "Optional deeper configuration. Renders as a collapsed 'Unlock Advanced " +
            "Functionality' section under Required — the user opens it only when they " +
            "want to dig further. Steps here don't gate the feature completion.",
        addLabel: 'Add optional step',
    },
};

function _emptySetup() {
    const base = SETUP_SECTION_KEYS.reduce((acc, k) => {
        acc[k] = [];
        return acc;
    }, {});
    // Boolean opt-outs authored inside individual tabs.  Kept
    // alongside the step arrays so the whole setup blob still
    // round-trips as one object through saveFeatureSetup.
    base.noPec = false;
    // Turn-On tab choice — 'toggle' when the feature is reversible
    // (users can turn it back off), 'button' when it's a one-way
    // commit.  Defaults to 'toggle' to match the standard-feature
    // default in feature.js.
    base.turnOnControl = 'toggle';
    // Author-time asset links for the Turn On section header (1–3).
    // Seeded with one blank row so the tab opens with a visible
    // editor rather than an empty stretch.  The panel enforces the
    // 1–3 range at the UI layer (Remove disabled at 1, Add disabled
    // at 3); the save handler drops rows with no label so blank
    // seeds don't pollute the persisted setup.
    base.turnOnAssets = [{ label: '', href: '' }];
    // Section subtitle (required by the panel UI, blank on a
    // fresh feature).  Feature page falls back to a hardcoded
    // default when a stale record ever leaks through empty.
    base.turnOnDescription = '';
    // Opt-in gate for embedded automation steps in the Turn On
    // section.  Off by default — most user features are just a
    // header + control, and step authoring is meaningful work.
    // The step editor stays hidden until the stakeholder flips
    // this to true (see showStepEditor).
    base.turnOnHasAutomation = false;
    return base;
}

/** Guarantee the asset-links array carries at least one editable
 *  row when the Turn On tab opens.  Called from _hydrate after
 *  loading the stored setup so a feature that was saved with
 *  zero links (author cleared all rows before saving) still
 *  presents an editable seed row instead of an empty tab. */
function _ensureOneAssetRow(assets) {
    if (Array.isArray(assets) && assets.length > 0) return assets.slice();
    return [{ label: '', href: '' }];
}

/**
 * Blank draft used by the "Add a step" form.  Carries every field
 * both sfg-step (general variant) and sfg-automation-step
 * (automation variant) accept — the save handler picks the
 * variant-appropriate subset based on the active tab.  Defaults
 * mirror the step components' own defaults so a step authored
 * with only a title reads exactly like a default step.
 *
 * Splitting `state` (general) from `automationState` (Turn On)
 * keeps a single draft object usable across tab switches without
 * one tab's state value bleeding into another tab's dropdown.
 */
const EMPTY_NEW_STEP = {
    // Common
    title: '',
    description: '',
    // ── General-step fields (sfg-step in PEC / Required / Advanced)
    type: 'system',
    state: 'active',
    // Note: `showOptionalBadge` / `showLimitedAccessBadge` are
    // intentionally not authored per step.  Optional-vs-required
    // is expressed at the section level — Optional Steps is its
    // own tab / section — so tagging individual steps as Optional
    // would double-signal the same thing.  Limited-Access is a
    // per-org runtime detail that doesn't belong in an author-time
    // form.
    // Action row (right side of the step)
    actionType: 'button',
    primaryActionLabel: '',
    primaryActionHref: '',
    primaryActionExternal: false,
    // Secondary button — an opt-in second CTA next to the primary.
    // Gated behind `hasSecondaryAction` so the tab body stays
    // compact for the (common) case of a single-button step.  The
    // sfg-step component supports exactly one secondary action;
    // adding a third button here would require extending sfg-step's
    // API (`tertiaryAction*`) which is out of scope for the builder.
    hasSecondaryAction: false,
    secondaryActionLabel: '',
    secondaryActionHref: '',
    secondaryActionExternal: false,
    toggleOn: false,
    toggleLabelOn: '',
    toggleLabelOff: '',
    // Learn-more link (below the description).  Gated behind
    // `hasLearnMoreLink` — the form asks first whether the step
    // needs a link at all so the tab isn't cluttered with three
    // empty inputs for the (common) case that it doesn't.
    hasLearnMoreLink: false,
    learnMoreLabel: '',
    learnMoreHref: '',
    learnMoreExternal: false,
    // Insight banner (state-tinted row under the description)
    insightMessage: '',
    insightLinkLabel: '',
    insightLinkHref: '',
    // Nested sub-steps.  Gated behind `hasSubsteps` so the tab
    // body stays compact for the (common) case that a step is
    // atomic.  When Yes, the stakeholder authors an ordered list
    // of automation-shaped children (title only in this iteration);
    // on save they're written to `nestedSteps` on the saved step,
    // matching the shape that existing hardcoded features (e.g.
    // Einstein Insights on Partner Connect) already use so
    // feature.html can render them via `<sfg-automation-steps
    // steps={step.nestedSteps}>` without any new plumbing.
    // Sub-steps only make sense for Required / Advanced steps —
    // PEC is jump-out link-buttons and Turn On is already
    // automation.  The UI gates on isGeneralTab && !isPecTab.
    hasSubsteps: false,
    substeps: [],
    // ── Automation-step fields (sfg-automation-step in Turn On)
    automationState: 'not-started',
    href: '',
    external: false,
    tooltip: '',
};

/** Option catalogs for the form's <select> dropdowns.  Kept as
 *  const arrays so a shared `_buildOptions` helper can decorate
 *  them with `selected` flags per render. */
const STEP_TYPE_OPTIONS = [
    { value: 'system', label: 'System validated' },
    { value: 'manual', label: 'Manual validation' },
];

// Note: general-step `state` is intentionally locked to 'active'
// at authoring time — every new step starts life as an incomplete
// step for the user to work through.  The step components still
// support 'complete' / 'blocked' / 'error' at runtime; those
// values are set by user interaction (checking off a manual step,
// dependency gates flipping) rather than by the author.

const ACTION_TYPE_OPTIONS = [
    { value: 'button', label: 'Button' },
    { value: 'toggle', label: 'Toggle switch' },
];

const AUTOMATION_STATE_OPTIONS = [
    { value: 'not-started', label: 'Not started (default)' },
    { value: 'in-progress', label: 'In progress' },
    { value: 'complete', label: 'Complete' },
];

/** PEC-only "button variant" dropdown values.  PEC sections
 *  intentionally allow a button (no toggle switches) with a link
 *  that can be either internal (in-app navigation, no new-tab
 *  icon) or external (opens a new tab, external-link icon
 *  appended).  Values map 1:1 to the boolean `primaryActionExternal`
 *  field on sfg-step. */
const PRIMARY_ACTION_VARIANT_OPTIONS = [
    { value: 'internal', label: 'Internal link (no icon)' },
    { value: 'external', label: 'External link (new tab + icon)' },
];

export default class SetupPanel extends LightningElement {
    /** Show/hide the slide-in.  Backdrop + panel both gate on this. */
    @api
    get open() {
        return this._open;
    }
    set open(value) {
        const next = value === true || value === 'true';
        if (next === this._open) return;
        this._open = next;
        if (next) {
            // Re-hydrate the working copy from the store on every
            // (re)open so a stale edit from a previous session
            // doesn't survive.  Reset to the first tab for the
            // same "clean start" reason.
            this._hydrate();
            this._activeTab = TABS[0].id;
        }
    }

    /** The feature currently being configured.  Setup persistence is
     *  keyed by this id via data/userFeatures.saveFeatureSetup. */
    @api featureId = '';

    _open = false;
    @track _activeTab = TABS[0].id;
    @track _setup = _emptySetup();
    // Working draft for the "Add a step" form.  Every field the
    // step components support lives here; save-time serialization
    // picks the variant-appropriate subset based on the active tab.
    @track _newStep = { ...EMPTY_NEW_STEP };
    // Add-a-step form is collapsed by default — the tab body opens
    // with a single "+ Add a step" button, and the title/description
    // inputs only appear once the stakeholder taps that button.
    // Keeps the tab feeling like a compact overview list until the
    // user actively signals they want to author something new.
    @track _addFormOpen = false;
    // Id of the step currently being edited, or null when the form
    // is in "create" mode.  Non-null flips the form's copy (heading,
    // submit label) and switches its submit behavior from append
    // to in-place replace via handleAddStep.  Reset by tab switch,
    // cancel, save, and panel re-open so a stale edit target can't
    // survive across states.
    @track _editingStepId = null;
    // Latches to true the first time Save is clicked while the
    // form has required-field violations.  All the inline error
    // banners gate on this so the tab reads clean while the user
    // is still authoring (they know what they haven't filled in);
    // errors only surface *after* they've asked the system to save
    // an incomplete state.  Reset on successful save and on panel
    // re-open so a fresh session starts clean.
    @track _saveAttempted = false;

    // ─── Getters exposed to the template ──────────────────────────

    get tabs() {
        return TABS.map((t) => {
            const active = t.id === this._activeTab;
            const count = (this._setup[t.id] || []).length;
            // Suppress the count pill on PEC when the "no
            // prerequisites" flag is on — a count of 3 next to
            // a disabled editor is confusing, and the whole
            // section is going to be hidden on the feature page
            // anyway.  Also suppress on Turn On when automation
            // is opted-out — that tab's sole author decision is
            // then toggle-vs-button + description + asset links,
            // and a "0" step pill would be misleading.  When the
            // stakeholder flips automation on, the pill returns
            // so the tab strip reflects the step count like the
            // other tabs.
            const suppressCount =
                (t.id === 'pec' && this._setup.noPec === true) ||
                (t.id === 'turnOn' &&
                    this._setup.turnOnHasAutomation !== true);
            return {
                ...t,
                active,
                ariaSelected: active ? 'true' : 'false',
                class: active
                    ? 'sfg-setup__tab sfg-setup__tab_active'
                    : 'sfg-setup__tab',
                count,
                showCount: !suppressCount && count > 0,
            };
        });
    }

    get activeMeta() {
        return TAB_META[this._activeTab] || TAB_META.pec;
    }

    /** Steps in the currently-active tab, decorated with a per-row
     *  index-based dataset that the delete handler reads.  Kept as
     *  a getter (not a stored copy) so it always mirrors _setup. */
    get activeSteps() {
        const arr = this._setup[this._activeTab] || [];
        return arr.map((s, idx) => ({
            ...s,
            _index: idx,
            displayIndex: idx + 1,
        }));
    }

    get hasActiveSteps() {
        return this.activeSteps.length > 0;
    }

    /** True when the currently-active tab is Pre-Requisites.  Drives
     *  the visibility of the "no PEC" opt-out row — the checkbox
     *  only makes sense inside its own tab. */
    get isPecTab() {
        return this._activeTab === 'pec';
    }

    /** True when the stakeholder has ticked "this feature has no
     *  prerequisites."  Bound to the checkbox `checked` attribute
     *  and used to gate the editor body. */
    get noPec() {
        return this._setup.noPec === true;
    }

    /** True when the editor body inside the PEC tab should be
     *  suppressed — either the whole PEC section is opted out, in
     *  which case the step list + add form would just add noise. */
    get pecEditorHidden() {
        return this.isPecTab && this.noPec;
    }

    /** True when the Pre-Requisites tab is unresolved on Save: the
     *  author has neither ticked "no prerequisites" nor added a
     *  single step.  Either action is required — a PEC section with
     *  zero steps and no opt-out would render an empty "Complete the
     *  Prerequisites" block on the feature page.  Note this reads
     *  the stored pec array (not activeSteps) so it's valid to check
     *  regardless of which tab is currently active. */
    get hasInvalidPec() {
        const stepCount = Array.isArray(this._setup.pec)
            ? this._setup.pec.length
            : 0;
        return !this.noPec && stepCount === 0;
    }

    /** Inline error copy shown under the PEC opt-out checkbox when
     *  the tab is unresolved on Save.  Points at both escape hatches
     *  (add a step OR tick the box) so the user knows either
     *  satisfies the rule. */
    get pecError() {
        return this.hasInvalidPec
            ? 'Add at least one prerequisite step, or tick "This Section doesn\u2019t have any Pre-requisites".'
            : '';
    }

    /** Gate for the PEC inline error — same `_saveAttempted` latch
     *  as the Turn On validators so every error surfaces on Save
     *  rather than while the user is still authoring. */
    get showPecError() {
        return this._saveAttempted && this.pecError !== '';
    }

    /** Whether the add-a-step form is currently expanded.  When
     *  false the tab body shows only a collapsed "+ Add a step"
     *  toggle button; clicking it flips this to true and reveals
     *  the title / description inputs and the submit action. */
    get addFormOpen() {
        return this._addFormOpen;
    }

    /** True when the form is editing an existing step (as opposed
     *  to authoring a fresh one).  Drives copy swaps in the
     *  template — heading text and the submit-button label. */
    get isEditingStep() {
        return this._editingStepId !== null;
    }

    /** Heading text at the top of the form.  Reads as "Edit step"
     *  when editing an existing row so the mode is unambiguous;
     *  falls back to the neutral "Add a step" otherwise. */
    get addFormHeading() {
        return this.isEditingStep ? 'Edit step' : 'Add a step';
    }

    /** Submit-button label.  Edit mode uses a static "Save changes"
     *  to distinguish the action from the create-mode per-tab
     *  labels (e.g. "Add prerequisite step"). */
    get submitLabel() {
        return this.isEditingStep
            ? 'Save changes'
            : this.activeMeta.addLabel;
    }

    get canAddStep() {
        // Title is always required.
        const title = (this._newStep.title || '').trim();
        if (!title) return false;
        // Button-related inputs are required when they're visible
        // (product rule: any button input must be filled).  Toggle
        // and automation-step variants have no such requirement —
        // toggles carry no user-authored label / href, and Turn On
        // authors only optional URLs.
        if (this.showPrimaryActionFields) {
            const label = (this._newStep.primaryActionLabel || '').trim();
            if (!label) return false;
            if (this.showPrimaryActionHref) {
                const href = (this._newStep.primaryActionHref || '').trim();
                if (!href) return false;
            }
            // Same required-when-visible rule for the secondary
            // button.  If the stakeholder opted in but hasn't
            // filled the label / URL, keep Add step disabled so a
            // partial secondary can't slip through.
            if (this.showSecondaryFields) {
                const secLabel = (this._newStep.secondaryActionLabel || '').trim();
                if (!secLabel) return false;
                if (this.showSecondaryActionHref) {
                    const secHref = (this._newStep.secondaryActionHref || '').trim();
                    if (!secHref) return false;
                }
            }
        }
        return true;
    }

    /** LWC templates can't do `disabled={!canAddStep}`, so expose
     *  the inverse getter for the Add button. */
    get cannotAddStep() {
        return !this.canAddStep;
    }

    /** Public accessor for the draft — templates can't reach into
     *  the underscore-prefixed reactive field directly, so this
     *  getter exposes the entire draft in one shot.  Templates
     *  read individual fields as `{newStep.title}`, etc. */
    get newStep() {
        return this._newStep;
    }

    /** Whether the currently-active tab authors Turn-On automation
     *  steps.  Drives the form-variant swap (automation vs general
     *  step fields). */
    get isTurnOnTab() {
        return this._activeTab === 'turnOn';
    }

    // ── Turn On tab: reversibility choice ────────────────────────
    // The Turn On tab no longer authors steps.  Its sole author
    // decision is whether the feature is reversible (Yes → toggle
    // control on the feature page, No → button).  Below are the
    // radio-group getters + the change handler that persists the
    // choice into _setup.turnOnControl.

    /** True when the stored choice is 'toggle' (reversible feature).
     *  Bound to the "Yes" radio's `checked` in the template.  Defaults
     *  to true so a fresh feature starts on the reversible / toggle
     *  option — the most common Salesforce pattern. */
    get turnOnUsesToggle() {
        return (this._setup.turnOnControl || 'toggle') !== 'button';
    }

    /** True when the stored choice is 'button' (one-way commit).
     *  Bound to the "No" radio's `checked` in the template. */
    get turnOnUsesButton() {
        return this._setup.turnOnControl === 'button';
    }

    /** Persist the reversibility choice.  Radios in the template
     *  emit value='toggle' | 'button' via their `value` attribute
     *  so a single handler covers both.  Anything unrecognized is
     *  coerced back to the 'toggle' default so a bad payload can't
     *  escape this boundary and land on the feature page. */
    handleTurnOnControlChange(event) {
        const raw = event?.target?.value;
        const next = raw === 'button' ? 'button' : 'toggle';
        this._setup = { ...this._setup, turnOnControl: next };
    }

    // ── Turn On tab: description (required) ─────────────────────
    // Author-time subtitle for the Turn On section — rendered as
    // the grey description line under the section title on the
    // feature page.  Required so a user feature never presents
    // an unlabeled Turn On section.

    /** Current description value.  Empty string is the "not
     *  authored yet" state; the panel blocks Save while this
     *  remains blank via hasInvalidTurnOnDescription. */
    get turnOnDescription() {
        return this._setup.turnOnDescription || '';
    }

    handleTurnOnDescriptionInput(event) {
        const value = event?.target?.value ?? '';
        this._setup = { ...this._setup, turnOnDescription: value };
    }

    // ── Turn On tab: automation opt-in ──────────────────────────
    // Yes/No question the author answers to declare whether the
    // Turn On section carries an embedded automation-step timeline
    // (the vertical stack of provisioning steps that runs when the
    // toggle flips).  When "No" the step editor stays hidden and
    // the feature page renders a bare header + control section.

    get turnOnHasAutomation() {
        return this._setup.turnOnHasAutomation === true;
    }

    /** True when the "Yes — has automation steps" radio should
     *  render as selected.  Paired with turnOnNoAutomation below
     *  to drive the two mutually-exclusive radio bindings. */
    get turnOnUsesAutomation() {
        return this.turnOnHasAutomation;
    }

    get turnOnNoAutomation() {
        return !this.turnOnHasAutomation;
    }

    /** True when the step editor block (list + add form) should
     *  render for the currently-active tab.  General tabs (PEC /
     *  Required / Advanced) always render it; the Turn On tab
     *  renders it only after the stakeholder opts in via the
     *  automation-steps radio group above.  Everything downstream
     *  of the outer gate (isTurnOnTab / isGeneralTab branches
     *  inside the form) keeps working because the tab identity
     *  hasn't changed — only the visibility of the whole editor. */
    get showStepEditor() {
        if (this.isGeneralTab) return true;
        return this.isTurnOnTab && this.turnOnHasAutomation;
    }

    handleTurnOnHasAutomationChange(event) {
        const raw = event?.target?.value;
        const next = raw === 'yes';
        this._setup = { ...this._setup, turnOnHasAutomation: next };
        // Collapse the add-step form when the stakeholder flips
        // the opt-in off so a mid-authoring draft doesn't hover
        // invisibly behind the hidden editor.  Flipping back on
        // reopens the editor with the previously-authored steps
        // intact but with the form collapsed to the "+ Add a
        // step" toggle.
        if (!next) {
            this._addFormOpen = false;
            this._newStep = { ...EMPTY_NEW_STEP };
            this._editingStepId = null;
        }
    }

    // ── Turn On tab: asset links (1–3) ──────────────────────────
    // The Turn On section on the feature page carries a short row
    // of link chips ("Preview Default Settings", "See Considera-
    // tions", etc).  This block lets a stakeholder author those
    // per feature.  UI enforces 1–3 rows; the save handler drops
    // rows with no label so blank seed rows don't get persisted.

    /** Asset-link rows exposed to the template, decorated with a
     *  per-row `_index` (used by handleTurnOnAssetInput /
     *  handleRemoveTurnOnAsset to key back into the array) plus
     *  a `canRemove` flag so the Remove button self-disables on
     *  the last remaining row (enforcing the min-1 rule at the
     *  interaction layer). */
    get turnOnAssetsList() {
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets
            : [];
        const canRemove = rows.length > 1;
        return rows.map((row, idx) => ({
            _index: idx,
            displayIndex: idx + 1,
            label: (row && row.label) || '',
            href: (row && row.href) || '',
            canRemove,
            // Pre-negated for the template's `disabled` binding —
            // LWC template expressions don't allow inline `!`, so
            // we ship both sides of the boolean here.
            cannotRemove: !canRemove,
        }));
    }

    /** True when the author can still add another row (below the
     *  3-row cap).  Bound to the "+ Add another link" button's
     *  `disabled` in the template so the affordance goes away at
     *  the ceiling rather than firing to no effect. */
    get canAddTurnOnAsset() {
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets
            : [];
        return rows.length < 3;
    }

    /** True when the author has already hit the 3-row ceiling.
     *  Used to swap the "+ Add another link" affordance for a
     *  muted "3 of 3 added" helper — the ceiling is meaningful
     *  enough to explain, not just silently disable. */
    get maxTurnOnAssets() {
        return !this.canAddTurnOnAsset;
    }

    /** Per-field input handler.  Reads the row index off
     *  `data-index` and the field name (`label` | `href`) off
     *  `data-field` so a single handler covers both inputs on
     *  every row without a per-row-per-field closure. */
    handleTurnOnAssetInput(event) {
        const el = event.currentTarget;
        const idx = Number(el?.dataset?.index);
        const field = el?.dataset?.field;
        if (!Number.isInteger(idx)) return;
        if (field !== 'label' && field !== 'href') return;
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets.slice()
            : [];
        if (idx < 0 || idx >= rows.length) return;
        rows[idx] = { ...rows[idx], [field]: el.value };
        this._setup = { ...this._setup, turnOnAssets: rows };
    }

    /** Append a blank row to the asset-links array.  Guarded by
     *  the 3-row cap so a rapid double-click can't push past the
     *  UI limit.  The template's disabled attribute is the
     *  primary gate; this is defense-in-depth. */
    handleAddTurnOnAsset(event) {
        if (event) event.preventDefault();
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets.slice()
            : [];
        if (rows.length >= 3) return;
        rows.push({ label: '', href: '' });
        this._setup = { ...this._setup, turnOnAssets: rows };
    }

    /** True when the currently-authored asset-links state fails
     *  the "at least one complete link, no partial rows" rule.
     *  Two failure modes:
     *
     *    1. Any authored row has a label without a URL, or a URL
     *       without a label.  Partial rows are always invalid —
     *       a labeled link that goes nowhere and an unlabeled URL
     *       chip are both meaningless artifacts on the feature
     *       page.
     *    2. No row has both fields filled (this catches the
     *       "everything blank" case too, since a fully blank
     *       row also fails the "both filled" AND check).
     *
     *  Gated to the min-1 rule the user asked for: the panel
     *  guarantees at least one row is rendered (see
     *  _ensureOneAssetRow), and this validator guarantees that
     *  row is meaningful before Save is enabled. */
    get hasInvalidTurnOnAssets() {
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets
            : [];
        let hasCompleteRow = false;
        for (const r of rows) {
            const label = ((r && r.label) || '').trim();
            const href = ((r && r.href) || '').trim();
            const filled = label !== '' || href !== '';
            const complete = label !== '' && href !== '';
            if (filled && !complete) return true; // partial row
            if (complete) hasCompleteRow = true;
        }
        return !hasCompleteRow;
    }

    /** True when the Turn On description is blank / whitespace-only.
     *  Required by the panel UI so a user feature never presents
     *  an unlabeled Turn On section on the feature page. */
    get hasInvalidTurnOnDescription() {
        return this.turnOnDescription.trim() === '';
    }

    /** True when Save should be disabled anywhere in the panel.
     *  Currently gated on Turn On description + Turn On assets;
     *  keep this getter as the single choke point so future
     *  required-field rules can fold in without touching the
     *  template. */
    get cannotSave() {
        return (
            this.hasInvalidTurnOnDescription ||
            this.hasInvalidTurnOnAssets
        );
    }

    /** Human-readable reason surfaced as the Save button's title
     *  attribute when it's disabled.  Reads on hover so the user
     *  doesn't have to guess why the primary CTA is dimmed.
     *  Description is checked first so a completely fresh feature
     *  points the user at the top of the tab (where the input
     *  lives) rather than at the asset editor below. */
    get saveDisabledTitle() {
        if (!this.cannotSave) return null;
        if (this.hasInvalidTurnOnDescription) {
            return 'Add a Turn On section description to save.';
        }
        if (this.hasInvalidTurnOnAssets) {
            return 'Add at least one Turn On asset link with both a label and URL to save.';
        }
        return 'Fix the highlighted fields to save.';
    }

    /** Inline error text shown under the description input when
     *  blank.  Matches the same red-tint pattern used for the
     *  asset-links validator so the two rules read as one system. */
    get turnOnDescriptionError() {
        return this.hasInvalidTurnOnDescription
            ? 'A description is required — this shows on the Turn On section header.'
            : '';
    }

    get showTurnOnDescriptionError() {
        return this._saveAttempted && this.turnOnDescriptionError !== '';
    }

    /** Class list for the description textarea so an invalid
     *  state can add a red-border ring after the user has hit
     *  Save.  Same `_saveAttempted` gate as the inline copy so
     *  the two signals appear together. */
    get turnOnDescriptionInputClass() {
        const parts = ['sfg-setup__addform-desc'];
        if (this._saveAttempted && this.hasInvalidTurnOnDescription) {
            parts.push('sfg-setup__input_invalid');
        }
        return parts.join(' ');
    }

    /** Reason banner shown inline under the asset editor when the
     *  current state fails validation.  Splits partial-row and
     *  no-row failures so the copy points at the actual issue. */
    get turnOnAssetsError() {
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets
            : [];
        let hasCompleteRow = false;
        let hasPartial = false;
        for (const r of rows) {
            const label = ((r && r.label) || '').trim();
            const href = ((r && r.href) || '').trim();
            const filled = label !== '' || href !== '';
            const complete = label !== '' && href !== '';
            if (filled && !complete) hasPartial = true;
            if (complete) hasCompleteRow = true;
        }
        if (hasPartial) {
            return 'Every link needs both a label and a URL. Fill in the missing field or remove the row.';
        }
        if (!hasCompleteRow) {
            return 'Add at least one link with both a label and URL — this section is required.';
        }
        return '';
    }

    get showTurnOnAssetsError() {
        return this._saveAttempted && this.turnOnAssetsError !== '';
    }

    /** Remove a row by index.  Guarded so the last row can never
     *  be removed — the min-1 contract is what makes the "asset
     *  links section always renders something" promise possible
     *  on the feature page. */
    handleRemoveTurnOnAsset(event) {
        const idx = Number(event.currentTarget?.dataset?.index);
        if (!Number.isInteger(idx)) return;
        const rows = Array.isArray(this._setup.turnOnAssets)
            ? this._setup.turnOnAssets.slice()
            : [];
        if (rows.length <= 1) return;
        if (idx < 0 || idx >= rows.length) return;
        rows.splice(idx, 1);
        this._setup = { ...this._setup, turnOnAssets: rows };
    }

    /** Whether the currently-active tab authors general steps —
     *  everything except Turn On.  Kept as its own getter so the
     *  template stays declarative (`lwc:if={isGeneralTab}` reads
     *  clearer than `lwc:if={!isTurnOnTab}`, which LWC doesn't
     *  support anyway). */
    get isGeneralTab() {
        return !this.isTurnOnTab;
    }

    /** True when the action row should render Primary-Action fields
     *  (label / href / external).  False when it should render
     *  Toggle fields (initial state / on-label / off-label).  PEC
     *  is force-button (product rule: PEC actions are links, not
     *  switches) so the check short-circuits to true there. */
    get showPrimaryActionFields() {
        if (this.isPecTab) return true;
        return this.isGeneralTab && this._newStep.actionType === 'button';
    }

    get showToggleFields() {
        // PEC never renders toggle fields — see showPrimaryActionFields.
        if (this.isPecTab) return false;
        return this.isGeneralTab && this._newStep.actionType === 'toggle';
    }

    /** Whether to show the Button/Toggle action-type dropdown.
     *  PEC hides it because the choice is fixed to Button (product
     *  rule).  Required / Advanced show it. */
    get showActionTypeSelect() {
        return this.isGeneralTab && !this.isPecTab;
    }

    /** Whether to render the "Step type" (System validated / Manual)
     *  dropdown.  PEC hides it because prerequisites are strictly
     *  system-validated (product rule) — the check is done by the
     *  platform, not marked complete by the user.  Non-general tabs
     *  (Turn On) don't have a general "step type" concept at all
     *  and hide it too. */
    get showStepTypeSelect() {
        return this.isGeneralTab && !this.isPecTab;
    }

    /** Whether to render the PEC-only Internal/External variant
     *  dropdown in place of the generic "open in new tab"
     *  checkbox. */
    /** Whether the Internal / External dropdown should render for
     *  the primary button.  Applies to every general tab (PEC,
     *  Required, Advanced) — the two-variant model (Internal =
     *  in-app hand-off, External = open a URL in a new tab) is a
     *  uniform CTA idea across the whole feature page, so the same
     *  authoring widget shows up in every general tab.  Retains
     *  the historical getter name so template bindings don't
     *  churn; the logic now returns true for any general tab. */
    get showActionVariant() {
        return this.isGeneralTab;
    }

    /** Whether the Button URL input should be rendered.  URLs only
     *  matter for External buttons (they open a new tab); Internal
     *  buttons hand off to in-app routing which doesn't need a URL
     *  at author time.  For Required / Advanced (non-PEC), the
     *  URL is always shown because the boolean-checkbox pattern
     *  can be flipped independently. */
    get showPrimaryActionHref() {
        // Same rule for every general tab now that all tabs use
        // the Internal / External dropdown: Internal never needs
        // a URL (in-app hand-off), External always does.
        return this._newStep.primaryActionExternal === true;
    }

    /** Whether the Learn-more link inputs (label / URL / external)
     *  should render.  Driven by the "Add a learn-more link"
     *  opt-in checkbox at the top of the group — collapsed by
     *  default so the tab body stays compact. */
    get showLearnMoreFields() {
        return this._newStep.hasLearnMoreLink === true;
    }

    // ── Secondary-button visibility / variant / href gates ──────
    //
    // Mirrors the primary-button family (showPrimaryActionFields /
    // showActionVariant / showPrimaryActionHref) but for the
    // opt-in secondary CTA.  Secondary only exists inside a
    // primary-button action row (never inside a toggle row and
    // never on automation steps), and it inherits the same
    // Internal / External variant story as primary in PEC.

    /** Whether the "+ Add another button" CTA should render.  Only
     *  meaningful when the step already has a primary button and
     *  no secondary yet — otherwise it'd conflict with the
     *  secondary fields (already added) or the Toggle variant
     *  (no button context). */
    get showAddSecondaryCta() {
        return this.showPrimaryActionFields && !this._newStep.hasSecondaryAction;
    }

    /** Whether the secondary button's field group should render. */
    get showSecondaryFields() {
        return this.showPrimaryActionFields && this._newStep.hasSecondaryAction;
    }

    /** Variant dropdown gate for the secondary button — mirrors
     *  showActionVariant but hidden until the secondary opt-in is
     *  on. */
    get showSecondaryVariant() {
        return this.showSecondaryFields;
    }

    /** Same rule as primary: Internal secondary buttons hide the
     *  URL input, External always shows it. */
    get showSecondaryActionHref() {
        return this._newStep.secondaryActionExternal === true;
    }

    /** Options for the secondary Internal/External dropdown.
     *  Shares the PRIMARY_ACTION_VARIANT_OPTIONS catalog since the
     *  Internal / External distinction is identical for both. */
    get secondaryActionVariantOptions() {
        const current = this._newStep.secondaryActionExternal === true
            ? 'external'
            : 'internal';
        return this._buildOptions(PRIMARY_ACTION_VARIANT_OPTIONS, current);
    }

    // ── Option catalogs (decorated with `selected` per render) ────

    get stepTypeOptions() {
        return this._buildOptions(STEP_TYPE_OPTIONS, this._newStep.type);
    }

    get actionTypeOptions() {
        return this._buildOptions(
            ACTION_TYPE_OPTIONS,
            this._newStep.actionType,
        );
    }

    get automationStateOptions() {
        return this._buildOptions(
            AUTOMATION_STATE_OPTIONS,
            this._newStep.automationState,
        );
    }

    /** Options for the primary button's Internal / External
     *  variant dropdown.  Value is derived from the draft's
     *  boolean `primaryActionExternal` field so it round-trips
     *  cleanly through save without adding a new storage key. */
    get actionVariantOptions() {
        const current = this._newStep.primaryActionExternal === true
            ? 'external'
            : 'internal';
        return this._buildOptions(PRIMARY_ACTION_VARIANT_OPTIONS, current);
    }

    _buildOptions(catalog, current) {
        return catalog.map((opt) => ({
            ...opt,
            selected: opt.value === current,
        }));
    }

    get panelClass() {
        const base = 'sfg-setup__panel';
        return this._open ? `${base} sfg-setup__panel_open` : base;
    }

    get backdropClass() {
        const base = 'sfg-setup__backdrop';
        return this._open
            ? `${base} sfg-setup__backdrop_visible`
            : base;
    }

    // ─── Lifecycle ────────────────────────────────────────────────

    connectedCallback() {
        this._onKeydown = (event) => {
            if (event.key === 'Escape' && this._open) {
                this._emitClose();
            }
        };
        window.addEventListener('keydown', this._onKeydown);
    }

    disconnectedCallback() {
        window.removeEventListener('keydown', this._onKeydown);
    }

    // ─── Handlers ─────────────────────────────────────────────────

    handleTabClick(event) {
        const id = event.currentTarget.dataset.tabId;
        if (!id) return;
        this._activeTab = id;
        // Wipe the add-step draft on tab switch so a partially-
        // typed step in one tab can't accidentally submit against
        // another, and collapse the add form so the destination
        // tab opens in its default compact state.  Reset any
        // in-flight edit target for the same reason.
        this._newStep = { ...EMPTY_NEW_STEP };
        this._addFormOpen = false;
        this._editingStepId = null;
    }

    /** Open the add-a-step form.  The button that fires this is
     *  what the tab body renders in its collapsed default state. */
    handleOpenAddForm(event) {
        if (event) event.preventDefault();
        this._addFormOpen = true;
        // Focus the title input on the next tick so the user can
        // start typing immediately.  Same rationale as
        // _focusNewTitleInput after a successful add.
        this._focusNewTitleInput();
    }

    /** Close the add-a-step form without submitting.  Also wipes
     *  any draft the user had started typing so re-opening later
     *  gives a clean slate, and clears any in-flight edit target
     *  (Cancel on an edit reverts to the original step). */
    handleCloseAddForm(event) {
        if (event) event.preventDefault();
        this._addFormOpen = false;
        this._newStep = { ...EMPTY_NEW_STEP };
        this._editingStepId = null;
    }

    /** Row-level Edit click.  Hydrates the form draft from the
     *  step at the given index and opens the form in edit mode.
     *  The step's id is stashed so save can replace it in place. */
    handleEditStep(event) {
        const idx = Number(event.currentTarget.dataset.stepIndex);
        if (!Number.isInteger(idx)) return;
        const key = this._activeTab;
        const current = Array.isArray(this._setup[key]) ? this._setup[key] : [];
        if (idx < 0 || idx >= current.length) return;
        const step = current[idx];
        this._newStep = this._hydrateDraftFromStep(step);
        this._editingStepId = step.id || null;
        this._addFormOpen = true;
        this._focusNewTitleInput();
    }

    handleNoPecChange(event) {
        const next = event.target.checked === true;
        // Immutable clone so @track re-runs the getters.  We
        // deliberately do NOT wipe any authored PEC steps here —
        // if the stakeholder unchecks the box later the previously
        // authored list should reappear (safer default than losing
        // work to a mis-click).  The steps are simply not read on
        // the feature page while noPec is true.
        this._setup = { ...this._setup, noPec: next };
    }

    /**
     * Generic input handler for the add-a-step form.  Reads the
     * target field name from `data-field` and writes the target's
     * value into the draft.  Used by every text input, textarea,
     * and <select> in the form — one handler instead of one-per-
     * field keeps the JS scaled with the field list.
     */
    handleNewStepInput(event) {
        const field = event.target?.dataset?.field;
        if (!field) return;
        this._newStep = {
            ...this._newStep,
            [field]: event.target.value ?? '',
        };
    }

    /** Companion handler for checkboxes.  Reads `.checked` rather
     *  than `.value` — that's the only reason it exists separately
     *  from handleNewStepInput. */
    handleNewStepCheckbox(event) {
        const field = event.target?.dataset?.field;
        if (!field) return;
        this._newStep = {
            ...this._newStep,
            [field]: event.target.checked === true,
        };
    }

    /** Primary button variant dropdown handler.  Translates the
     *  dropdown value ('internal' | 'external') into the boolean
     *  `primaryActionExternal` field so downstream serialization
     *  is identical to the legacy checkbox path. */
    handleActionVariantChange(event) {
        const value = event.target?.value;
        this._newStep = {
            ...this._newStep,
            primaryActionExternal: value === 'external',
        };
    }

    /** Reveal the secondary-button field group.  No default values
     *  seeded — the fields start empty so the required-field
     *  validation forces the stakeholder to fill them in before
     *  the Add-step button re-enables. */
    handleAddSecondaryAction(event) {
        if (event) event.preventDefault();
        this._newStep = { ...this._newStep, hasSecondaryAction: true };
    }

    /** Remove the secondary button.  Clears the secondary fields
     *  so a future re-add doesn't inherit stale draft values.
     *  Mirrors the wipe-on-flag-off pattern used for
     *  hasLearnMoreLink and the Setup panel's noPec flag. */
    handleRemoveSecondaryAction(event) {
        if (event) event.preventDefault();
        this._newStep = {
            ...this._newStep,
            hasSecondaryAction: false,
            secondaryActionLabel: '',
            secondaryActionHref: '',
            secondaryActionExternal: false,
        };
    }

    /** Same shape as handleActionVariantChange but for the
     *  secondary button. */
    handleSecondaryActionVariantChange(event) {
        const value = event.target?.value;
        this._newStep = {
            ...this._newStep,
            secondaryActionExternal: value === 'external',
        };
    }

    // ── Sub-steps sub-editor (Required / Advanced only) ──────────
    // Opt-in group that lets the stakeholder author a nested
    // list of children under this step.  Renders on the feature
    // page as `<sfg-automation-steps steps={step.nestedSteps}>`
    // (existing cascade slot used by hardcoded features like
    // Einstein Insights) so no new rendering plumbing is needed.

    /** True in the tabs where nested sub-steps are conceptually
     *  meaningful.  PEC steps are jump-out link-buttons that
     *  navigate away from the page — nothing to nest under.  Turn
     *  On authors automation steps directly at the top level, so
     *  the "children of children" concept doesn't apply there
     *  either.  That leaves Required + Advanced. */
    get showSubstepsGroup() {
        return this.isGeneralTab && !this.isPecTab;
    }

    get hasSubstepsYes() {
        return this._newStep.hasSubsteps === true;
    }

    get hasSubstepsNo() {
        return !this._newStep.hasSubsteps;
    }

    /** Decorated list of substep rows for the template.  Each row
     *  carries a `_index` (write-back key for input / remove
     *  handlers) + a 1-based `displayIndex` (visible ordinal). */
    get substepsList() {
        const raw = Array.isArray(this._newStep.substeps)
            ? this._newStep.substeps
            : [];
        return raw.map((s, i) => ({
            _index: i,
            displayIndex: i + 1,
            title: s?.title || '',
        }));
    }

    /** Flip between the atomic-step and has-substeps modes.
     *  Seeds one empty row on flip-to-Yes so the stakeholder
     *  immediately has a place to type; wipes the array on
     *  flip-to-No so a saved step doesn't carry orphan
     *  substeps that the UI is no longer showing. */
    handleHasSubstepsChange(event) {
        const value = event.target?.value;
        const yes = value === 'yes';
        const current = Array.isArray(this._newStep.substeps)
            ? this._newStep.substeps
            : [];
        const substeps = yes
            ? current.length > 0
                ? current
                : [{ title: '' }]
            : [];
        this._newStep = {
            ...this._newStep,
            hasSubsteps: yes,
            substeps,
        };
    }

    /** In-place edit of a substep row's title.  Uses index-based
     *  addressing so the substeps array can stay a simple ordered
     *  list without per-row id generation.  Kept as a full-array
     *  rewrite so LWC's @track picks up the change reliably. */
    handleSubstepInput(event) {
        const target = event.currentTarget;
        const idx = Number(target?.dataset?.index);
        if (!Number.isInteger(idx)) return;
        const value = target.value ?? '';
        const current = Array.isArray(this._newStep.substeps)
            ? this._newStep.substeps
            : [];
        const next = current.slice();
        if (idx < 0 || idx >= next.length) return;
        next[idx] = { ...next[idx], title: value };
        this._newStep = { ...this._newStep, substeps: next };
    }

    /** Append a new empty substep row. */
    handleAddSubstep(event) {
        if (event) event.preventDefault();
        const current = Array.isArray(this._newStep.substeps)
            ? this._newStep.substeps
            : [];
        this._newStep = {
            ...this._newStep,
            substeps: [...current, { title: '' }],
        };
    }

    /** Remove the row at the given data-index.  If the removal
     *  empties the list, keep one blank row so the editor is
     *  never empty (mirrors the min-1 rule on Turn On assets). */
    handleRemoveSubstep(event) {
        if (event) event.preventDefault();
        const idx = Number(event.currentTarget?.dataset?.index);
        if (!Number.isInteger(idx)) return;
        const current = Array.isArray(this._newStep.substeps)
            ? this._newStep.substeps
            : [];
        if (idx < 0 || idx >= current.length) return;
        const next = current.slice();
        next.splice(idx, 1);
        this._newStep = {
            ...this._newStep,
            substeps: next.length > 0 ? next : [{ title: '' }],
        };
    }

    handleAddStep(event) {
        if (event) event.preventDefault();
        // Full-form validation gate.  The submit button already
        // renders disabled={cannotAddStep}, but a form-submit fired
        // via Enter (or any programmatic dispatch) bypasses the
        // disabled attribute — so re-run the same check here or an
        // incomplete draft could round-trip to storage.  Product
        // rule: every step must have a title AND, when action-type
        // is button, a filled label + href-when-required.  See
        // canAddStep for the full ruleset.
        if (!this.canAddStep) return;
        const draft = this._newStep;
        const title = (draft.title || '').trim();
        let step = this.isTurnOnTab
            ? this._buildAutomationStep(draft, title)
            : this._buildGeneralStep(draft, title);
        const key = this._activeTab;
        const current = Array.isArray(this._setup[key]) ? this._setup[key] : [];
        let next;
        if (this._editingStepId) {
            // Edit mode — replace the target row in place so its
            // position + id are preserved.  Fall back to append if
            // the target has somehow gone missing (defensive; a
            // stale delete-then-save shouldn't be reachable via the
            // UI but the branch keeps us out of a lose-your-edit
            // failure mode).
            const editingIdx = current.findIndex(
                (s) => s.id === this._editingStepId,
            );
            if (editingIdx >= 0) {
                step = { ...step, id: this._editingStepId };
                next = current.slice();
                next[editingIdx] = step;
            } else {
                next = [...current, step];
            }
        } else {
            next = [...current, step];
        }
        // Replace the whole map so @track picks up the array
        // mutation reliably — LWC's track only observes reference
        // changes at the top level of the tracked object.
        this._setup = { ...this._setup, [key]: next };
        this._newStep = { ...EMPTY_NEW_STEP };
        this._editingStepId = null;
        // Collapse the form after a successful add / edit.  The tab
        // body returns to the compact "+ Add a step" button; if the
        // stakeholder wants to add or edit another they tap it
        // again.  This makes each action a discrete, deliberate
        // event rather than an ambiguous "did anything happen?"
        // moment.
        this._addFormOpen = false;
    }

    /**
     * Serialize the draft into a full-shape sfg-step record for
     * PEC / Required / Advanced sections.  Only fields with real
     * user input are written — empty strings / falsey defaults are
     * dropped so the step component's own defaults (e.g. Manage
     * button label, Learn More in Help label) still apply for
     * fields the stakeholder didn't touch.
     *
     * Action-row fields are gated by actionType so a Toggle step
     * doesn't leak stray primaryActionLabel / href into storage
     * (and vice-versa).
     */
    _buildGeneralStep(draft, title) {
        // PEC is force-button (product rule).  Everywhere else
        // honors the draft's action-type choice.  Doing the coerce
        // here means any future entry-point that fills the draft
        // (e.g. templates, imports) can't accidentally slip a
        // toggle into a PEC section.
        const actionType = this.isPecTab
            ? 'button'
            : draft.actionType || 'button';
        // PEC is force-system (product rule).  Prerequisites are
        // strictly system-validated — the platform detects the
        // check, users don't self-mark them complete.  Coerce
        // here so an edited-from-legacy draft or a template import
        // can't slip a 'manual' PEC step past the storage
        // boundary; a legacy record with type: 'manual' will
        // round-trip out as system on next save.
        const type = this.isPecTab
            ? 'system'
            : draft.type || 'system';
        const step = {
            id: generateSetupStepId(),
            title,
            type,
            state: draft.state || 'active',
            actionType,
        };
        const description = (draft.description || '').trim();
        if (description) step.description = description;
        // Action row
        if (step.actionType === 'button') {
            const label = (draft.primaryActionLabel || '').trim();
            const href = (draft.primaryActionHref || '').trim();
            const external = draft.primaryActionExternal === true;
            // Product rule: every step must render an action.  The
            // canAddStep gate already blocks Save on an empty label,
            // and handleAddStep re-checks it, so `label` should be
            // non-empty here in practice.  Fall back to a sensible
            // default anyway — this is the last write on the way to
            // storage, and a legacy record or an unforeseen entry
            // path shouldn't be allowed to produce an action-less
            // step (which would render as a bare title + description
            // with no CTA on the feature page).
            step.primaryActionLabel = label || 'Get Started';
            // Internal buttons deliberately drop the href — the URL
            // input is hidden in the panel for that variant, so any
            // value in the draft is stale from a previous flip to
            // External.  External always persists the href.  Rule
            // now applies to every general tab (PEC / Required /
            // Advanced) since all three surface the same Internal /
            // External dropdown.
            if (href && external) step.primaryActionHref = href;
            // primaryActionExternal is a plain boolean driven by
            // the Internal / External dropdown in every general
            // tab; a `false` (Internal) value doesn't need to be
            // stored explicitly since undefined round-trips as
            // Internal on hydrate.
            if (external) step.primaryActionExternal = true;
            // Secondary button — same shape as primary, gated by
            // the opt-in flag.  Uses the sfg-step component's
            // secondaryAction* API so it renders as a second CTA
            // alongside the primary.
            if (draft.hasSecondaryAction) {
                const secLabel = (draft.secondaryActionLabel || '').trim();
                const secHref = (draft.secondaryActionHref || '').trim();
                const secExternal = draft.secondaryActionExternal === true;
                if (secLabel) step.secondaryActionLabel = secLabel;
                // Same Internal/External href-drop rule as primary
                // — Internal never persists a href.
                if (secHref && secExternal) step.secondaryActionHref = secHref;
                if (secExternal) step.secondaryActionExternal = true;
            }
        } else if (step.actionType === 'toggle') {
            if (draft.toggleOn) step.toggleOn = true;
            const on = (draft.toggleLabelOn || '').trim();
            const off = (draft.toggleLabelOff || '').trim();
            if (on) step.toggleLabelOn = on;
            if (off) step.toggleLabelOff = off;
        }
        // Learn-more link — gated by the opt-in checkbox so an
        // unchecked opt-in cleanly drops any stale draft values
        // from a previous check/uncheck cycle.
        if (draft.hasLearnMoreLink) {
            const lmLabel = (draft.learnMoreLabel || '').trim();
            const lmHref = (draft.learnMoreHref || '').trim();
            if (lmLabel) step.learnMoreLabel = lmLabel;
            if (lmHref) step.learnMoreHref = lmHref;
            if (draft.learnMoreExternal) step.learnMoreExternal = true;
        }
        // Insight banner
        const insight = (draft.insightMessage || '').trim();
        const insightLabel = (draft.insightLinkLabel || '').trim();
        const insightHref = (draft.insightLinkHref || '').trim();
        if (insight) step.insightMessage = insight;
        if (insightLabel) step.insightLinkLabel = insightLabel;
        if (insightHref) step.insightLinkHref = insightHref;
        // Nested sub-steps — persisted as `nestedSteps` on the
        // parent so feature.html renders them via its existing
        // `<sfg-automation-steps steps={step.nestedSteps}>` slot
        // (same shape used by hardcoded features like Einstein
        // Insights).  Empty titles are filtered out so a blank row
        // left in the editor doesn't produce a ghost sub-step on
        // the page.  Every persisted sub-step starts in the
        // `not-started` state — richer per-substep authoring
        // (state / href / tooltip) can layer on later without
        // changing the on-page rendering contract.
        if (draft.hasSubsteps && Array.isArray(draft.substeps)) {
            const nested = draft.substeps
                .map((s) => (s?.title || '').trim())
                .filter((t) => t.length > 0)
                .map((t) => ({ title: t, state: 'not-started' }));
            if (nested.length > 0) step.nestedSteps = nested;
        }
        return step;
    }

    /**
     * Serialize the draft into a full-shape sfg-automation-step
     * record for the Turn On section.  Same trim-and-drop strategy
     * as _buildGeneralStep so unused fields don't clutter storage.
     */
    _buildAutomationStep(draft, title) {
        const step = {
            id: generateSetupStepId(),
            title,
            state: draft.automationState || 'not-started',
        };
        const description = (draft.description || '').trim();
        const href = (draft.href || '').trim();
        const tooltip = (draft.tooltip || '').trim();
        if (description) step.description = description;
        if (href) step.href = href;
        if (draft.external) step.external = true;
        if (tooltip) step.tooltip = tooltip;
        return step;
    }

    handleDeleteStep(event) {
        const idx = Number(event.currentTarget.dataset.stepIndex);
        if (!Number.isInteger(idx)) return;
        const key = this._activeTab;
        const current = Array.isArray(this._setup[key]) ? this._setup[key] : [];
        if (idx < 0 || idx >= current.length) return;
        const doomed = current[idx];
        const next = current.slice(0, idx).concat(current.slice(idx + 1));
        this._setup = { ...this._setup, [key]: next };
        // If the deleted row was also the current edit target,
        // clear the edit state and collapse the form so the
        // stakeholder isn't left "editing" a step that no longer
        // exists.  Prevents a save-after-delete from resurrecting
        // the deleted step via the fallback-append branch in
        // handleAddStep.
        if (doomed && doomed.id === this._editingStepId) {
            this._editingStepId = null;
            this._newStep = { ...EMPTY_NEW_STEP };
            this._addFormOpen = false;
        }
    }

    handleCloseClick(event) {
        if (event) event.preventDefault();
        this._emitClose();
    }

    handleBackdropClick() {
        this._emitClose();
    }

    handlePanelClick(event) {
        event.stopPropagation();
    }

    /**
     * Save-Changes intent.  Persist the working copy into the user
     * features store, notify the host, then close.  The host
     * page's userFeatures subscription re-runs and re-paints the
     * feature sections with the new steps.
     */
    handleSaveClick(event) {
        if (event) event.preventDefault();
        // Save is always clickable so the user can trigger
        // validation on demand (matches the standard form pattern
        // — errors surface after submit, not while the user is
        // still typing).
        //
        // Validation is *scoped to the tab the user is currently on*.
        // Turn On is the only tab with required fields today (a
        // section description + at least one asset link).  Enforcing
        // those from another tab would trap incremental PEC /
        // Required / Advanced edits behind Turn On fields the author
        // may not have reached yet — clicking Save on the
        // Pre-Requisites tab would bounce the user to Turn On with
        // red errors instead of saving their prerequisite work.  So
        // we only block the save when the user is on the Turn On tab
        // itself; there its errors surface inline via
        // `showTurnOnDescriptionError` / `showTurnOnAssetsError`
        // (both gated on `_saveAttempted`).  Everywhere else the
        // panel persists whatever's authored so far — and
        // saveFeatureSetup sanitizes the Turn On blob (drops partial
        // asset rows, trims the description) so an unfinished Turn On
        // section can't leak bad data onto the feature page.
        // Pre-Requisites tab: the author must resolve the section
        // one way or the other — add at least one step or tick the
        // "no prerequisites" opt-out.  Saving with neither would
        // leave an empty PEC block on the feature page, so block and
        // surface the inline error (showPecError) under the checkbox.
        if (this.isPecTab && this.hasInvalidPec) {
            this._saveAttempted = true;
            return;
        }
        if (this.isTurnOnTab && this.cannotSave) {
            this._saveAttempted = true;
            return;
        }
        // Valid state — clear the attempt latch so a re-open of
        // the panel starts fresh, then persist.
        this._saveAttempted = false;
        if (this.featureId) {
            saveFeatureSetup(this.featureId, this._setup);
        }
        this.dispatchEvent(
            new CustomEvent('save', {
                bubbles: true,
                composed: true,
                detail: {
                    featureId: this.featureId,
                    setup: this._setup,
                },
            }),
        );
        this._emitClose();
    }

    // ─── Internal ─────────────────────────────────────────────────

    _hydrate() {
        const loaded = this.featureId
            ? getFeatureSetup(this.featureId)
            : _emptySetup();
        // Storage may hold zero rows (author cleared everything and
        // saved) but the editor UI is authored against the "at
        // least 1 row" contract, so re-seed a blank row when the
        // stored array is empty.  Keeps the Turn On tab honest
        // about the min-1 rule regardless of persisted state.
        loaded.turnOnAssets = _ensureOneAssetRow(loaded.turnOnAssets);
        this._setup = loaded;
        this._newStep = { ...EMPTY_NEW_STEP };
        this._addFormOpen = false;
        this._editingStepId = null;
        this._saveAttempted = false;
    }

    /**
     * Populate the add-form draft from a saved step record so the
     * stakeholder can edit it.  Inverse of _buildGeneralStep /
     * _buildAutomationStep — every optional field the serializer
     * drops-when-empty is reconstructed here with a safe default
     * from EMPTY_NEW_STEP, and the opt-in boolean gates
     * (hasSecondaryAction, hasLearnMoreLink) are inferred from the
     * presence of their respective payload fields so re-opening
     * the form shows the same shape the user saved.
     *
     * Variant is inferred from the active tab so a saved automation
     * step opens with automation-form fields populated and a
     * general step opens with general-form fields populated.
     */
    _hydrateDraftFromStep(step) {
        const draft = { ...EMPTY_NEW_STEP };
        if (!step) return draft;
        if (step.title) draft.title = step.title;
        if (step.description) draft.description = step.description;
        if (this.isTurnOnTab) {
            if (step.state) draft.automationState = step.state;
            if (step.href) draft.href = step.href;
            if (step.external) draft.external = true;
            if (step.tooltip) draft.tooltip = step.tooltip;
            return draft;
        }
        // General-step branch (PEC / Required / Advanced)
        if (step.type) draft.type = step.type;
        if (step.state) draft.state = step.state;
        if (step.actionType) draft.actionType = step.actionType;
        // Primary button
        if (step.primaryActionLabel) draft.primaryActionLabel = step.primaryActionLabel;
        if (step.primaryActionHref) draft.primaryActionHref = step.primaryActionHref;
        if (step.primaryActionExternal) draft.primaryActionExternal = true;
        // Toggle
        if (step.toggleOn) draft.toggleOn = true;
        if (step.toggleLabelOn) draft.toggleLabelOn = step.toggleLabelOn;
        if (step.toggleLabelOff) draft.toggleLabelOff = step.toggleLabelOff;
        // Secondary button — opt-in inferred from presence of the label
        if (step.secondaryActionLabel) {
            draft.hasSecondaryAction = true;
            draft.secondaryActionLabel = step.secondaryActionLabel;
            if (step.secondaryActionHref) {
                draft.secondaryActionHref = step.secondaryActionHref;
            }
            if (step.secondaryActionExternal) {
                draft.secondaryActionExternal = true;
            }
        }
        // Asset (Learn-more) link — opt-in inferred from presence
        // of either the label or the href.
        if (step.learnMoreLabel || step.learnMoreHref) {
            draft.hasLearnMoreLink = true;
            if (step.learnMoreLabel) draft.learnMoreLabel = step.learnMoreLabel;
            if (step.learnMoreHref) draft.learnMoreHref = step.learnMoreHref;
            if (step.learnMoreExternal) draft.learnMoreExternal = true;
        }
        // Insight banner (all three fields optional)
        if (step.insightMessage) draft.insightMessage = step.insightMessage;
        if (step.insightLinkLabel) draft.insightLinkLabel = step.insightLinkLabel;
        if (step.insightLinkHref) draft.insightLinkHref = step.insightLinkHref;
        // Nested sub-steps — opt-in inferred from a non-empty
        // nestedSteps array on the persisted step.  Only the title
        // is round-tripped through the current editor; state /
        // href / tooltip stay at their defaults so a re-save
        // doesn't accidentally overwrite them if the storage
        // shape later grows richer per-substep fields.
        if (Array.isArray(step.nestedSteps) && step.nestedSteps.length > 0) {
            draft.hasSubsteps = true;
            draft.substeps = step.nestedSteps.map((s) => ({
                title: s?.title || '',
            }));
        }
        return draft;
    }

    _emitClose() {
        this.dispatchEvent(
            new CustomEvent('close', { bubbles: true, composed: true }),
        );
    }

    _focusNewTitleInput() {
        // Queue after LWC has re-rendered the emptied input.
        // Promise.resolve() is enough — we don't need requestAnimation-
        // Frame because the template didn't add/remove nodes,
        // just cleared the value.
        Promise.resolve().then(() => {
            const input = this.template.querySelector(
                '.sfg-setup__addform-title',
            );
            if (input) input.focus();
        });
    }
}
