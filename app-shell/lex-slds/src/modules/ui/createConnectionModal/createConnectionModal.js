import LightningModal from 'lightning/modal';
import { track } from 'lwc';
import AllConnectorsModal from 'ui/allConnectorsModal';

const CONNECTORS = [
    { id: 'salesforce', label: 'Salesforce', icon: 'standard:salesforce_cms' },
    { id: 'ms-dynamics', label: 'Microsoft Dynamics 365 Business Central', icon: 'standard:connected_apps' },
    { id: 'hubspot', label: 'HubSpot', icon: 'standard:contract' },
    { id: 'pipedrive', label: 'Pipedrive', icon: 'standard:opportunity' },
    { id: 'freshsales', label: 'Freshsales', icon: 'standard:lead' },
    { id: 'view-all', label: 'View All Connectors', icon: 'utility:apps', viewAll: true },
];

const SALESFORCE_CONNECTIONS = [
    { label: 'AdminConnection', value: 'admin' },
    { label: 'IntegrationConnection', value: 'integration' },
    { label: 'Sid Connection', value: 'sid' },
    { label: 'Partner Org Two Connection', value: 'partner-org-two' },
];

const PARTNER_ACCOUNTS = [
    { label: 'Partner 2', value: 'partner-2' },
    { label: 'Partner 3', value: 'partner-3' },
    { label: 'Partner 4', value: 'partner-4' },
    { label: 'Acme Distribution', value: 'acme' },
];

export default class CreateConnectionModal extends LightningModal {
    @track selectedConnectorId = 'salesforce';
    @track partnerAccount = '';
    @track salesforceConnection = '';

    get connectors() {
        return CONNECTORS.map((c) => ({
            ...c,
            tileClass:
                c.id === this.selectedConnectorId
                    ? 'ccm-tile ccm-tile_selected'
                    : 'ccm-tile',
        }));
    }

    get partnerOptions() {
        return PARTNER_ACCOUNTS;
    }

    get salesforceOptions() {
        return SALESFORCE_CONNECTIONS;
    }

    get isSaveDisabled() {
        return !this.partnerAccount || !this.salesforceConnection;
    }

    handleConnectorClick(event) {
        const id = event.currentTarget.dataset.connectorId;
        const connector = CONNECTORS.find((c) => c.id === id);
        if (connector?.viewAll) {
            AllConnectorsModal.open({ size: 'large', label: 'Browse Connectors' });
            return;
        }
        this.selectedConnectorId = id;
    }

    handlePartnerChange(event) {
        this.partnerAccount = event.detail.value;
    }

    handleSalesforceChange(event) {
        this.salesforceConnection = event.detail.value;
    }

    handleSave() {
        this.close({
            partnerAccount: this.partnerAccount,
            salesforceConnection: this.salesforceConnection,
            connector: this.selectedConnectorId,
        });
    }
}
