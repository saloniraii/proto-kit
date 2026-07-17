import LightningModal from 'lightning/modal';
import { getCurrentRoute, navigate } from '../../../router';

const AUTH_PROTOCOLS = [
    { value: 'apikey', label: 'ApiKey' },
    { value: 'oauth2', label: 'OAuth 2.0' },
    { value: 'bearer', label: 'Bearer' },
];

export default class FreshsalesNewConnectionModal extends LightningModal {
    connectionName = '';
    description = '';
    authProtocol = 'apikey';
    apiKey = '';
    url = '';

    authProtocols = AUTH_PROTOCOLS;

    handleNameChange(event) {
        this.connectionName = event.target.value;
    }

    handleDescriptionChange(event) {
        this.description = event.target.value;
    }

    handleProtocolChange(event) {
        this.authProtocol = event.target.value;
    }

    handleApiKeyChange(event) {
        this.apiKey = event.target.value;
    }

    handleUrlChange(event) {
        this.url = event.target.value;
    }

    handleBack() {
        this.close({ action: 'back' });
    }

    handleCreate() {
        const name = (this.connectionName || 'Freshsales CRM').trim() || 'Freshsales CRM';
        const route = getCurrentRoute();
        const featureId = route?.params?.id;
        this.close({
            action: 'create',
            data: {
                connectionName: name,
                description: this.description,
                authProtocol: this.authProtocol,
                apiKey: this.apiKey,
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
