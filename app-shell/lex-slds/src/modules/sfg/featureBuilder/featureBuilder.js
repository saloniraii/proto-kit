import { LightningElement, api, track } from 'lwc';
import { getCloudOptions } from 'data/clouds';
import {
    saveUserFeature,
    deleteUserFeature,
    getUserFeature,
} from 'data/userFeatures';

/**
 * sfg-feature-builder — the "Create feature" slide-in panel.
 *
 * Phase 1 scope (per the product decision on rev
 * rev/salesforce-go/Kiran/create-feature): capture just the fields
 * needed to render a card on the Salesforce Go landing.  The feature
 * page itself uses generic placeholder content for now; a Phase 2
 * pass will extend this form with header image / PEC steps / Turn On
 * steps.
 *
 * ## Usage from a parent
 *
 * ```html
 * <sfg-feature-builder
 *     open={builderOpen}
 *     editing-id={builderEditingId}
 *     onclose={handleBuilderClose}
 *     onsaved={handleBuilderSaved}
 *     ondeleted={handleBuilderDeleted}>
 * </sfg-feature-builder>
 * ```
 *
 * ## Modes
 *
 *   Create mode : `editing-id` is empty → all fields blank, no
 *                 Delete button, save creates a new record.
 *   Edit mode   : `editing-id` is a `user-...` id → fields
 *                 pre-populate from data/userFeatures, Delete button
 *                 renders, save updates the same record in-place.
 *
 * ## Events
 *
 *   close    { }                         — user hit Cancel / backdrop / Escape
 *   saved    { feature }                 — record was upserted; detail carries the fresh record
 *   deleted  { featureId }               — record was removed
 *
 * The parent is responsible for closing the panel after `saved` /
 * `deleted` if that's the desired UX (it usually is — one action,
 * panel closes, user sees the resulting card).
 *
 * ## Reactivity
 *
 * `editing-id` is watched via a get/set pair so opening the panel
 * with a new id after already being open (e.g. clicking Edit on a
 * different card without closing first) re-hydrates the form.
 * Internal form state lives on `@track _form` so the LWC re-renders
 * on every keystroke without ceremonial `_stateRevision` bumps.
 */

/** Default card state for newly-created user features.  MVP form
 *  doesn't expose a state picker — every new card starts as
 *  "Not Started", and the state advances organically as the user
 *  walks through the feature-page setup lifecycle (Turn On, PEC,
 *  Required steps).  A future Phase 2 form can re-expose a state
 *  dropdown if stakeholders want to preview other card variants. */
const DEFAULT_STATE = 'not-started';

/** Card-type options.  Phase 1 only ships the "feature" implementation
 *  end-to-end; the other three are surfaced as disabled options so
 *  stakeholders can see the framework's full card taxonomy and know
 *  what's still coming.  When a card type gets built out, flip its
 *  `disabled` flag off here and add its branch to the save handler /
 *  feature-page route resolver. */
const TYPE_OPTIONS = [
    { label: 'Feature', value: 'feature', disabled: false },
    {
        label: 'Agentforce-Feature (coming soon)',
        value: 'agentforce-feature',
        disabled: true,
    },
    {
        label: 'Initial Setup (coming soon)',
        value: 'initial-setup',
        disabled: true,
    },
    {
        label: 'Feature-Set (coming soon)',
        value: 'feature-set',
        disabled: true,
    },
];

const EMPTY_FORM = Object.freeze({
    cardType: 'feature',
    cloud: '',
    title: '',
    description: '',
});

export default class FeatureBuilder extends LightningElement {
    /** Show/hide the slide-in.  Backdrop + panel both gate on this. */
    @api
    get open() {
        return this._open;
    }
    set open(value) {
        const next = value === true || value === 'true';
        if (next === this._open) return;
        this._open = next;
        // Re-hydrate every time the panel opens so a stale form from
        // a previous close doesn't linger.  Read the editing-id at
        // this exact moment; if the parent updates both `open` and
        // `editing-id` on the same tick, LWC serialises the setter
        // calls and whichever fires last wins.  The `editing-id`
        // setter also calls _hydrate, so double-hydration is fine
        // (it's idempotent).
        if (next) {
            this._hydrate();
        }
    }

