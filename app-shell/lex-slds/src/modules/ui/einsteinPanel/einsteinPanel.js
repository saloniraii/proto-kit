import { LightningElement, api } from 'lwc';

/**
 * Einstein Panel — decorative Agentforce placeholder. Renders a sparkle icon,
 * one-line pitch, and three non-functional quick-action buttons (Summarise
 * this record, Draft an email, Suggest next step). Production has real
 * Agentforce components; this is a visual stand-in for leadership demos.
 *
 * @api recordName   : used in the panel copy (e.g. "Summarize Lewis Mansell's record")
 * @api recordType   : 'contact' | 'account' | 'opportunity' (default: 'contact')
 */
export default class EinsteinPanel extends LightningElement {
    @api recordName;
    @api recordType = 'contact';

    get summariseLabel() {
        return this.recordName
            ? `Summarize ${this.recordName}`
            : 'Summarize this record';
    }

    get draftLabel() {
        return this.recordName
            ? `Draft an email to ${this.recordName}`
            : 'Draft an email';
    }

    handleAction(event) {
        // Prototype — log only.
        // eslint-disable-next-line no-console
        console.info('[einsteinPanel] action', {
            action: event.currentTarget.dataset.action,
            recordName: this.recordName,
            recordType: this.recordType,
        });
    }
}
