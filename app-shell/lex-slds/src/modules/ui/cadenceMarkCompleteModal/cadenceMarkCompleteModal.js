import { api } from 'lwc';
import LightningModal from 'lightning/modal';

export default class CadenceMarkCompleteModal extends LightningModal {
  @api leadName = '';

  handleCancel() {
    this.close(null);
  }

  handleConfirm() {
    this.close({ action: 'complete' });
  }
}
