import LightningModal from 'lightning/modal';
import { getCurrentRoute, navigate } from '../../../router';

/**
 * New Salesforce Connection modal — second-step modal opened when the
 * user clicks "Create Connection" in the Salesforce Connection modal.
 * Collects the connection name, description, and OAuth authentication
 * details (protocol / URL / environment) before persisting.
 *
 * On Create, the modal closes and the app routes to the Partner
 * Connection Detail page with `?toast=created` so the landing page
 * shows the success toast in the top nav.
 *
 * Opened imperatively via:
 *   NewConnectionModal.open({ size: 'medium' })
 */
const AUTH_PROTOCOLS = [
    { value: 'OAuth2BrowserFlow', label: 'OAuth2BrowserFlow' },
    { value: 'OAuth2ClientCredentials', label: 'OAuth2ClientCredentials' },
    { value: 'JWTBearerFlow', label: 'JWT Bearer Flow' },
    { value: 'UsernamePassword', label: 'Username/Password' },
];

const ENVIRONMENTS = [
    { value: '', label: 'Select an Option' },
    { value: 'production', label: 'Production' },
    { value: 'sandbox', label: 'Sandbox' },
    { value: 'developer', label: 'Developer' },
];

export default class NewConnectionModal extends LightningModal {
    authProtocols = AUTH_PROTOCOLS;
    environments = ENVIRONMENTS;

    connectionName = '';
    description = '';
    authProtocol = 'OAuth2BrowserFlow';
    url = '';
    environment = '';

    handleNameChange(event) {
        this.connectionName = event.target.value;
    }

    handleDescriptionChange(event) {
        this.description = event.target.value;
    }

    handleProtocolChange(event) {
        this.authProtocol = event.target.value;
    }

    handleUrlChange(event) {
        this.url = event.target.value;
    }

    handleEnvironmentChange(event) {
        this.environment = event.target.value;
    }

    handleBack() {
        this.close({ action: 'back' });
    }

    handleCreate() {
        const name = (this.connectionName || 'Multi crm').trim() || 'Multi crm';
        const route = getCurrentRoute();
        const featureId = route?.params?.id;
        this.close({
            action: 'create',
            data: {
                connectionName: name,
                description: this.description,
                authProtocol: this.authProtocol,
                url: this.url,
                environment: this.environment,
            },
        });
        if (featureId) {
            navigate(
                `/salesforce-go/feature/${featureId}/partner-connect/connection/${encodeURIComponent(name)}?toast=created`,
            );
        }
    }
}
