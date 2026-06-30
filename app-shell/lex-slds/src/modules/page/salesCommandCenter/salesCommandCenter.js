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
const AGENT_TITLES = {
    'buyer-engagement-agent': 'Buyer Engagement Agent',
    'hunter-agent': 'Hunter Agent',
    'pipeline-management-agent': 'Pipeline Management Agent'
};

const VISUAL_PICKER_OPTIONS = [
    { value: 'active', metric: '19.5k', label: 'Active Conversations' },
    { value: 'blocked', metric: '14.2k', label: 'Blocked' },
    { value: 'flagged', metric: '8.7k', label: 'Flagged' },
    { value: 'escalations', metric: '3.1k', label: 'Escalations' },
    { value: 'errors', metric: '1.2k', label: 'Errors' }
];

const HUNTER_VISUAL_PICKER_OPTIONS = [
    { value: 'qualified-prospects', metric: '12.8k', label: 'Qualified Prospects' },
    { value: 'disqualified-prospects', metric: '4.3k', label: 'Disqualified Prospects' },
    { value: 'flex-credits-used', metric: '6.2k', label: 'Flex Credits Used' }
];

export default class SalesCommandCenter extends LightningElement {
  activeTab = 'monitor';
  currentAgentId = 'buyer-engagement-agent';
  selectedVisualPicker = 'blocked';
  columns = COLUMNS;
  rows = [];
  searchFields = SEARCH_FIELDS;
  _searchTerm = '';
  _sortedBy;
  _sortedDirection = 'asc';
  _localRows = [];
  inlineOverlayOpen = false;
  inlineOverlayMode = '';
  inlineOverlayRecord = null;
  overlayFilterStatusOptions = [
      { label: 'Any', value: '' },
      { label: 'Working Well', value: 'working-well' },
      { label: 'Needs Tuning', value: 'needs-tuning' },
      { label: 'Critical', value: 'critical' }
  ];

  get isOverviewActive() {
    return this.activeTab === 'overview';
  }

  get isMonitorActive() {
    return this.activeTab === 'monitor';
  }

  get overviewTabItemClass() {
    return `slds-tabs_default__item ${this.isOverviewActive ? 'slds-is-active' : ''}`;
  }

  get monitorTabItemClass() {
    return `slds-tabs_default__item ${this.isMonitorActive ? 'slds-is-active' : ''}`;
  }

  get overviewTabIndex() {
    return this.isOverviewActive ? '0' : '-1';
  }

  get monitorTabIndex() {
    return this.isMonitorActive ? '0' : '-1';
  }

  get currentAgentTitle() {
      return AGENT_TITLES[this.currentAgentId] || AGENT_TITLES['buyer-engagement-agent'];
  }

  get visualPickerOptions() {
      if (this.isHunterAgentActive) {
          return HUNTER_VISUAL_PICKER_OPTIONS;
      }
      return VISUAL_PICKER_OPTIONS;
  }

  get showKpis() {
      return this.isBuyerEngagementAgentActive || this.isHunterAgentActive;
  }

  get isBuyerEngagementAgentActive() {
      return this.currentAgentId === 'buyer-engagement-agent';
  }

  get isHunterAgentActive() {
      return this.currentAgentId === 'hunter-agent';
  }

  get isPipelineManagementAgentActive() {
      return this.currentAgentId === 'pipeline-management-agent';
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

  get isOverlayFilter() {
      return this.inlineOverlayOpen && this.inlineOverlayMode === 'filter';
  }

  get isOverlayActivity() {
      return this.inlineOverlayOpen && this.inlineOverlayMode === 'activity';
  }

  get isOverlayDetail() {
      return this.inlineOverlayOpen && this.inlineOverlayMode === 'detail';
  }

  get overlayTitle() {
      if (this.inlineOverlayMode === 'filter') return 'Filters';
      if (this.inlineOverlayMode === 'activity') return 'Activity';
      if (this.inlineOverlayMode === 'detail') return 'Details';
      return '';
  }

  get overlayRecord() {
      return this.inlineOverlayRecord || { id: '', name: '', company: '', owner: '' };
  }

  handleOpenFilterOverlay() {
      this.inlineOverlayMode = 'filter';
      this.inlineOverlayOpen = true;
  }

  handleOpenActivityOverlay(event) {
      const row = event.detail?.row;
      this.inlineOverlayMode = 'activity';
      this.inlineOverlayRecord = row || null;
      this.inlineOverlayOpen = true;
  }

  handleOpenDetailOverlay(event) {
      const row = event.detail?.row;
      this.inlineOverlayMode = 'detail';
      this.inlineOverlayRecord = row || null;
      this.inlineOverlayOpen = true;
  }

  handleCloseInlineOverlay() {
      this.inlineOverlayOpen = false;
      setTimeout(() => {
          if (!this.inlineOverlayOpen) {
              this.inlineOverlayMode = '';
              this.inlineOverlayRecord = null;
          }
      }, 200);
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

  handleAgentChange(event) {
      if (!event.detail?.name) {
          return;
      }
      if (event.detail.name === 'agent') {
          this.currentAgentId = event.detail.agentId || 'buyer-engagement-agent';
          return;
      }
      if (event.detail.name === 'visualPicker') {
          this.selectedVisualPicker = event.detail.value || this.selectedVisualPicker;
      }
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
