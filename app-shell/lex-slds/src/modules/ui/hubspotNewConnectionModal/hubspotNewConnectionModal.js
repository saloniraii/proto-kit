import LightningModal from 'lightning/modal';
import { getCurrentRoute, navigate } from '../../../router';

/**
 * New HubSpot Connection modal — second-step modal opened when the user
 * clicks "Create Connection" in the HubSpot Connection modal. Same
 * shape as the Salesforce New Connection modal but with HubSpot's
 * Bearer-token auth: Protocol defaults to Bearer, Environment is
 * swapped for a required Token field, and there is no Environment
 * dropdown.
 *
 * On Create the modal closes and the app routes to the Partner
 * Connection Detail page with `?toast=created` so the landing page
 * shows the success toast.
 *
 * Opened imperatively via:
 *   HubspotNewConnectionModal.open({ size: 'medium' })
 */
const AUTH_PROTOCOLS = [
    { value: 'Bearer', label: 'Bearer' },
    { value: 'OAuth2BrowserFlow', label: 'OAuth2BrowserFlow' },
    { value: 'OAuth2ClientCredentials', label: 'OAuth2ClientCredentials' },
    { value: 'APIKey', label: 'API Key' },
];

export default class HubspotNewConnectionModal extends LightningModal {
    authProtocols = AUTH_PROTOCOLS;

    connectionName = '';
    description = '';
    authProtocol = 'Bearer';
    token = '';
    url = '';

    handleNameChange(event) {
        this.connectionName = event.target.value;
    }

    handleDescriptionChange(event) {
        this.description = event.target.value;
    }

    handleProtocolChange(event) {
        this.authProtocol = event.target.value;
    }

    handleTokenChange(event) {
        this.token = event.target.value;
    }

    handleUrlChange(event) {
        this.url = event.target.value;
    }

    handleBack() {
        this.close({ action: 'back' });
    }

    handleCreate() {
        const name = (this.connectionName || 'HubSpot CRM').trim() || 'HubSpot CRM';
        const route = getCurrentRoute();
        const featureId = route?.params?.id;
        this.close({
            action: 'create',
            data: {
                connectionName: name,
                description: this.description,
                authProtocol: this.authProtocol,
                token: this.token,
                url: this.url,
            },
        });
        if (featureId) {
            navigate(
                `/salesforce-go/feature/${featureId}/partner-connect/connection/${encodeURIComponent(name)}?toast=created`,
            );
        }
    }
}