    /**  Feature id being edited.  Empty / undefined means "create". */
    @api
    get editingId() {
        return this._editingId;
    }
    set editingId(value) {
        const next = value || '';
        if (next === this._editingId) return;
        this._editingId = next;
        if (this._open) {
            this._hydrate();
        }
    }

    /**
     * Cloud id to pre-select in create mode.  The parent passes the
     * currently-selected homepage cloud tab so a new feature defaults
     * to the cloud the user is looking at.  Read lazily at hydrate
     * time; if it isn't a real cloud option (e.g. the synthetic
     * "agentforce" tab) the create-mode hydrate falls back to the
     * first authored cloud.  Never overrides an edited record's own
     * cloud.
     */
    @api defaultCloud = '';

    _open = false;
    _editingId = '';
    @track _form = { ...EMPTY_FORM };

    _cloudOptions = getCloudOptions();

    _typeOptions = TYPE_OPTIONS;

    // ─── Getters exposed to the template ──────────────────────────

    /**
     * Cloud dropdown options with a `selected` flag stamped on the
     * one matching the current form value.  LWC's `<select value=..>`
     * binding does not always reflect through to the native select
     * when the value is set on initial render, so we mark the
     * correct <option> with `selected` explicitly — same pattern as
     * typeOptions below.
     */
    get cloudOptions() {
        const current = this._form.cloud || '';
        return this._cloudOptions.map((opt) => ({
            ...opt,
            selected: opt.value === current,
        }));
    }

    /**
     * Type-dropdown options with a `selected` flag stamped on the
     * one matching the current form value.  Same reason as
     * cloudOptions above for using `selected` rather than
     * `<select value=..>`.
     */
    get typeOptions() {
        const current = this._form.cardType || 'feature';
        return this._typeOptions.map((opt) => ({
            ...opt,
            selected: opt.value === current,
        }));
    }

    get form() {
        return this._form;
    }

    get isEditMode() {
        return !!this._editingId;
    }

    get panelTitle() {
        return this.isEditMode ? 'Edit' : 'Create New';
    }

    get saveLabel() {
        return this.isEditMode ? 'Save changes' : 'Create';
    }

    /** Enable Save only when the required fields are populated.
     *  Title + cloud + description are all required so the resulting
     *  card is renderable end-to-end (title text, cloud icon +
     *  label, cloud-derived section divider, body copy).  State +
     *  section no longer live in the form — state defaults to
     *  "not-started" at save time and section is derived from cloud
     *  downstream in data/features.getFeaturesBySection. */
    get canSave() {
        const f = this._form;
        return !!(
            (f.title || '').trim() &&
            (f.cloud || '').trim() &&
            (f.description || '').trim()
        );
    }

    get saveButtonDisabled() {
        return !this.canSave;
    }

    get panelClass() {
        const base = 'sfg-fbuilder__panel';
        return this._open ? `${base} sfg-fbuilder__panel_open` : base;
    }

    get backdropClass() {
        const base = 'sfg-fbuilder__backdrop';
        return this._open
            ? `${base} sfg-fbuilder__backdrop_visible`
            : base;
    }

    // ─── Lifecycle ────────────────────────────────────────────────

