import { LightningElement, api } from 'lwc';

export default class TodoListStrip extends LightningElement {
    @api isPhoneOpen = false;

    get phoneActionClass() {
        const base = 'slds-button slds-utility-bar__action';
        return this.isPhoneOpen ? `${base} slds-is-active` : base;
    }

    handlePhoneClick() {
        this.dispatchEvent(new CustomEvent('phonetoggle', { bubbles: true, composed: true }));
    }

    handleClick() {
        this.dispatchEvent(new CustomEvent('todoclick', { bubbles: true, composed: true }));
    }
}
