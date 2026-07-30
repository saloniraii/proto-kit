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
    /**
     * Work Mode Version 10 replaces the right-docked Phone action entirely
     * with a left-positioned "Omni Inbox" trigger, styled after
     * srinivas-majji/softphone's omniBar.util__phone--bar (GA - Utility bar
     * mode) — blue palette, badge dot top-left, popout indicator. Sits right
     * after To Do List instead of on the far right.
     */
    @api useOmniVariant = false;
    @api softphoneBadgeCount = 0;
    /** Click-to-dial payload forwarded to the docked ui-inbox-panel (V10 only). */
    @api inboxDialRequest = null;

    get phoneActionClass() {
        const base = 'slds-button slds-utility-bar__action';
        const variant = this.useSoftphoneVariant ? ' slds-utility-bar__action_softphone' : '';
        const active = this.isPhoneOpen ? ' slds-is-active' : '';
        return `${base}${variant}${active}`;
    }

    get omniActionClass() {
        const base = 'slds-button slds-utility-bar__action slds-utility-bar__action_omni';
        const active = this.isPhoneOpen ? ' slds-utility-bar__action_omni-open' : '';
        return `${base}${active}`;
    }

    /** V10 replaces the right-side Phone item with the left-side Omni Inbox item. */
    get showRightPhone() {
        return !this.useOmniVariant;
    }

    get showSoftphoneBadge() {
        return (this.useSoftphoneVariant || this.useOmniVariant) && this.softphoneBadgeCount > 0;
    }

    /**
     * V10's Omni Channel pop-up is owned by this component (not app.js/app.html)
     * so it can be anchored directly above the Omni Inbox button that opens it
     * — matching the reference repo's .sc__utilpop, which rises from its own
     * utility-bar item rather than floating at a fixed screen corner.
     */
    get showOmniPanel() {
        return this.useOmniVariant && this.isPhoneOpen;
    }

    handlePhoneClick() {
        const eventName = this.useSoftphoneVariant || this.useOmniVariant ? 'softphonetoggle' : 'phonetoggle';
        this.dispatchEvent(new CustomEvent(eventName, { bubbles: true, composed: true }));
    }

    /** ui-inbox-panel's close/minimize buttons — collapse the Omni pop-up. */
    handleOmniPanelClose() {
        this.dispatchEvent(new CustomEvent('omnipanelclose', { bubbles: true, composed: true }));
    }

    handleClick() {
        this.dispatchEvent(new CustomEvent('todoclick', { bubbles: true, composed: true }));
    }
}
