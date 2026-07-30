import { LightningElement, api, track } from 'lwc';

/**
 * SLDS entity lookup (grouped combobox) — a type-ahead record picker.
 *
 * The empty state is a *grouped combobox*: an object-type switcher (a small
 * picklist that scopes the search to one object) joined to a search input with
 * a results listbox. Typing filters the results live. Once a record is chosen
 * the control collapses to a single input showing the record's entity icon,
 * its name, and a clear (X) button — the SLDS `slds-has-selection` state.
 *
 * There is no Lightning Base Component for a type-ahead lookup (see the SLDS
 * `lookups` blueprint: "No direct Lightning Base Component"), so this hand-rolls
 * the blueprint — the one case AGENTS.md permits raw SLDS markup. The base
 * combobox/listbox/dropdown CSS ships in the loaded SLDS stylesheet.
 *
 * PORTAL: the open dropdown renders in this component's shadow but, while open,
 * its DOM node is moved to document.body and positioned with position:fixed
 * under its anchor. This is required inside lightning-modal-body, whose
 * overflow:auto would otherwise clip the dropdown. Because a node moved out of
 * the shadow root no longer receives LWC's delegated `onclick`, option clicks
 * are handled by a native click listener attached to the portaled node
 * (delegating via data-id / data-value). This mirrors mappingPopover, which
 * solves the same clipping problem for the mapping-status card.
 *
 * API:
 *   label        — field label
 *   placeholder  — search input placeholder
 *   object-types — [{ value, label, iconName }] scopes shown in the switcher
 *   records      — [{ id, name, meta, objectType, iconName }] the full pool
 *   selected     — optional initial selection { id, name, iconName, objectType }
 *
 * Emits:
 *   select — detail: the chosen record object
 *   clear  — no detail; selection removed
 */
const MAX_RESULTS = 8;

export default class EntityLookup extends LightningElement {
    @api label;
    @api placeholder = 'Search...';
    @api objectTypes = [];
    @api records = [];
    @api selected;

    @track _selection = null;
    @track _searchTerm = '';
    @track _isOpen = false;
    @track _switcherOpen = false;
    @track _activeTypeValue;

    _boundDocClick;
    _boundItemClick;
    _boundReposition;

    // Portal bookkeeping — the dropdown moved to <body>, where it lived before,
    // and which dropdown ('search' | 'switcher') is currently portaled.
    _portal = null;

