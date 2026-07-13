import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * workmode-settings-modal — small modal opened when the user hits the
 * `/` key in workmode. Consolidates in-view controls that don't need
 * to live permanently in the card headers:
 *   - Detail section (Arrivals vs. Metrics grid at the top of the
 *     middle column)
 *   - Trigger breakdown view mode (List / Bars / Treemap / Buckets)
 *
 * Returns an object on Done:
 *   { detailVariant, triggerViewMode }
 * The parent (workmodeView) applies whichever value(s) changed.
 */
const TRIGGER_VIEW_OPTIONS = [
    { id: 'list',    label: 'List' },
    { id: 'combo',   label: 'Bars' },
    { id: 'treemap', label: 'Treemap' },
    { id: 'buckets', label: 'Buckets' }
];

export default class WorkmodeSettingsModal extends LightningModal {
    @api detailVariant = 'arrivals';
    @api triggerViewMode = 'treemap';

    get arrivalsClass() {
        return `wsm-toggle__btn${this.detailVariant === 'arrivals' ? ' wsm-toggle__btn_active' : ''}`;
    }

    get metricsClass() {
        return `wsm-toggle__btn${this.detailVariant === 'metrics' ? ' wsm-toggle__btn_active' : ''}`;
    }

    get triggerViewButtons() {
        return TRIGGER_VIEW_OPTIONS.map((o) => ({
            ...o,
            className:
                o.id === this.triggerViewMode
                    ? 'wsm-toggle__btn wsm-toggle__btn_active'
                    : 'wsm-toggle__btn'
        }));
    }

    handleToggle(event) {
        const v = event.currentTarget.dataset.variant;
        if (v) this.detailVariant = v;
    }

    handleTriggerViewToggle(event) {
        const v = event.currentTarget.dataset.view;
        if (v) this.triggerViewMode = v;
    }

    handleDone() {
        // Return both settings so the parent can diff and apply
        // whichever changed without having to open twice.
        this.close({
            detailVariant: this.detailVariant,
            triggerViewMode: this.triggerViewMode
        });
    }
}
