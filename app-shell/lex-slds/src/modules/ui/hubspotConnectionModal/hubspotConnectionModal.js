import LightningModal from 'lightning/modal';
import HubspotNewConnectionModal from 'ui/hubspotNewConnectionModal';

/**
 * HubSpot Connection modal — opened when the user clicks the HubSpot
 * connector tile on the Create Connection for a Partner page. Mirrors
 * the Salesforce Connection modal: intro blurb + Triggers / Actions
 * lists + Templates grid + footer with Close / Create Connection.
 *
 * Opened imperatively via:
 *   HubspotConnectionModal.open({ size: 'medium' })
 */
const TRIGGERS = [
    { id: 't1', label: 'onCreateCompanyTrigger' },
    { id: 't2', label: 'onCreateDealTrigger' },
    { id: 't3', label: 'onNewContact' },
];

const ACTIONS = [
    { id: 'a1', label: 'Adds A User' },
    { id: 'a2', label: 'Create Association' },
    { id: 'a3', label: 'Create Call' },
];

const TEMPLATES = [
    {
        id: 'tpl1',
        title: 'Create Contact in HubSpot',
        description: 'Creates HubSpot contact from new Salesforce contact.',
    },
    {
        id: 'tpl2',
        title: 'Update Contact in HubSpot',
        description: 'Updates HubSpot contact when a Salesforce contact is modified.',
    },
];

export default class HubspotConnectionModal extends LightningModal {
    triggers = TRIGGERS;
    actions = ACTIONS;
    templates = TEMPLATES;

    triggerCount = 10;
    actionCount = 59;

    get templateCount() {
        return this.templates.length;
    }

    handleClose() {
        this.close({ action: 'close' });
    }

    async handleCreate() {
        // Close this connector details modal first, then open the
        // HubSpot-specific New Connection form (Bearer + Token instead
        // of Environment). Same close-then-open pattern as Salesforce.
        this.close({ action: 'create' });
        await HubspotNewConnectionModal.open({
            size: 'medium',
            label: 'New HubSpot Connection',
        });
        // both HubSpot flows use the standard medium size across the
        // Partner Connect surface so the modal shell stays consistent.
    }
}
