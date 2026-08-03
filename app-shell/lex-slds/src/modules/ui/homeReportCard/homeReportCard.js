import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';
import { assetUrl } from 'data/assetUrl';

/**
 * Home Report Card — a single card on the Home grid. Mirrors
 * production's runtime_sales_easy:easyChart + reportPanelHeader +
 * easyChartFooter composite for the prototype:
 *
 *   ┌───────────────────────────────────────────────┐
 *   │ [icon] [list-view combobox]  [New ▼] [⋮]     │  ← header
 *   ├───────────────────────────────────────────────┤
 *   │                                               │
 *   │        <illustration>                         │
 *   │        <empty-state copy>                     │
 *   │                                               │
 *   ├───────────────────────────────────────────────┤
 *   │ View Report        As of today 8:35 AM  ⟳    │  ← footer
 *   └───────────────────────────────────────────────┘
 *
 * @api iconName          : SLDS icon token for the header circle
 * @api iconVariant       : SLDS variant ('success' / 'warning' / 'error' / 'inverse' / ...)
 * @api listViewOptions   : when non-empty, the header renders a search input.
 *                          Kept as the "list view" toggle for back-compat;
 *                          the values themselves aren't displayed.
 * @api listViewValue     : currently-selected list-view value (unused by the search UI)
 * @api searchLabel       : assistive label for the search input
 * @api searchPlaceholder : visible placeholder for the search input
 * @api illustrationUrl   : optional img src for the pastel illustration
 * @api emptyText         : copy shown under the illustration
 * @api newButtonLabel    : label for the "New" primary action (defaults to "New")
 * @api viewReportHref    : link target for "View Report" footer link
 * @api asOfLabel         : "As of today at 8:35 AM" formatted text
 */
export default class HomeReportCard extends LightningElement {
    @api iconName = 'standard:default';
    @api iconVariant;
    @api listViewOptions = [];
    @api listViewValue;
    @api searchLabel = 'Search';
    @api searchPlaceholder = 'Search...';
    @api illustrationUrl;
    @api emptyText;
    @api newButtonLabel = 'New';
    @api viewReportHref;
    @api asOfLabel;
    /** Optional data-table mode: when tableRows + tableColumns are provided,
     * the body renders <lightning-datatable> instead of the illustration. */
    @api tableRows;
    @api tableColumns;

    searchValue = '';

    get hasListView() { return (this.listViewOptions || []).length > 0; }
    get hasFooter() { return !!this.viewReportHref || !!this.asOfLabel; }
    get hasDataTable() {
        return Array.isArray(this.tableRows) && Array.isArray(this.tableColumns)
            && this.tableRows.length > 0 && this.tableColumns.length > 0;
    }

    /**
     * Empty-state body renders the canonical illustration when the tile
     * has no datatable. Production source:
     *   gitcore.soma.salesforce.com/core-2206/core-260-public ::
     *   core/ui-easy-components/webresources/emptyStates/HomeDigestEmpty.svg
     * referenced by runtime_sales_easy/homeDigestInternal/homeDigestInternal.js.
     * Per Phase 7 Decision A: vendor the canonical empty-state SVG only —
     * skip the per-tile bird/bee/heart variants from the core org capture
     * (those are org customizations, not SLDS canonical).
     */
    get hasIllustration() { return !this.hasDataTable; }
    get illustrationSrc() {
        // BASE_URL-resolve the incoming bare path (or the default) so it works in
        // dev (base "/") AND under a static sub-path (base "./"). data/assetUrl
        // strips any leading slash, so a hard-absolute value passed in is normalized.
        return assetUrl(this.illustrationUrl || 'images/illustrations/HomeDigestEmpty.svg');
    }

    handleSearchChange(event) {
        this.searchValue = event.detail.value;
        this.dispatchEvent(
            new CustomEvent('search', {
                detail: { value: this.searchValue },
                bubbles: true, composed: true,
            }),
        );
    }

    handleNew() {
        this.dispatchEvent(
            new CustomEvent('new', { bubbles: true, composed: true }),
        );
    }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('menuselect', {
                detail: { name: event.detail.value },
                bubbles: true, composed: true,
            }),
        );
    }

    handleRefresh() {
        this.dispatchEvent(
            new CustomEvent('refresh', { bubbles: true, composed: true }),
        );
    }

    handleViewReport(event) {
        if (!this.viewReportHref || this.viewReportHref === '#') return;
        event.preventDefault();
        navigate(this.viewReportHref);
    }

    /**
     * Render-friendly view of tableRows + tableColumns.
     *
     * Mirrors Figma node 3391:25735 (Suite Theme): a stripped-down 3-col
     * table with semibold dark headers, regular medium-grey cells, and
     * cells in columns flagged `type: 'url'` rendered as accent-blue links.
     * `<lightning-datatable>` ships heavy SLDS chrome (borders, sort caret,
     * checkbox column reservation) that fights the minimal design — this
     * hand-rolled table matches the Figma exactly.
     */
    get tableBody() {
        if (!this.hasDataTable) return [];
        return this.tableRows.map((row) => ({
            id: row.id,
            cells: this.tableColumns.map((col) => {
                const value = row[col.fieldName];
                const isLink = col.type === 'url';
                const href = isLink ? (row[col.typeAttributes?.href?.fieldName] || '#') : null;
                return {
                    key: `${row.id}:${col.fieldName}`,
                    value,
                    isLink,
                    href,
                    cellClass: isLink ? 'report-card__table-cell report-card__table-cell_link' : 'report-card__table-cell',
                };
            }),
        }));
    }

    handleTableLink(event) {
        const href = event.currentTarget.getAttribute('href');
        if (!href || href === '#') return;
        event.preventDefault();
        navigate(href);
    }
}
