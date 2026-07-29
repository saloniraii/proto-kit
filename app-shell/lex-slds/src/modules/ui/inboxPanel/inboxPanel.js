import { LightningElement, api } from 'lwc';
import { subscribe, setStatus, closePanel, minimize, PRESENCE_OPTIONS, DEMO_CUSTOMER, ring, accept } from '../../../store/callStore';

/**
 * Ported from srinivas-majji/softphone's "262" Inbox shell (GA - Utility bar
 * version) — used ONLY by Work Mode Version 10's footer Phone action. Every
 * other version/page keeps its existing ui-dialer / shell-softphone-widget;
 * see shell/app's isWorkModeV10Active gating.
 *
 * Provides a header (title + gear + close/minimize), a presence status
 * dropdown, and two outer tabs (Inbox | Phone). The Phone tab hosts ui-softphone
 * in its chromeless "262" theme; the Inbox tab is a static placeholder list
 * matching the reference repo's fictitious callback work items.
 */
export default class InboxPanel extends LightningElement {
    static renderMode = 'light';

    /** Which outer tab to show initially / when reopened. */
    @api
    get activeTab() {
        return this._tab;
    }
    set activeTab(value) {
        if (value === 'inbox' || value === 'phone') this._tab = value;
    }
    _tab = 'inbox';

    /**
     * Docked-composer chrome (GA - Utility bar pop-up): adds the SLDS 2 docked
     * composer header controls (minimize / close) and a blue accent line.
     */
    @api composer = false;

    get panelClass() {
        return `ip-panel${this.composer ? ' ip-panel--composer' : ''}`;
    }

    /** Composer mode collapses via minimize, so no separate close button. */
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

    /**
     * Click-to-dial request from the shell app ({ number, name, token }) — e.g.
     * Work Mode's Call-lead flow. Jumps to the Phone tab and forwards the
     * request to ui-softphone, which previews the number before placing it.
     */
    @api
    get dialRequest() {
        return this.pendingDial;
    }
    set dialRequest(value) {
        if (!value) return;
        this._tab = 'phone';
        this.pendingDial = value;
    }

    /** Click-to-dial payload handed to the softphone ({ number, name, token }). */
    pendingDial = null;

    /** Outbound campaign callback work items (fictitious sample data). */
    items = [
        { id: 'VC-00000039', title: `${DEMO_CUSTOMER.company} · ${DEMO_CUSTOMER.reason}`, dir: 'Inbound', priority: 'Medium', statusLabel: 'New' },
        { id: 'VC-00000041', title: 'Callback request from Priya Nadella', dir: 'Inbound', priority: 'High', statusLabel: 'Archived', archived: true },
    ];

    get inboxRows() {
        return this.items.map((it) => ({
            ...it,
            meta: `${it.dir} · ${it.priority} | ${it.statusLabel}`,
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

    /** GA - Utility bar's inbox panel hides ui-softphone's own tab strip. */
    get hideSoftphoneTabs() {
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
        this._removeItem(e.currentTarget.dataset.id);
    }

    handleDeclineItem(e) {
        this._removeItem(e.currentTarget.dataset.id);
    }

    _removeItem(id) {
        this.items = this.items.filter((it) => it.id !== id);
    }

    connectedCallback() {
        this._unsub = subscribe((call) => {
            this.status = call.status;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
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
