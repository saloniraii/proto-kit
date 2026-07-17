import LightningModal from 'lightning/modal';

/**
 * Setup New Connection modal — opens from the "Map Partner's Account
 * to a Connection" step on the feature page (Partner Connect).
 *
 * The user searches for a partner account, then selects an existing
 * Salesforce connection to associate it with. Save is disabled until
 * both fields are populated.
 *
 * Opened imperatively via:
 *   SetupNewConnectionModal.open({ size: 'medium' })
 */
const CONNECTION_OPTIONS = [
    { value: '', label: 'Select a Salesforce Connection' },
    { value: 'salesforce', label: 'Salesforce' },
    { value: 'hubspot', label: 'HubSpot' },
    { value: 'pipedrive', label: 'Pipedrive' },
    { value: 'freshsales', label: 'Freshsales' },
];

export default class SetupNewConnectionModal extends LightningModal {
    connections = CONNECTION_OPTIONS;

    partnerAccount = '';
    selectedConnection = '';

    handleAccountChange(event) {
        this.partnerAccount = event.target.value;
    }

    handleConnectionChange(event) {
        this.selectedConnection = event.target.value;
    }

    handleClose() {
        this.close({ action: 'close' });
    }

    handleSave() {
        this.close({
            action: 'save',
            data: {
                partnerAccount: this.partnerAccount,
                connection: this.selectedConnection,
            },
        });
    }

    get isSaveDisabled() {
        return !this.partnerAccount.trim() || !this.selectedConnection;
    }
}
