import LightningModal from 'lightning/modal';

const LEFT_OPTIONS = [
    { key: 'acme', label: 'Acme' },
    { key: 'globex', label: 'Globex Partners' },
    { key: 'initech', label: 'Initech' },
    { key: 'umbrella', label: 'Umbrella Group' },
];

const RIGHT_LABELS = ['Salesforce', 'Hubspot', 'Pipedrive', 'Freshsales'];

export default class PartnerAccountSelectModal extends LightningModal {
    selected = '';
    showError = false;

    get rows() {
        return LEFT_OPTIONS.map((o, i) => ({
            ...o,
            checked: this.selected === o.key,
            rightLabel: RIGHT_LABELS[i] || '',
        }));
    }

    get isSaveDisabled() {
        return !this.selected;
    }

    handleChange(event) {
        const target = event.currentTarget || event.target;
        const value = target?.value ?? event.detail?.value;
        if (value) {
            this.selected = value;
            this.showError = false;
        }
    }

    handleCancel() {
        this.close({ action: 'cancel' });
    }

    handleSave() {
        if (this.isSaveDisabled) return;
        const idx = LEFT_OPTIONS.findIndex((o) => o.key === this.selected);
        const crm = idx >= 0 ? RIGHT_LABELS[idx] : '';
        if (crm.toLowerCase() === 'salesforce') {
            this.showError = true;
            return;
        }
        this.close({ action: 'save', selected: this.selected, crm });
    }
}
