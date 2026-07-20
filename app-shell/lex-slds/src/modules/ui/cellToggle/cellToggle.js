import { LightningElement, api } from 'lwc';

/**
 * A compact toggle used inside table cells (Record, Visible to Team).
 * Renders the LBC toggle plus a small state label beneath it.
 */
export default class CellToggle extends LightningElement {
    @api checked = false;
    @api disabled = false;
    @api labelOverride;

    get label() {
        if (this.labelOverride) {
            return this.labelOverride;
        }
        if (this.disabled) {
            return 'Skip';
        }
        return this.checked ? 'On' : 'Off';
    }

    handleChange(event) {
        this.checked = event.target.checked;
        this.dispatchEvent(
            new CustomEvent('change', { detail: { checked: this.checked } })
        );
    }
}
