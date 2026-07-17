import LightningModal from 'lightning/modal';

const STANDARD_OBJECTS = [
    { id: 'lead', label: 'Lead' },
    { id: 'opportunity', label: 'Opportunity' },
    { id: 'account', label: 'Account' },
    { id: 'contact', label: 'Contact' },
    { id: 'case', label: 'Case' },
];

export default class ConfigurePartnerConnectionModal extends LightningModal {
    _partnerCrm = '';
    selectedObjectId = 'account';
    quickFind = '';

    get partnerCrm() {
        return this._partnerCrm;
    }
    set partnerCrm(value) {
        this._partnerCrm = value || '';
    }

    get isFreshsales() {
        return this._partnerCrm.toLowerCase() === 'freshsales';
    }

    get isPipedrive() {
        return this._partnerCrm.toLowerCase() === 'pipedrive';
    }

    get partnerCrmLabel() {
        const v = this._partnerCrm.toLowerCase();
        if (v === 'pipedrive') return 'Pipedrive';
        if (v === 'freshsales') return 'Freshsales';
        return this._partnerCrm || 'Partner';
    }

    get partnerLogoClass() {
        const v = this._partnerCrm.toLowerCase();
        return `cpcm__partner-logo cpcm__partner-logo_${v || 'default'}`;
    }

    get objects() {
        const q = this.quickFind.trim().toLowerCase();
        const list = q
            ? STANDARD_OBJECTS.filter((o) => o.label.toLowerCase().includes(q))
            : STANDARD_OBJECTS;
        return list.map((o) => ({
            ...o,
            cssClass:
                'cpcm__object' +
                (o.id === this.selectedObjectId ? ' cpcm__object_active' : ''),
        }));
    }

    handleQuickFind(event) {
        this.quickFind = event.target.value || '';
    }

    handleObjectClick(event) {
        const id = event.currentTarget?.dataset?.objectId;
        if (id) this.selectedObjectId = id;
    }

    handleCreateFlow() {
        this.close({ action: 'createFlow', objectId: this.selectedObjectId });
    }

    handleBack() {
        this.close({ action: 'back' });
    }

    handleDone() {
        this.close({ action: 'done' });
    }
}
