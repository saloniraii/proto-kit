import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-record-draft-card — a read-only preview of a record an agent
 * proposes to create. Reproduces the SHIPPED SentOS component
 * sentos_results/recordDraftCard (grounded against branch p4/262-patch).
 *
 * This is NOT a CRUD editor. There is no lightning-input, no form fields, no
 * save/create/confirm affordance, and no dispatchEvent — it is a pure display
 * card. In production the underlying feature is gated OFF behind
 * enableAgenticActionsPoc=false, so in this prototype it surfaces behind a
 * "Preview" badge (the integrator applies the badge; this component renders the
 * card faithfully).
 *
 * @api objectLabel  the object's display label (e.g. "Opportunity").
 * @api iconUrl       a brand/object icon URL (optional — falls back to a
 *                    standard lightning-icon when absent).
 * @api iconBgColor   a hex WITHOUT the leading '#' (e.g. "FCB95B") — the icon
 *                    chip's background. Data-driven inline style (the one
 *                    sanctioned exception to the SLDS hardcoded-value rule).
 * @api nameField     the api name of the record's name field (e.g. "Name").
 * @api fields        Record<string, { apiName, label, value, displayValue }>.
 *                    The name field is promoted to the title and the 'Id' entry
 *                    is internal, so displayFields excludes both.
 */
export default class CoworkerRecordDraftCard extends LightningElement {
    @api objectLabel = '';
    @api iconUrl;
    @api iconBgColor = '';
    @api nameField = '';

    _fields = {};

    @api
    get fields() {
        return this._fields;
    }
    set fields(val) {
        this._fields = val || {};
    }

    // The record's headline: the name field's displayValue, then its raw value,
    // then the object label, then empty.
    get recordTitle() {
        const nameEntry = this._fields[this.nameField];
        if (nameEntry) {
            return nameEntry.displayValue || nameEntry.value || this.objectLabel || '';
        }
        return this.objectLabel || '';
    }

    // Re-attach the '#' the shipped fixture omits (guarding a value that already
    // carries one).
    get iconBgColorHex() {
        const raw = this.iconBgColor || '';
        return raw.startsWith('#') ? raw : `#${raw}`;
    }

    // Data-driven chip background — the only inline style, keyed on runtime data.
    get iconStyle() {
        return `background-color: ${this.iconBgColorHex};`;
    }

    get hasIcon() {
        return !!this.iconUrl;
    }

    // Every field except the internal Id and the name (shown as the title),
    // shaped for the dt/dd render loop.
    get displayFields() {
        return Object.entries(this._fields)
            .filter(([key]) => key !== 'Id' && key !== this.nameField)
            .map(([key, field]) => ({
                key,
                label: field.label ?? field.apiName ?? key,
                value: field.displayValue ?? field.value ?? '',
            }));
    }
}
