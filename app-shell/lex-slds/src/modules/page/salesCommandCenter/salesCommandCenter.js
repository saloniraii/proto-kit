import { LightningElement, api } from 'lwc';
import { getAllOpportunities } from 'data/opportunities';
import { getAllAccounts } from 'data/accounts';

const COLUMNS = [
    {
        label: 'Opportunity Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Account', fieldName: 'accountName', sortable: true },
    { label: 'Stage', fieldName: 'stage', sortable: true },
    {
        label: 'Amount',
        fieldName: 'amount',
        type: 'currency',
        typeAttributes: { currencyCode: 'USD' },
        sortable: true,
    },
    {
        label: 'Probability',
        fieldName: 'probability',
        type: 'percent',
        typeAttributes: { step: '1', maximumFractionDigits: '0' },
        cellAttributes: { alignment: 'left' },
        sortable: true,
    },
    { label: 'Close Date', fieldName: 'closeDate', sortable: true, type: 'date-local' },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Edit', name: 'edit' },
                { label: 'Delete', name: 'delete' },
            ],
        },
    },
];

const SEARCH_FIELDS = ['name', 'accountName', 'stage', 'owner'];

export default class SalesCommandCenter extends LightningElement {
  activeTab = 'monitor';
  columns = COLUMNS;
  rows = [];
  searchFields = SEARCH_FIELDS;
  _searchTerm = '';
  _sortedBy;
  _sortedDirection = 'asc';
  _localRows = [];

  get isOverviewActive() {
    return this.activeTab === 'overview';
  }

  get isMonitorActive() {
    return this.activeTab === 'monitor';
  }

  get overviewTabClass() {
    return `slds-tabs_default__link ${this.isOverviewActive ? 'slds-active' : ''}`;
  }

  get monitorTabClass() {
    return `slds-tabs_default__link ${this.isMonitorActive ? 'slds-active' : ''}`;
  }

  get filteredRows() {
      const term = this._searchTerm.trim().toLowerCase();
      if (!term) return this._localRows;
      return this._localRows.filter((row) =>
          SEARCH_FIELDS.some((f) => (row[f] || '').toString().toLowerCase().includes(term)),
      );
  }

  get sortedBy() {
      return this._sortedBy;
  }

  get sortedDirection() {
      return this._sortedDirection;
  }

  get metaText() {
      const count = this.filteredRows.length;
      const column = COLUMNS.find((c) => c.fieldName === this._sortedBy);
      const parts = [`${count} item${count === 1 ? '' : 's'}`];
      if (column?.label) parts.push(`Sorted by ${column.label}`);
      parts.push('Updated a few seconds ago');
      return parts.join(' · ');
  }

  handleOverviewClick(event) {
    event.preventDefault();
    this.activeTab = 'overview';
  }

  handleMonitorClick(event) {
    event.preventDefault();
    this.activeTab = 'monitor';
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
      if (action.name === 'view') {
          this.dispatchEvent(
              new CustomEvent('view', { detail: { id: row.id }, bubbles: true, composed: true }),
          );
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

  connectedCallback() {
      const accountsById = Object.fromEntries(
          getAllAccounts().map((a) => [a.id, a.name]),
      );
      this._localRows = getAllOpportunities().map((o) => ({
          ...o,
          accountName: accountsById[o.accountId] ?? '',
          probability: (o.probability ?? 0) / 100,
      }));
  }

}