    connectedCallback() {
        // Keydown listener for Escape-to-close is added to `window`
        // so it catches even when the panel doesn't have focus (the
        // form's inputs steal focus by default).  Stored on `this`
        // so disconnectedCallback can remove the exact reference.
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

    // ─── Internal ─────────────────────────────────────────────────

    _hydrate() {
        if (!this._editingId) {
            // Create mode — reset to a fresh form.  Seed the Cloud
            // field with the homepage's selected cloud tab
            // (`defaultCloud`) so the new feature lands under the
            // cloud the user is currently viewing.  The user can
            // still change it.  Fall back to the first authored
            // option when defaultCloud isn't a real cloud (e.g. the
            // synthetic "agentforce" tab) so the dropdown never
            // renders empty and section-derivation downstream always
            // has something concrete to key off.
            const preferred = this.defaultCloud || '';
            const isValidCloud = this._cloudOptions.some(
                (opt) => opt.value === preferred,
            );
            this._form = {
                ...EMPTY_FORM,
                cloud: isValidCloud
                    ? preferred
                    : this._cloudOptions[0]?.value || '',
            };
            return;
        }
        const existing = getUserFeature(this._editingId);
        if (!existing) {
            // The id was stale (deleted in another tab, or a bad
            // link).  Fall back to a fresh Create-mode form so the
            // user isn't stuck.
            this._editingId = '';
            this._hydrate();
            return;
        }
        this._form = {
            cardType: 'feature', // only editable option in Phase 1
            cloud: existing.cloud || this._cloudOptions[0]?.value || '',
            title: existing.title || '',
            description: existing.description || '',
        };
    }

    // ─── Field handlers ───────────────────────────────────────────

    handleFieldChange(event) {
        const field = event.target.dataset.field;
        if (!field) return;
        // Track mutation via spread so LWC's reactivity fires on the
        // reassignment (mutating _form in place wouldn't re-trigger
        // getters that read from it).
        this._form = { ...this._form, [field]: event.target.value };
    }

    // ─── Actions ──────────────────────────────────────────────────

    handleSave(event) {
        event.preventDefault();
        if (!this.canSave) return;
        // Phase 1 only ships the "feature" card type; the three
        // other options in the Type dropdown are disabled at the
        // UI level so cardType is effectively fixed here.  When
        // Agentforce-Feature / Initial-Setup / Feature-Set become
        // creatable, branch on this._form.cardType below to
        // populate the type-specific fields the record needs
        // (e.g. `type: 'agentforce'` for Agentforce-Feature).
        //
        // No section field on the payload — data/features derives
        // the section divider from the cloud at render time so
        // every user feature naturally sits under a "Set Up <cloud>"
        // section (either an existing hardcoded one or a synthesized
        // one for clouds without a hardcoded section).  Same reason
        // state is defaulted here rather than form-driven: MVP form
        // is intentionally minimal.
        const payload = {
            id: this._editingId || undefined,
            title: (this._form.title || '').trim(),
            description: (this._form.description || '').trim(),
            cloud: this._form.cloud,
            state: DEFAULT_STATE,
        };
        const saved = saveUserFeature(payload);
        this.dispatchEvent(
            new CustomEvent('saved', {
                detail: { feature: saved },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleDelete(event) {
        event.preventDefault();
        if (!this._editingId) return;
        // No native confirm() — Cursor/LWC apps generally sidestep
        // modal browser dialogs; a lightweight inline confirmation
        // is Phase 2.  For MVP we trust the user (the record only
        // lives in their own localStorage; nothing else depends on
        // it, and Recreate is a 20-second flow).
        const id = this._editingId;
        const removed = deleteUserFeature(id);
        if (removed) {
            this.dispatchEvent(
                new CustomEvent('deleted', {
                    detail: { featureId: id },
                    bubbles: true,
                    composed: true,
                }),
            );
        }
    }

    handleCancel(event) {
        if (event) event.preventDefault();
        this._emitClose();
    }

    handleBackdropClick() {
        // Backdrop click closes without saving.  The panel itself
        // stops propagation on its own click handler so clicks
        // inside the form don't bubble up here.
        this._emitClose();
    }

    handlePanelClick(event) {
        event.stopPropagation();
    }

    _emitClose() {
        this.dispatchEvent(
            new CustomEvent('close', { bubbles: true, composed: true }),
        );
    }
}
