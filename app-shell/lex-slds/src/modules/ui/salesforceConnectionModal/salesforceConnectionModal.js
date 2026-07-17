import LightningModal from 'lightning/modal';
import NewConnectionModal from 'ui/newConnectionModal';

/**
 * Salesforce Connection modal — opened when the user clicks the
 * Salesforce connector tile on the Create Connection for a Partner
 * page. Presents the connector's supported triggers, actions, and
 * template flows plus a footer with Close / Create Connection actions.
 *
 * Opened imperatively via:
 *   SalesforceConnectionModal.open({ size: 'medium' })
 */
const TRIGGERS = [
    { id: 't1', label: 'On New or Updated Record Query Builder Trigger' },
    { id: 't2', label: 'On New Record Trigger' },
    { id: 't3', label: 'On Updated Record Query Builder Trigger' },
];

const ACTIONS = [
    { id: 'a1', label: 'Create Account (Bulk)' },
    { id: 'a2', label: 'Create Case (Bulk)' },
    { id: 'a3', label: 'Create CaseComment (Bulk)' },
];

const TEMPLATES = [
    {
        id: 'tpl1',
        title: 'Salesforce to Salesforce Account Sync',
        description:
            'This flow ensures that Accounts stay in sync between two different Salesforce orgs. Whenever an Account is created in a second Salesforce org, it is',
    },
    {
        id: 'tpl2',
        title: 'Salesforce to Salesforce Case Replication',
        description:
            'Replicates case information between Salesforce organizations. Upon creating a case in this SDO, this record-triggered Flow will create a Case in another SDO and',
    },
    {
        id: 'tpl3',
        title: 'Salesforce to Salesforce Contact Sync',
        description:
            'This flow ensures that Contacts stay in sync between two different Salesforce orgs. Whenever a Contact is created in a second Salesforce org, it is automatically',
    },
];

export default class SalesforceConnectionModal extends LightningModal {
    triggers = TRIGGERS;
    actions = ACTIONS;
    templates = TEMPLATES;

    get triggerCount() {
        return this.triggers.length;
    }

    get templateCount() {
        return this.templates.length;
    }

    handleClose() {
        this.close({ action: 'close' });
    }

    async handleCreate() {
        // Close this Connection-details modal, then open the New
        // Salesforce Connection form modal on the next tick. Opening
        // a second modal while the first is still mounted stacks two
        // overlays; closing first keeps the flow clean.
        this.close({ action: 'create' });
        await NewConnectionModal.open({
            size: 'medium',
            label: 'New Salesforce Connection',
        });
    }
}
