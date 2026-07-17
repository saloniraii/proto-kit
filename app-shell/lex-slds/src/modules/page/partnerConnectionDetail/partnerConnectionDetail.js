import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';

/**
 * Landing page shown after the user creates a new Salesforce partner
 * connection from the New Connection modal. Renders the Automation
 * chrome + a detail card for the freshly created connection and a
 * green success toast pinned in the top nav.
 */
const TABS = [
    { id: 'home', label: 'Home' },
    { id: 'flows', label: 'Flows', hasCaret: true },
    { id: 'orchestrations', label: 'Orchestrations', hasCaret: true },
    { id: 'integrations', label: 'Integrations' },
    { id: 'monitor', label: 'Monitor' },
    { id: 'engagement-signals', label: 'Engagement Signals', hasCaret: true },
    { id: 'action-hub', label: 'Action Hub' },
    { id: 'flow-logs', label: 'Flow Logs' },
    { id: 'global-flow-resources', label: 'Global Flow Resources' },
    { id: 'test-lead', label: 'Test | Lead' },
];

function readQuery(name) {
    const raw = window.location.hash || window.location.search;
    if (!raw) return null;
    const q = raw.includes('?') ? raw.slice(raw.indexOf('?') + 1) : '';
    if (!q) return null;
    const params = new URLSearchParams(q);
    return params.get(name);
}

export default class PartnerConnectionDetail extends LightningElement {
    activeTab = 'integrations';
    showToast = false;
    _toastTimer;

    connectionName = 'Multi crm';
    authenticationType = 'OAuth2BrowserFlow';
    activationStatus = 'Inactive';
    lastTestedDate = '';
    lastModifiedBy = 'OrgFarm EPIC';
    lastModifiedDate = '08/07/2026, 17:09:16';

    connectedCallback() {
        const route = getCurrentRoute();
        const nameParam = route?.params?.name;
        if (nameParam) {
            this.connectionName = decodeURIComponent(nameParam);
        }
        const toastParam = readQuery('toast');
        if (toastParam === 'created') {
            this.showToast = true;
            this._toastTimer = setTimeout(() => {
                this.showToast = false;
            }, 5000);
        }
    }

    disconnectedCallback() {
        if (this._toastTimer) clearTimeout(this._toastTimer);
    }

    get tabs() {
        return TABS.map((t) => ({
            ...t,
            cssClass:
                'pcd-tab' + (t.id === this.activeTab ? ' pcd-tab_active' : ''),
        }));
    }

    handleTabClick(event) {
        const tabId = event.currentTarget?.dataset?.tabId;
        if (tabId) this.activeTab = tabId;
    }

    handleDismissToast() {
        this.showToast = false;
        if (this._toastTimer) clearTimeout(this._toastTimer);
    }

    handleReconnect() {
        navigate('/salesforce-go/feature/partner-connect');
    }
}
