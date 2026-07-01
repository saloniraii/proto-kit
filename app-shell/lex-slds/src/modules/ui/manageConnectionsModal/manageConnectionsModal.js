import { api } from 'lwc';
import LightningModal from 'lightning/modal';
import Toast from 'lightning/toast';
import { getMockSources, SOURCE_STATUS } from 'data/mockSources';

/**
 * ui-manage-connections-modal — reproduces SentOS sentos_results/sourcesModal
 * ("Manage Connections"). Opened imperatively:
 *   ManageConnectionsModal.open({ size: 'small', sources })
 *
 * Grounded (codesearch core-264, verified strings from sentos.xml):
 * - Title "Manage Connections"; section 1 "Connected" + description; section 2
 *   "Additional Connections" + description. NO footer / Cancel button — the
 *   LightningModal chrome supplies its own close (X).
 * - Connected = authenticated sources; Additional = federated && !authenticated.
 * - Connect/Disconnect are real OAuth flows in 264; here they are SIMULATED with
 *   a short delay + a success toast (prototype-only; flagged in comments).
 */
export default class ManageConnectionsModal extends LightningModal {
    @api sources;

    _rows = [];
    // apiName → transient SOURCE_STATUS during an in-flight connect.
    _statusByApi = {};

    connectedCallback() {
        const src = Array.isArray(this.sources) && this.sources.length
            ? this.sources
            : getMockSources();
        this._rows = src.map((s) => ({ ...s }));
    }

    _decorate(s) {
        return {
            ...s,
            status: this._statusByApi[s.apiName] || SOURCE_STATUS.NOT_CONNECTED,
        };
    }

    get connectedSources() {
        return this._rows.filter((s) => s.authenticated).map((s) => this._decorate(s));
    }

    get additionalSources() {
        return this._rows.filter((s) => !s.authenticated).map((s) => this._decorate(s));
    }

    get hasConnected() {
        return this.connectedSources.length > 0;
    }

    get hasAdditional() {
        return this.additionalSources.length > 0;
    }

    handleSourceAction(event) {
        const { apiName, action } = event.detail;
        if (action === 'connect') this._connect(apiName);
        else if (action === 'disconnect') this._disconnect(apiName);
    }

    _connect(apiName) {
        // Simulate the OAuth popup round-trip (real 264 opens a provider tab and
        // polls). Prototype: brief "Authenticating" then flip to connected.
        this._statusByApi = { ...this._statusByApi, [apiName]: SOURCE_STATUS.AUTHENTICATING };
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this._rows = this._rows.map((s) =>
                s.apiName === apiName ? { ...s, authenticated: true } : s,
            );
            const { [apiName]: _drop, ...rest } = this._statusByApi;
            this._statusByApi = rest;
            const src = this._rows.find((s) => s.apiName === apiName);
            Toast.show({
                label: 'Connected',
                message: `${src ? src.label : 'Source'} has been connected.`,
                variant: 'success',
            }, this);
        }, 1200);
    }

    _disconnect(apiName) {
        this._rows = this._rows.map((s) =>
            s.apiName === apiName ? { ...s, authenticated: false } : s,
        );
        const src = this._rows.find((s) => s.apiName === apiName);
        Toast.show({
            label: 'Disconnected',
            message: `${src ? src.label : 'Source'} has been disconnected.`,
            variant: 'success',
        }, this);
    }

    handleClose() {
        this.close();
    }
}
