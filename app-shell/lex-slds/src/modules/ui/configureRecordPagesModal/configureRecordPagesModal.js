import LightningModal from 'lightning/modal';

export default class ConfigureRecordPagesModal extends LightningModal {
    _expanded = { account: true };

    get accountChevron() { return this._expanded.account ? 'utility:chevrondown' : 'utility:chevronright'; }
    get isAccountOpen() { return this._expanded.account; }

    handleToggleAccount() {
        this._expanded = { ...this._expanded, account: !this._expanded.account };
    }

    handleDone() {
        this.close({ action: 'done' });
    }

    handleClose() {
        this.close({ action: 'close' });
    }
}
