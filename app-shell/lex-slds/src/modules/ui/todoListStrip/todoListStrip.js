import { LightningElement, api } from 'lwc';

export default class TodoListStrip extends LightningElement {
    @api isPhoneOpen = false;
    /**
     * Work Mode Version 9 pops the ported voice-dialer-v2 black
     * shell-softphone-widget instead of the plain ui-dialer every other
     * page/version uses. Rather than showing two competing "Phone" entry
     * points, this footer button switches to a black-themed variant that
     * opens/closes the softphone widget instead — matching the reference
     * repo's own vd-utilbar-dialer "Phone" pill (see app.js
     * handleSoftphoneToggle / _workModeVersionHandler).
     */
    @api useSoftphoneVariant = false;
    @api softphoneBadgeCount = 0;

    get phoneActionClass() {
        const base = 'slds-button slds-utility-bar__action';
        const variant = this.useSoftphoneVariant ? ' slds-utility-bar__action_softphone' : '';
        const active = this.isPhoneOpen ? ' slds-is-active' : '';
        return `${base}${variant}${active}`;
    }

    get showSoftphoneBadge() {
        return this.useSoftphoneVariant && this.softphoneBadgeCount > 0;
    }

    handlePhoneClick() {
        const eventName = this.useSoftphoneVariant ? 'softphonetoggle' : 'phonetoggle';
        this.dispatchEvent(new CustomEvent(eventName, { bubbles: true, composed: true }));
    }

    handleClick() {
        this.dispatchEvent(new CustomEvent('todoclick', { bubbles: true, composed: true }));
    }
}
