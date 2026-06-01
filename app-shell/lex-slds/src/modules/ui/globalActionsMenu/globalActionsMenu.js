import { LightningElement, api } from 'lwc';

const ACTIONS = [
    { id: 'new-event', label: 'New Event', icon: 'standard:event' },
    { id: 'new-task', label: 'New Task', icon: 'standard:task' },
    { id: 'new-contact', label: 'New Contact', icon: 'standard:contact' },
    { id: 'log-a-call', label: 'Log a Call', icon: 'standard:log_a_call' },
    { id: 'new-opportunity', label: 'New Opportunity', icon: 'standard:opportunity' },
    { id: 'email', label: 'Email', icon: 'standard:email' },
];

export default class GlobalActionsMenu extends LightningElement {
    @api isOpen = false;

    get actions() {
        return ACTIONS.map((a) => ({ ...a, key: a.id }));
    }

    handleMenuSelect(event) {
        const id = event.detail.value;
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
