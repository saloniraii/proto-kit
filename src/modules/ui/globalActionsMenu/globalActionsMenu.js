import { LightningElement, api } from 'lwc';

/**
 * Global Actions menu — popover anchored to the + icon in the global header.
 *
 * Production-shaped, NOT production-vendored: the canonical source is the
 * Aura component `one:globalCreate.cmp` (gitcore.soma.salesforce.com/
 * core-2206/core-260-public :: core/ui-global-components/components/one/
 * globalCreate/) which uses ui:menu + force:headerMenuTrigger. We can't
 * vendor Aura into our LWC-only Vite runtime, so this LWC mirrors the
 * markup pattern: small grey caps header + 6 colored-circle action rows
 * with blue hover background.
 *
 * @api isOpen : when true, the popover renders. Parent (ui-global-header)
 *               manages the toggle state and click-anchor positioning.
 *
 * Events:
 *   select { actionId } — bubbles + composed, when an action row is clicked
 *   close              — bubbles + composed, signals parent to close popover
 */
const ACTIONS = [
    { id: 'new-event', label: 'New Event', icon: 'standard:event', iconClass: 'gam-icon gam-icon_event' },
    { id: 'new-task', label: 'New Task', icon: 'standard:task', iconClass: 'gam-icon gam-icon_task' },
    { id: 'new-contact', label: 'New Contact', icon: 'standard:contact', iconClass: 'gam-icon gam-icon_contact' },
    { id: 'log-a-call', label: 'Log a Call', icon: 'standard:log_a_call', iconClass: 'gam-icon gam-icon_call' },
    { id: 'new-opportunity', label: 'New Opportunity', icon: 'standard:opportunity', iconClass: 'gam-icon gam-icon_opportunity' },
    { id: 'email', label: 'Email', icon: 'standard:email', iconClass: 'gam-icon gam-icon_email' },
];

export default class GlobalActionsMenu extends LightningElement {
    @api isOpen = false;

    get actions() {
        return ACTIONS.map((a) => ({ ...a, key: a.id }));
    }

    handleSelect(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(
            new CustomEvent('select', {
                detail: { actionId: id },
                bubbles: true,
                composed: true,
            }),
        );
        this.dispatchEvent(
            new CustomEvent('close', { bubbles: true, composed: true }),
        );
    }
}