    connectedCallback() {
        if (this.selected) {
            this._selection = { ...this.selected };
        }
        this._activeTypeValue = this.objectTypes.length
            ? this.objectTypes[0].value
            : null;
        this._boundDocClick = (e) => this._handleDocClick(e);
        this._boundItemClick = (e) => this._handlePortalClick(e);
        this._boundReposition = () => this._positionPortal();
        document.addEventListener('click', this._boundDocClick);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._boundDocClick);
        this._teardownPortal();
    }

    renderedCallback() {
        // Keep exactly the open dropdown portaled. Opening one closes the other
        // (see handlers), so at most one is open at a time.
        const wanted = this._isOpen ? 'search' : this._switcherOpen ? 'switcher' : null;
        if (!wanted) {
            this._teardownPortal();
            return;
        }
        if (this._portal && this._portal.kind !== wanted) {
            this._teardownPortal();
        }
        // If a portal exists, verify the node is still connected (LWC re-renders
        // can replace the shadow node). If detached, tear down and re-setup.
        if (this._portal && !this._portal.node.isConnected) {
            this._teardownPortal();
        }
        if (!this._portal) {
            this._setupPortal(wanted);
        }
        this._positionPortal();
    }

    // ---- Selection state --------------------------------------------------
    get hasSelection() {
        return !!this._selection;
    }

    get selectedName() {
        return this._selection ? this._selection.name : '';
    }

    get selectedIconName() {
        return this._selection ? this._selection.iconName : '';
    }

    // ---- Object-type switcher --------------------------------------------
    get activeType() {
        return (
            this.objectTypes.find((t) => t.value === this._activeTypeValue) ||
            this.objectTypes[0] ||
            {}
        );
    }

    get switcherIcon() {
        return this.activeType.iconName;
    }

    get activeTypeLabel() {
        return this.activeType.label || '';
    }

    get switcherAltText() {
        return `Filter search by: ${this.activeType.label || ''}`;
    }

    get switcherOpen() {
        return this._switcherOpen;
    }

    get switcherOptions() {
        return this.objectTypes.map((t) => ({
            ...t,
            isSelected: t.value === this._activeTypeValue
        }));
    }

    get switcherClass() {
        return this._switcherOpen
            ? 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open'
            : 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click';
    }

    // ---- Search combobox --------------------------------------------------
    get searchTerm() {
        return this._searchTerm;
    }

    get isOpen() {
        return this._isOpen;
    }

    get comboboxClass() {
        return this._isOpen
            ? 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open'
            : 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click';
    }

    get filteredRecords() {
        const term = this._searchTerm.trim().toLowerCase();
        return this.records
            .filter((r) => r.objectType === this._activeTypeValue)
            .filter((r) => !term || r.name.toLowerCase().includes(term))
            .slice(0, MAX_RESULTS);
    }

    get noResults() {
        return this._isOpen && this.filteredRecords.length === 0;
    }

    // ---- Handlers ---------------------------------------------------------
    handleInput(event) {
        this._searchTerm = event.target.value;
        this._switcherOpen = false;
        this._isOpen = true;
    }

    handleFocus() {
        this._switcherOpen = false;
        this._isOpen = true;
    }

    toggleSwitcher(event) {
        event.stopPropagation();
        this._isOpen = false;
        this._switcherOpen = !this._switcherOpen;
    }

    _selectRecord(id) {
        const record = this.records.find((r) => r.id === id);
        if (!record) return;
        // Restore the portaled node before the flags flip and LWC re-renders.
        this._teardownPortal();
        this._selection = { ...record };
        this._isOpen = false;
        this._searchTerm = '';
        this.dispatchEvent(new CustomEvent('select', { detail: { ...record } }));
    }

    _selectType(value) {
        this._teardownPortal();
        this._activeTypeValue = value;
        this._switcherOpen = false;
        this._searchTerm = '';
    }

    handleClear() {
        this._selection = null;
        this._searchTerm = '';
        this.dispatchEvent(new CustomEvent('clear'));
    }

    // Native delegated click on the portaled dropdown (LWC's onclick doesn't
    // fire once the node leaves the shadow root).
    _handlePortalClick(event) {
        const recordEl = event.target.closest('[data-id]');
        if (recordEl) {
            this._selectRecord(recordEl.dataset.id);
            return;
        }
        const typeEl = event.target.closest('[data-value]');
        if (typeEl) {
            this._selectType(typeEl.dataset.value);
        }
    }

    _handleDocClick(event) {
        if (!this._isOpen && !this._switcherOpen) return;
        const path = event.composedPath ? event.composedPath() : [];
        // Clicks inside the host (trigger/input) or inside the portaled dropdown
        // (now in <body>, so not part of the host's path) must not dismiss.
        // Test against the component's root element rather than `this`: the very
        // click that opens the dropdown (focus opens it, then this trailing
        // click bubbles here) must be recognized as internal, and matching a
        // concrete shadow node is reliable where the component-instance identity
        // is not guaranteed to appear in the composed path.
        const root = this.template.querySelector('.slds-form-element');
        if (root && path.includes(root)) return;
        if (this._portal && path.includes(this._portal.node)) return;
        this._teardownPortal();
        this._isOpen = false;
        this._switcherOpen = false;
    }

    // ---- Portal machinery -------------------------------------------------
    _setupPortal(kind) {
        const nodeSel = kind === 'search' ? '.c-lookup-dropdown' : '.c-lookup-switcher-dropdown';
        const anchorSel = kind === 'search' ? '.c-lookup-search' : '.c-lookup-switcher';
        const node = this.template.querySelector(nodeSel);
        const anchor = this.template.querySelector(anchorSel);
        if (!node || !anchor) {
            // Dropdown node not yet in DOM; will retry on next renderedCallback
            return;
        }
        const home = node.parentNode;
        const nextSibling = node.nextSibling;
        // Hide the node before moving to body to prevent flash at wrong position.
        // _positionPortal will reveal it after setting coordinates.
        node.style.visibility = 'hidden';
        document.body.appendChild(node);
        node.addEventListener('click', this._boundItemClick);
        this._portal = { kind, node, anchor, home, nextSibling };
        window.addEventListener('scroll', this._boundReposition, true);
        window.addEventListener('resize', this._boundReposition);
    }

    _teardownPortal() {
        const p = this._portal;
        if (!p) return;
        p.node.removeEventListener('click', this._boundItemClick);
        window.removeEventListener('scroll', this._boundReposition, true);
        window.removeEventListener('resize', this._boundReposition);
        // Clear inline styles so the node is clean when returned to shadow DOM.
        p.node.style.position = '';
        p.node.style.top = '';
        p.node.style.left = '';
        p.node.style.right = '';
        p.node.style.transform = '';
        p.node.style.float = '';
        p.node.style.display = '';
        p.node.style.width = '';
        p.node.style.minWidth = '';
        p.node.style.maxWidth = '';
        p.node.style.margin = '';
        p.node.style.zIndex = '';
        p.node.style.visibility = '';
        // Return the node to its shadow home before LWC removes the subtree.
        if (p.home) {
            p.home.insertBefore(p.node, p.nextSibling);
        }
        this._portal = null;
    }

    _positionPortal() {
        const p = this._portal;
        if (!p) return;
        const rect = p.anchor.getBoundingClientRect();
        const GAP = 2;
        const node = p.node;
        // Override SLDS dropdown base styles that might interfere with fixed positioning.
        node.style.position = 'fixed';
        node.style.top = `${rect.bottom + GAP}px`;
        node.style.left = `${rect.left}px`;
        node.style.right = 'auto';
        // Clear SLDS 2 base transform (left:50% + translateX(-50%)) so our px left wins.
        node.style.transform = 'none';
        node.style.float = 'none';
        // SLDS dropdowns may set margins; zero them out so our coordinates are exact.
        node.style.margin = '0';
        // When portaled to body, the dropdown loses its parent's .slds-is-open context,
        // so we must explicitly display it.
        node.style.display = 'block';
        // The search dropdown is fluid (100% of its container); pinned to <body>
        // it must be told the anchor's width. The switcher dropdown keeps its
        // intrinsic width.
        if (p.kind === 'search') {
            node.style.width = `${rect.width}px`;
            node.style.minWidth = `${rect.width}px`;
            node.style.maxWidth = `${rect.width}px`;
        }
        node.style.zIndex = '9001';
        // Reveal the node now that coordinates are set (was hidden in _setupPortal
        // to prevent flash at wrong position).
        node.style.visibility = 'visible';
    }
}
