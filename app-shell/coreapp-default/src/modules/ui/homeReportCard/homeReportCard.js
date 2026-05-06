import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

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
 * @api listViewOptions   : combobox options [{label, value}]
 * @api listViewValue     : currently-selected list-view value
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
    @api illustrationUrl;
    @api emptyText;
    @api newButtonLabel = 'New';
    @api viewReportHref;
    @api asOfLabel;

    get hasIllustration() { return !!this.illustrationUrl; }
    get hasListView() { return (this.listViewOptions || []).length > 0; }
    get hasFooter() { return !!this.viewReportHref || !!this.asOfLabel; }

    handleListViewChange(event) {
        this.dispatchEvent(
            new CustomEvent('listviewchange', {
                detail: { value: event.detail.value },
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
}
