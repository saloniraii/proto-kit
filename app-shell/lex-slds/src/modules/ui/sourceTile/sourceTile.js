import { LightningElement, api } from 'lwc';
import { SOURCE_STATUS } from 'data/mockSources';

/**
 * ui-source-tile — a single connector tile in the Manage Connections modal,
 * reproducing sentos_results/sourceTile: a horizontal row of
 * [brand icon] | [vertical divider] | [label + optional action button].
 *
 * States (grounded core-264):
 * - Native/connected (non-federated, e.g. Salesforce, Data Cloud): GREY tile
 *   (surface-2), inert, status text "Connected", no action.
 * - Federated + connected (e.g. Slack): WHITE tile, "Disconnect" text button.
 * - Federated + not connected (e.g. Google Drive, Teams): WHITE tile,
 *   "Connect" button (utility:add). While connecting → "Authenticating"
 *   (utility:spinner), disabled.
 *
 * @api source  { apiName, label, iconUrl, iconName, isFederated, authenticated }
 * @api status  SOURCE_STATUS override during an in-flight connect.
 * Emits: 'sourceaction' { apiName, action:'connect'|'disconnect' }.
 */
export default class SourceTile extends LightningElement {
    _source = {};
    @api status = SOURCE_STATUS.NOT_CONNECTED;

    @api
    get source() {
        return this._source;
    }
    set source(val) {
        this._source = val || {};
    }

    /** Connected-ness is the source's data flag; `status` only carries the
     *  transient AUTHENTICATING state during an in-flight connect. */
    get isConnected() {
        return !!this._source.authenticated;
    }

    get isAuthenticating() {
        return this.status === SOURCE_STATUS.AUTHENTICATING;
    }

    /** Non-federated connected sources are inert grey tiles (no action). */
    get isInert() {
        return !this._source.isFederated;
    }

    get tileClass() {
        return this.isInert && this.isConnected
            ? 'source-tile source-tile_inert'
            : 'source-tile source-tile_interactive';
    }

    /** Federated + connected → Disconnect; federated + not → Connect. */
    get showDisconnect() {
        return this._source.isFederated && this.isConnected && !this.isAuthenticating;
    }

    get showConnect() {
        return this._source.isFederated && !this.isConnected && !this.isAuthenticating;
    }

    get showConnectedStatus() {
        return this.isInert && this.isConnected;
    }

    handleConnect() {
        this.dispatchEvent(new CustomEvent('sourceaction', {
            detail: { apiName: this._source.apiName, action: 'connect' },
            bubbles: true,
            composed: true,
        }));
    }

    handleDisconnect() {
        this.dispatchEvent(new CustomEvent('sourceaction', {
            detail: { apiName: this._source.apiName, action: 'disconnect' },
            bubbles: true,
            composed: true,
        }));
    }
}
