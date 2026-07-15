import { LightningElement, api } from 'lwc';

/**
 * Full-screen App Launcher overlay. Mirrors the production Salesforce App
 * Launcher: search field at the top, "All Apps" / "Starred Apps" tabs, an
 * Apps card grid (via ui-app-launcher-card), and an All Items link index
 * grouped in columns.
 *
 * Opened from the horizontal chrome's waffle icon AND the Suite vertical
 * rail's "... More" trigger. shell-app owns the open/close state.
 *
 * @api apps     : array of { id, label, icon, description, href, isCurrent, isStarred }
 * @api allItems : array of { page, label, icon, description, href }
 * @api isOpen   : boolean — visibility toggle (driven from parent)
 *
 * Events dispatched:
 *   close     — bubbles+composed; fired on backdrop click, Escape, or X button
 *   appswitch { app } — forwarded from ui-app-launcher-card
 */
const TAB_ALL = 'all';
const TAB_STARRED = 'starred';

export default class AppLauncher extends LightningElement {
    @api apps = [];
    @api allItems = [];
    @api isOpen = false;

    _activeTab = TAB_ALL;
    _searchTerm = '';

    connectedCallback() {
        this._boundKeydown = (e) => this._handleDocumentKeydown(e);
        document.addEventListener('keydown', this._boundKeydown);
    }

    disconnectedCallback() {
        document.removeEventListener('keydown', this._boundKeydown);
    }

    _handleDocumentKeydown(event) {
        if (!this.isOpen) return;
        if (event.key === 'Escape') {
            this._close();
        }
    }

    _close() {
        this.dispatchEvent(
            new CustomEvent('close', { bubbles: true, composed: true }),
        );
    }

    get rootClass() {
        return this.isOpen ? 'launcher launcher_open' : 'launcher';
    }

    get allTabClass() {
        const base = 'launcher__tab';
        return this._activeTab === TAB_ALL ? `${base} launcher__tab_active` : base;
    }

    get starredTabClass() {
        const base = 'launcher__tab';
        return this._activeTab === TAB_STARRED
            ? `${base} launcher__tab_active`
            : base;
    }

    get allAriaSelected() {
        return this._activeTab === TAB_ALL ? 'true' : 'false';
    }

    get starredAriaSelected() {
        return this._activeTab === TAB_STARRED ? 'true' : 'false';
    }

    /** Apps filtered by search + active tab. */
    get filteredApps() {
        const term = this._searchTerm.trim().toLowerCase();
        const isStarredTab = this._activeTab === TAB_STARRED;
        return (this.apps || []).filter((a) => {
            if (isStarredTab && !a.isStarred) return false;
            if (!term) return true;
            return (
                (a.label || '').toLowerCase().includes(term) ||
                (a.description || '').toLowerCase().includes(term)
            );
        });
    }

    /** All Items filtered by search; split into ~4 evenly-balanced columns. */
    get allItemsColumns() {
        const term = this._searchTerm.trim().toLowerCase();
        const filtered = (this.allItems || []).filter((item) => {
            if (!term) return true;
            return (
                (item.label || '').toLowerCase().includes(term) ||
                (item.description || '').toLowerCase().includes(term)
            );
        });
        const COLS = 4;
        const perCol = Math.ceil(filtered.length / COLS) || 1;
        const columns = [];
        for (let c = 0; c < COLS; c += 1) {
            const start = c * perCol;
            const slice = filtered.slice(start, start + perCol);
            if (slice.length) {
                columns.push({ key: `col-${c}`, items: slice });
            }
        }
        return columns;
    }

    handleBackdropClick(event) {
        // Only close when the click landed on the backdrop itself, not a child.
        if (event.target === event.currentTarget) {
            this._close();
        }
    }

    handleCloseClick() {
        this._close();
    }

    handleSearchInput(event) {
        this._searchTerm = event.target.value || '';
    }

    handleTabClick(event) {
        const tab = event.currentTarget.dataset.tab;
        if (tab === TAB_ALL || tab === TAB_STARRED) {
            this._activeTab = tab;
        }
    }

    handleAppSwitch(event) {
        // Child card already set bubbles+composed; close launcher on pick.
        this._close();
        // Let the event continue bubbling up to shell-app's onappswitch handler.
        // (no stopPropagation)
    }

    handleAllItemClick(event) {
        // Same close-on-click behaviour for an All Items link. href navigation
        // continues naturally because we don't preventDefault.
        this._close();
    }

    handleStar(event) {
        // Prototype-stub: log only. Persistence is a follow-up phase.
        event.stopPropagation();
    }
}
