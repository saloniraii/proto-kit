import LightningModal from 'lightning/modal';
import { api } from 'lwc';

/**
 * Lightweight edit modal for a Manage Partner Connections row. Lets
 * the user rename the connection and update its Partner CRM label.
 * Returns { action: 'save', data: { name, partnerCrm } } on save.
 */
export default class PartnerConnectionEditModal extends LightningModal {
    @api initialName = '';
    @api initialPartnerCrm = '';

    _name = '';
    _partnerCrm = '';

    connectedCallback() {
        this._name = this.initialName || '';
        this._partnerCrm = this.initialPartnerCrm || '';
    }

    get name() { return this._name; }
    get partnerCrm() { return this._partnerCrm; }

    handleNameChange(event) { this._name = event.target.value; }
    handleCrmChange(event) { this._partnerCrm = event.target.value; }

    handleCancel() {
        this.close({ action: 'cancel' });
    }

    handleSave() {
        const name = (this._name || '').trim() || this.initialName;
        const partnerCrm = (this._partnerCrm || '').trim() || this.initialPartnerCrm;
        this.close({ action: 'save', data: { name, partnerCrm } });
    }
}
