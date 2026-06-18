import { LightningElement } from 'lwc';

export default class AgentforceLanding extends LightningElement {
    handleAgree() {
        this.dispatchEvent(new CustomEvent('agree', {
            bubbles: true,
            composed: true
        }));
    }
}
