import { LightningElement } from 'lwc';

export default class AgentforcePanel extends LightningElement {
    handleAgree() {
        this.dispatchEvent(new CustomEvent('agree', {
            bubbles: true,
            composed: true
        }));
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('panelclose', {
            bubbles: true,
            composed: true
        }));
    }
}
