import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * List Page Scaffold — shared chrome for object list pages (Accounts,
 * Contacts, Leads, Opportunities, Cases, ...). Mirrors the ui-page-header +
 * lightning-datatable pattern used by page-contacts, extracted so per-
 * object list pages stay small (just config + data).
 *
 * @api iconName    : SLDS icon token (e.g. standard:account)
 * @api objectLabel : plural object name (e.g. "Accounts")
 * @api title       : list title (e.g. "All Accounts")
 * @api columns     : lightning-datatable columns config
 * @api rows        : raw list of records (must each have `id`)
 * @api detailPath  : logical path template with `:id` placeholder
 *                    (e.g. '/accounts/:id'); consumed by row-view action.
 * @api searchFields : array of field names to match on free-text search.
 *                     Defaults to ['name'].
 *
 * Row actions:
 *   view   → navigates to detailPath with row.id substituted
 *   edit   → dispatches `edit`  { id } (prototype: no-op at consumer level)
 *   delete → dispatches `delete` { id } (prototype: filters the row out locally)
 *
 * Search is client-side and case-insensitive across `searchFields`.
 */
export default class ListPageScaffold extends LightningElement {
    @api iconName = 'standard:default';
    @api objectLabel;
    @api title;
    @api columns = [];
    @api rows = [];
    @api detailPath;
    @api searchFields = ['name'];

    _searchTerm = '';
    _sortedBy;
    _sortedDirection = 'asc';
    _localRows = [];

    connectedCallback() {
        this._localRows = [...(this.rows || [])];
    }

    get filteredRows() {
        const term = this._searchTerm.trim().toLowerCase();
        if (!term) return this._localRows;
        const fields = this.searchFields?.length ? this.searchFields : ['name'];
        return this._localRows.filter((row) =>
            fields.some((f) => (row[f] || '').toString().toLowerCase().includes(term)),
        );
    }

    get sortedBy() { return this._sortedBy; }
    get sortedDirection() { return this._sortedDirection; }

    get metaText() {
        const count = this.filteredRows.length;
        const column = this.columns.find((c) => c.fieldName === this._sortedBy);
        const parts = [`${count} item${count === 1 ? '' : 's'}`];
        if (column?.label) parts.push(`Sorted by ${column.label}`);
        parts.push('Updated a few seconds ago');
        return parts.join(' · ');
    }

    handleSearchChange(event) {
        this._searchTerm = event.target.value || '';
    }

    handleSearchFromHeader(event) {
        this._searchTerm = event.detail?.value || '';
    }

    handleSort(event) {
        const { fieldName, sortDirection } = event.detail;
        const clone = [...this._localRows];
        clone.sort((a, b) => {
            let av = a[fieldName] ?? '';
            let bv = b[fieldName] ?? '';
            if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
            if (av < bv) return sortDirection === 'asc' ? -1 : 1;
            if (av > bv) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
        this._localRows = clone;
        this._sortedBy = fieldName;
        this._sortedDirection = sortDirection;
    }

    handleRowAction(event) {
        const action = event.detail.action;
        const row = event.detail.row;
        if (action.name === 'view' && this.detailPath) {
            navigate(this.detailPath.replace(':id', row.id));
        } else if (action.name === 'edit') {
            this.dispatchEvent(
                new CustomEvent('edit', { detail: { id: row.id }, bubbles: true, composed: true }),
            );
        } else if (action.name === 'delete') {
            this._localRows = this._localRows.filter((r) => r.id !== row.id);
            this.dispatchEvent(
                new CustomEvent('delete', { detail: { id: row.id }, bubbles: true, composed: true }),
            );
        }
    }

    handleNameClick(event) {
        // lightning-datatable's button cell emits `rowaction` with action.name
        // matching typeAttributes.name. Row-click navigation is handled there,
        // not via this handler.
    }
}
