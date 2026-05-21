import { LightningElement } from 'lwc';

export default class AgentforcePanel extends LightningElement {
    _agreed = false;

    get showDisclaimer() {
        return !this._agreed;
    }

    get showChat() {
        return this._agreed;
    }

    handleAgree() {
        this._agreed = true;
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('panelclose', {
            bubbles: true,
            composed: true
        }));
    }
}
