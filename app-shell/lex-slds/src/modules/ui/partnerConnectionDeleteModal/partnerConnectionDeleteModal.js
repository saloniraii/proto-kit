import LightningModal from 'lightning/modal';
import { api } from 'lwc';

export default class PartnerConnectionDeleteModal extends LightningModal {
    @api partnerName = '';

    handleCancel() {
        this.close({ action: 'cancel' });
    }

    handleConfirm() {
        this.close({ action: 'confirm' });
    }
}
