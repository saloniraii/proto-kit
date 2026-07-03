/**
 * mockSources — the connector fixtures for the Manage Connections modal
 * (ui-manage-connections-modal). Pure data, no imports, no DOM.
 *
 * Grounded (codesearch core-264):
 * - The real modal is sentos_results/sourcesModal + sourceTile, fed by
 *   @wire(getSearchSources); each source carries themeInfo.iconUrl (a brand
 *   SVG), a label, isFederated, and an authenticated/connected flag.
 * - Ordering priority from SentOsSetupDataSourcesResource: CRM (Salesforce) 0,
 *   Slack 1, then the rest — reproduced here.
 * - Connected section = authenticated sources (non-federated render inert/grey;
 *   federated+authenticated show a Disconnect action). Additional section =
 *   federated && !authenticated (show a Connect action).
 * iconUrl is a BARE path (no leading slash) into the vendored canonical brand
 * SVGs in public/images/icons/source/. Consumers that bind it to <img src>
 * resolve it through data/assetUrl (BASE_URL-aware) so it works in dev (base "/")
 * AND on gh-pages (base "./"). Kept bare here so this stays a pure data module.
 */

export const SOURCE_STATUS = Object.freeze({
    NOT_CONNECTED: 'not_connected',
    AUTHENTICATING: 'authenticating',
    CONNECTED: 'connected',
});

const SOURCES = [
    {
        apiName: 'salesforce_crm',
        label: 'Salesforce',
        iconUrl: 'images/icons/source/salesforce.svg',
        iconName: 'standard:data_model',
        isFederated: false, // CRM is native — always connected, not interactive
        authenticated: true,
        order: 0,
    },
    {
        apiName: 'slack',
        label: 'Slack',
        iconUrl: 'images/icons/source/slack.svg',
        iconName: 'utility:chat',
        isFederated: true,
        authenticated: true, // connected federated → shows Disconnect
        order: 1,
    },
    {
        apiName: 'data_cloud',
        label: 'Data Cloud',
        iconUrl: 'images/icons/source/data-cloud.svg',
        iconName: 'utility:database',
        isFederated: false,
        authenticated: true,
        order: 2,
    },
    {
        apiName: 'google_drive',
        label: 'Google Drive',
        iconUrl: 'images/icons/source/google-drive.svg',
        iconName: 'doctype:gdrive',
        isFederated: true,
        authenticated: false, // additional → shows Connect
        order: 3,
    },
    {
        apiName: 'microsoft_teams',
        label: 'Microsoft Teams',
        iconUrl: 'images/icons/source/microsoft-teams.svg',
        iconName: 'utility:chat',
        isFederated: true,
        authenticated: false,
        order: 4,
    },
];

/** Deep copy so callers can mutate connection state without touching the fixture. */
export function getMockSources() {
    return SOURCES.map((s) => ({ ...s })).sort((a, b) => a.order - b.order);
}
