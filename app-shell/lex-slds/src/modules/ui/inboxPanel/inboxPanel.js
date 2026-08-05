import { LightningElement, api } from 'lwc';
import { subscribe, setStatus, closePanel, minimize, PRESENCE_OPTIONS, DEMO_CUSTOMER, ring, accept, onDialRequest } from '../../../store/callStore';
import { subscribe as subscribeDesign } from '../../../store/designContext';
import { openVoiceCallTab } from '../../../store/consoleTabs';

/**
 * 262 Inbox shell: the docked panel wrapper for the "262" Service Rep version.
 * Provides a header (title + gear + close), a presence status dropdown, and two
 * outer tabs (Inbox | Phone). The Phone tab hosts the existing softphone in a
 * chromeless, 262-themed mode; the Inbox tab is a static placeholder for the base.
 */
export default class InboxPanel extends LightningElement {
    static renderMode = 'light';

    /** Which outer tab to show initially / when the console re-routes the dock. */
    @api
    get activeTab() {
        return this._tab;
    }
    set activeTab(value) {
        if (value === 'inbox' || value === 'phone') this._tab = value;
    }
    _tab = 'inbox';

    /** Active design version; '262ga' hides the softphone tab strip. */
    @api version;

    /**
     * Docked-composer chrome (GA - Utility bar pop-up): adds the SLDS 2 docked
     * composer header controls (minimize / expand / close) and a blue accent line.
     */
    @api composer = false;

    get panelClass() {
        return `ip-panel${this.composer ? ' ip-panel--composer' : ''}`;
    }

    /** Composer mode collapses to the utility bar via minimize, so no close button. */
    get showClose() {
        return !this.composer;
    }

    /** Docked-composer (GA - Utility bar) presents as the Omni Channel widget. */
    get headIcon() {
        return this.composer ? 'utility:omni_channel' : 'utility:inbox';
    }
    get headTitle() {
        return this.composer ? 'Omni Channel' : 'Inbox';
    }

    status = 'available';
    statusMenuOpen = false;
    settingsOpen = false;
    settingsTab = 'callerid';

    /** Click-to-dial payload handed to the softphone ({ number, name, token }). */
    pendingDial = null;

    /** Outbound campaign callback work items (fictitious sample data). */
    items = [
        { id: 'VC-00000039', title: `${DEMO_CUSTOMER.company} \u00b7 ${DEMO_CUSTOMER.reason}`, dir: 'Inbound', priority: 'Medium', statusLabel: 'New' },
        { id: 'VC-00000041', title: 'Callback request from Priya Nadella', dir: 'Inbound', priority: 'High', statusLabel: 'Archived', archived: true },
    ];

    get inboxRows() {
        return this.items.map((it) => ({
            ...it,
            meta: `${it.dir} \u00b7 ${it.priority} | ${it.statusLabel}`,
            rowClass: `ip-item${it.archived ? ' ip-item--archived' : ''}`,
            showActions: !it.archived,
        }));
    }

    get inboxCount() {
        return this.items.length;
    }

    get hasNoItems() {
        return this.items.length === 0;
    }

    get hideSoftphoneTabs() {
        return this.version === '262ga';
    }

    get softphoneDocked() {
        return true;
    }

    get softphoneEmbedded() {
        return true;
    }

    handleOpenItem(e) {
        e.preventDefault();
    }

    handleAcceptItem(e) {
        // Accept the callback: open the Phone tab and connect the inbound call.
        this._tab = 'phone';
        ring(DEMO_CUSTOMER);
        accept();
        // Sales Console: open a Voice Call record tab next to Home.
        if (this._personaId === 'sales_rep') {
            openVoiceCallTab(DEMO_CUSTOMER, this._makeVoiceCallId());
        }
        this._removeItem(e.currentTarget.dataset.id);
    }

    handleDeclineItem(e) {
        this._removeItem(e.currentTarget.dataset.id);
    }

    _removeItem(id) {
        this.items = this.items.filter((it) => it.id !== id);
    }

    /** Fictitious Voice Call record number, e.g. "VC-00042087". */
    _makeVoiceCallId() {
        const n = Math.floor(Math.random() * 1e8);
        return `VC-${String(n).padStart(8, '0')}`;
    }

    connectedCallback() {
        this._unsub = subscribe((call) => {
            this.status = call.status;
        });
        this._unsubDesign = subscribeDesign(({ personaId }) => {
            this._personaId = personaId;
        });
        // A record-page number link -> jump to the Phone tab. The softphone is the
        // single dial owner (it subscribes to onDialRequest directly), so we no
        // longer set `pendingDial` here — doing so would place the call twice.
        this._unsubDial = onDialRequest(() => {
            this._tab = 'phone';
        });
    }

    disconnectedCallback() {
        this._unsub?.();
        this._unsubDesign?.();
        this._unsubDial?.();
    }

    /* ---- outer tabs ---- */
    get isInboxTab() {
        return this._tab === 'inbox';
    }
    get isPhoneTab() {
        return this._tab === 'phone';
    }
    get inboxTabClass() {
        return `ip-tab${this.isInboxTab ? ' ip-tab--active' : ''}`;
    }
    get phoneTabClass() {
        return `ip-tab${this.isPhoneTab ? ' ip-tab--active' : ''}`;
    }

    handleTab(e) {
        const tab = e.currentTarget.dataset.tab;
        if (tab) this._tab = tab;
    }

    /* ---- status dropdown ---- */
    get statusLabel() {
        const opt = PRESENCE_OPTIONS.find((o) => o.value === this.status);
        return opt ? opt.label : 'Available';
    }
    get statusDotClass() {
        const opt = PRESENCE_OPTIONS.find((o) => o.value === this.status);
        return `ip-dot ${opt ? opt.dotClass : 'sp-dot--green'}`;
    }
    get presenceOptions() {
        return PRESENCE_OPTIONS.map((o) => ({
            ...o,
            cls: `ip-dot ${o.dotClass}`,
            itemCls: `ip-status__item${o.value === this.status ? ' ip-status__item--active' : ''}`,
        }));
    }

    toggleStatus() {
        this.statusMenuOpen = !this.statusMenuOpen;
    }
    handleSelectStatus(e) {
        const value = e.currentTarget.dataset.value;
        if (value) setStatus(value);
        this.statusMenuOpen = false;
    }

    /* ---- header actions ---- */
    handleClose() {
        closePanel();
        this.dispatchEvent(new CustomEvent('close'));
    }
    /** Docked-composer minimize: collapse the pop-up back to the utility bar. */
    handleMinimize() {
        minimize();
        this.dispatchEvent(new CustomEvent('minimize'));
    }
    handleGear() {
        this.settingsTab = 'settings';
        this.settingsOpen = true;
    }
    /** Softphone "Manage caller IDs" -> open the panel settings on the Caller ID tab. */
    handleOpenCallSettings(e) {
        this.settingsTab = e.detail?.tab || 'callerid';
        this.settingsOpen = true;
    }
    handleCloseSettings() {
        this.settingsOpen = false;
    }
}
