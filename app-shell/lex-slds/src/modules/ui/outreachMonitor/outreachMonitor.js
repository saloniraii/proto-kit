import { LightningElement, api } from 'lwc';
import { getAllLeads } from 'data/leads';
import {
    DEFAULT_KPI_ID,
    DEFAULT_SUBKPI_ID,
    getMonitorKpis,
    assignMonitorSegments,
    filterByMonitorSegment
} from 'data/monitorKpis';

// lightning-datatable column config. Row numbers and the default
// checkbox column are enabled on the datatable itself (see the
// template), which puts row# first and the checkbox second before
// these data columns render. A trailing `type: 'action'` column
// exposes View / Edit / Delete row actions.
const LEAD_COLUMNS = [
    {
        label: 'Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: {
            label: { fieldName: 'name' },
            variant: 'base',
            name: 'view'
        }
    },
    { label: 'Company', fieldName: 'company', sortable: true },
    { label: 'Title', fieldName: 'title' },
    { label: 'Status', fieldName: 'status', sortable: true },
    { label: 'Rating', fieldName: 'rating', sortable: true },
    { label: 'Owner', fieldName: 'owner' },
    { label: 'Created', fieldName: 'createdDate', type: 'date-local', sortable: true },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Edit', name: 'edit' },
                { label: 'Approve', name: 'approve' },
                { label: 'Cancel Outreach', name: 'cancel-outreach' },
                { label: 'Delete', name: 'delete' }
            ]
        }
    }
];

/**
 * Outreach Monitor. Mirrors the production
 * `sales_einstein_sdr-kpi-panel` markup:
 *
 *   .kpiElementsWrapper      -> 4 top-level KPI tab buttons
 *     .kpiTabItem              (add .slds-is-active for the selected tab)
 *   .subKpiContainer         -> chip row showing sub-KPIs for the
 *                               currently-selected KPI tab
 *     .kpiItem                 (add .slds-is-active for the selected
 *                               sub-KPI; sub-KPI can also carry a warning
 *                               state that shows a warning icon in place
 *                               of the value)
 *   .om-meta-row             -> sort/filter meta text + row actions
 *
 * Selecting a KPI tab narrows the table to that KPI's slice of the
 * assigned records; selecting a sub-KPI narrows it further. The KPI
 * catalog and the record segmentation both live in `data/monitorKpis`,
 * which picks the catalog off `agent-id`: most agents share one, Buyer
 * Engagement has its own. Counts and KPI values are illustrative mock
 * data, not recomputed from the underlying rows.
 */

export default class OutreachMonitor extends LightningElement {
    /**
     * Toggle the sub-KPI value/warning render inside each chip
     * (the `<label> · <count>` right-hand side). When `true`,
     * chips render as just the label: no divider, no count,
     * no warning icon. Default `false` keeps the counts visible.
     */
    @api hideSubKpiValues = false;

    /**
     * When true, hide the built-in leads datatable and render the
     * default slot instead (agent-specific tables from the parent).
     * KPI tabs, sub-KPI chips, and the meta row still render.
     */
    @api hideDefaultTable = false;

    /**
     * Agent the Monitor tab is showing. Only picks the KPI catalog:
     * Buyer Engagement slices its book differently from everyone else.
     */
    @api
    get agentId() {
        return this._agentId;
    }
    set agentId(value) {
        if (value === this._agentId) return;
        this._agentId = value;
        this._adoptCatalog();
    }

    _agentId;
    _kpis = getMonitorKpis();
    _connected = false;
    _selectedKpiId = DEFAULT_KPI_ID;
    _selectedSubKpiId = DEFAULT_SUBKPI_ID;
    _allLeads = assignMonitorSegments(getAllLeads());
    _sortedBy;
    _sortedDirection = 'asc';
    _hiddenIds = new Set();
    _visibleLeads = [];

    // Columns for <lightning-datatable> (defined at module scope).
    leadColumns = LEAD_COLUMNS;

    connectedCallback() {
        this._connected = true;
        this._refreshVisibleLeads();
        this._dispatchKpiChange();
    }

    /**
     * Swap in the catalog for the current agent. A pill can move buckets
     * between catalogs (Total Qualified sits under Active Outreach for
     * Buyer Engagement and under Completed Outreach elsewhere), so a
     * selection the new catalog does not offer is dropped rather than
     * left to filter the table down to nothing.
     */
    _adoptCatalog() {
        this._kpis = getMonitorKpis(this._agentId);
        const kpi = this._kpis.find((k) => k.id === this._selectedKpiId);
        const offered = (kpi?.subKpis || []).some(
            (sub) => sub.id === this._selectedSubKpiId
        );
        if (!offered) {
            this._selectedSubKpiId = null;
        }
        this._allLeads = assignMonitorSegments(getAllLeads(), this._kpis);
        if (this._connected) {
            this._refreshVisibleLeads();
            this._dispatchKpiChange();
        }
    }

    get showSubKpiValues() {
        // Inverted for template readability (`lwc:if={showSubKpiValues}`
        // reads better than `lwc:if={!hideSubKpiValues}`).
        return !this.hideSubKpiValues;
    }

    get sortedBy() {
        return this._sortedBy;
    }

    get sortedDirection() {
        return this._sortedDirection;
    }

    get selectedKpi() {
        return (
            this._kpis.find((k) => k.id === this._selectedKpiId) || this._kpis[0]
        );
    }

    get selectedSubKpi() {
        return (this.selectedKpi.subKpis || []).find(
            (c) => c.id === this._selectedSubKpiId
        );
    }

    get kpiTabs() {
        return this._kpis.map((kpi) => {
            const isSelected = kpi.id === this._selectedKpiId;
            return {
                ...kpi,
                isSelected,
                tabClass: isSelected
                    ? 'slds-col slds-has-flexi-truncate slds-button slds-button_neutral kpiTabItem slds-is-active'
                    : 'slds-col slds-has-flexi-truncate slds-button slds-button_neutral kpiTabItem'
            };
        });
    }

    get hasSubKpis() {
        return (this.selectedKpi.subKpis || []).length > 0;
    }

    get subKpis() {
        const subs = this.selectedKpi.subKpis || [];
        return subs.map((sub) => {
            // A catch-all pill stands for "nothing narrowed", so it draws
            // active while `_selectedSubKpiId` is null. Otherwise a lone
            // catch-all would sit there unselected and read as a filter
            // the user still had to apply.
            const isSelected = this._selectedSubKpiId
                ? sub.id === this._selectedSubKpiId
                : Boolean(sub.isCatchAll);
            return {
                ...sub,
                isSelected,
                showValue: !sub.hasWarning,
                itemClass: isSelected
                    ? 'kpiItem slds-button slds-button_neutral slds-is-active'
                    : 'kpiItem slds-button slds-button_neutral'
            };
        });
    }

    get filteredLeads() {
        return this._visibleLeads;
    }

    /**
     * Recomputed on selection / sort / delete instead of from a getter.
     * `filteredLeads` feeds the datatable, `hasLeads`, and `metaText`, so
     * a computing getter ran the whole filter and sort several times per
     * render and handed the datatable a new array identity each time,
     * forcing it to re-normalize every cell.
     */
    _refreshVisibleLeads() {
        let rows = filterByMonitorSegment(
            this._allLeads,
            this._selectedKpiId,
            this._selectedSubKpiId
        ).filter((r) => !this._hiddenIds.has(r.id));
        if (this._sortedBy) {
            const field = this._sortedBy;
            const dir = this._sortedDirection === 'asc' ? 1 : -1;
            rows = [...rows].sort((a, b) => {
                let av = a[field] ?? '';
                let bv = b[field] ?? '';
                if (typeof av === 'string') {
                    av = av.toLowerCase();
                    bv = bv.toLowerCase();
                }
                if (av < bv) return -1 * dir;
                if (av > bv) return 1 * dir;
                return 0;
            });
        }
        this._visibleLeads = rows;
    }

    get filteredLeadsCount() {
        return this._visibleLeads.length;
    }

    get hasLeads() {
        return this.filteredLeadsCount > 0;
    }

    // "0 items · Sorted by Last Outreach · Filtered by Agent Assigned
    // Date, Me, <SubKpiLabel>". The final filter facet reflects the
    // currently-active sub-KPI so the meta row stays in sync with the
    // chip selection.
    get metaText() {
        const count = this.filteredLeadsCount;
        const noun = count === 1 ? 'item' : 'items';
        const sub = this.selectedSubKpi;
        const facet = sub ? sub.label : this.selectedKpi.label;
        return `${count} ${noun} · Sorted by Last Outreach · Filtered by Agent Assigned Date, Me, ${facet}`;
    }

    handleKpiSelect(event) {
        const id = event.currentTarget?.dataset?.id;
        if (!id || id === this._selectedKpiId) return;
        this._selectedKpiId = id;
        // Reset chip selection when swapping KPIs; the previous chip
        // may not exist under the new KPI's sub-KPI set.
        this._selectedSubKpiId = null;
        this._refreshVisibleLeads();
        this._dispatchKpiChange();
    }

    handleSubKpiSelect(event) {
        const id = event.currentTarget?.dataset?.id;
        if (!id) return;
        const sub = (this.selectedKpi.subKpis || []).find((s) => s.id === id);
        // Clicking the already-active chip clears the filter, and a
        // catch-all chip *is* the cleared state, so it clears too.
        this._selectedSubKpiId =
            sub?.isCatchAll || this._selectedSubKpiId === id ? null : id;
        this._refreshVisibleLeads();
        this._dispatchKpiChange();
    }

    _dispatchKpiChange() {
        this.dispatchEvent(
            new CustomEvent('kpichange', {
                detail: {
                    kpiId: this._selectedKpiId,
                    subKpiId: this._selectedSubKpiId
                },
                bubbles: true,
                composed: true
            })
        );
    }

    handleSort(event) {
        this._sortedBy = event.detail.fieldName;
        this._sortedDirection = event.detail.sortDirection;
        this._refreshVisibleLeads();
    }

    handleRowAction(event) {
        const action = event.detail.action;
        const row = event.detail.row;
        if (!action || !row) return;
        if (action.name === 'delete') {
            const next = new Set(this._hiddenIds);
            next.add(row.id);
            this._hiddenIds = next;
            this._refreshVisibleLeads();
        }
        // Other actions (view / edit / approve / cancel-outreach) are
        // decorative in the prototype; wire real handlers here when
        // needed.
    }
}
