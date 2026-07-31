import { LightningElement, api } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import ReviewMappingModal from 'ui/reviewMappingModal';
import ObjectMappingFlowModal from 'ui/objectMappingFlowModal';
import ConfigureRecordPagesModal from 'ui/configureRecordPagesModal';
import ConfigurePartnerConnectionModal from 'ui/configurePartnerConnectionModal';
import PartnerConnectionEditModal from 'ui/partnerConnectionEditModal';
import PartnerConnectionDeleteModal from 'ui/partnerConnectionDeleteModal';

/**
 * Manage Partner Connections — collapsible table showing the partners
 * currently connected to this org. Rendered as a sibling of the
 * "Complete the Required Steps" section on the Partner Connect feature
 * page. Static-authored sample data (four rows) mirrors the reference
 * screenshot Completed-the-required-steps.png at /Users/abrar/Projects/loom.
 *
 * Rows fall into two buckets:
 *
 *   • demo rows — CONNECTIONS below, always 'Completed'. Represent the
 *     historical connections the org already has.
 *   • session rows — passed in via additionalConnections when the user
 *     saves the Setup New Connection modal from the Map Partner's
 *     Account step. Start life in 'In Process' status; flip to
 *     'Completed' once the user completes the Review Mapping flow.
 */

// Manage Partner Connections starts empty by default. Rows only enter
// the table when the user saves the "Setup New Connection" modal on
// the Map Partner's Account step — those rows come in via the parent's
// additionalConnections @api.
const CONNECTIONS = [];

export default class PartnerConnections extends LightningElement {
    @api sortLabel = 'Sorted by Partner Name';

    /** Extra rows the parent has appended during this session — typically
     *  the result of the user saving the "Setup New Connection" modal on
     *  the Map Partner's Account step. Prepended above the static demo
     *  rows so the newest entry lands at the top of the table. */
    @api additionalConnections = [];

    _expanded = true;

    // Row ids the user has completed the Review Mapping flow for during
    // this session. Rebuilt via reassignment so LWC picks up the change.
    _reviewedIds = new Set();

    // Row ids for which the user picked Shadow Copy mode in the Review
    // Mapping modal — drives whether the Record Pages column shows the
    // "Configure" link (shadow) vs. blank (direct sync / non-Salesforce).
    _shadowIds = new Set();

    // Per-row edits applied via the 3-dot Edit action. Keyed by row id;
    // shallow-merged into the row on every render.
    _rowEdits = {};

    // Row ids removed via the 3-dot Delete action.
    _deletedIds = new Set();

    // Row ids the user has confirmed delete on but not yet refreshed —
    // status badge flips to "Deletion in Progress"; row stays visible
    // until the next Refresh click.
    _pendingDeleteIds = new Set();

    // Which row's action menu is currently open (empty = none).
    _menuOpenId = '';

    _onDocClick = null;

    get isExpanded() {
        return this._expanded;
    }

    get chevronIcon() {
        return this._expanded ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get connections() {
        const extras = Array.isArray(this.additionalConnections)
            ? this.additionalConnections
            : [];
        const combined = [...extras, ...CONNECTIONS]
            .filter((r) => !this._deletedIds.has(r.id))
            .map((r) => ({ ...r, ...(this._rowEdits[r.id] || {}) }));
        return combined.map((row, i) => {
            const isPendingDelete = this._pendingDeleteIds.has(row.id);
            let status;
            if (isPendingDelete) {
                status = 'Deletion in Progress';
            } else if (this._reviewedIds.has(row.id)) {
                status = 'Completed';
            } else {
                status = row.status;
            }
            const isInProcess = status === 'In Process';
            const isShadow = this._shadowIds.has(row.id);
            let statusClass = 'pc-conn__status';
            if (isPendingDelete) {
                statusClass = 'pc-conn__status pc-conn__status_deletion';
            } else if (isInProcess) {
                statusClass = 'pc-conn__status pc-conn__status_in-process';
            }
            return {
                ...row,
                index: i + 1,
                status,
                statusClass,
                recordPagesIsLink: isShadow,
                recordPagesLabel: isShadow ? 'Configure' : '',
                isMenuOpen: this._menuOpenId === row.id,
            };
        });
    }

    get itemCount() {
        return `${this.connections.length} Items`;
    }

    get isEmpty() {
        return this.connections.length === 0;
    }

    handleToggle() {
        this._expanded = !this._expanded;
    }

    connectedCallback() {
        // Close the row-actions menu when the user clicks anywhere
        // outside the table. Registered once per mount and torn down
        // in disconnectedCallback.
        this._onDocClick = (event) => {
            if (!this._menuOpenId) return;
            const path = event.composedPath ? event.composedPath() : [];
            const host = this.template.host || this;
            if (path.includes(host)) return;
            this._menuOpenId = '';
        };
        document.addEventListener('click', this._onDocClick, true);
    }

    disconnectedCallback() {
        if (this._onDocClick) {
            document.removeEventListener('click', this._onDocClick, true);
            this._onDocClick = null;
        }
    }

    handleRowMenuClick(event) {
        event.preventDefault();
        event.stopPropagation();
        const rowId = event.currentTarget?.dataset?.rowId;
        if (!rowId) return;
        this._menuOpenId = this._menuOpenId === rowId ? '' : rowId;
    }

    async handleEditRow(event) {
        event.preventDefault();
        event.stopPropagation();
        const rowId = event.currentTarget?.dataset?.rowId;
        this._menuOpenId = '';
        if (!rowId) return;
        const row = this.connections.find((r) => r.id === rowId);
        if (!row) return;
        const result = await PartnerConnectionEditModal.open({
            size: 'small',
            label: 'Edit Partner Connection',
            initialName: row.name,
            initialPartnerCrm: row.partnerCrm,
        });
        if (!result || result.action !== 'save') return;
        this._rowEdits = {
            ...this._rowEdits,
            [rowId]: {
                ...(this._rowEdits[rowId] || {}),
                name: result.data.name,
                partnerCrm: result.data.partnerCrm,
            },
        };
    }

    async handleDeleteRow(event) {
        event.preventDefault();
        event.stopPropagation();
        const rowId = event.currentTarget?.dataset?.rowId;
        this._menuOpenId = '';
        if (!rowId) return;
        const row = this.connections.find((r) => r.id === rowId);
        if (!row) return;
        const result = await PartnerConnectionDeleteModal.open({
            size: 'small',
            label: 'Delete Partner Connection',
            partnerName: row.name,
        });
        if (!result || result.action !== 'confirm') return;
        this._pendingDeleteIds = new Set(this._pendingDeleteIds).add(rowId);
    }

    handleRefresh(event) {
        event?.preventDefault?.();
        if (!this._pendingDeleteIds.size) return;
        const nextDeleted = new Set(this._deletedIds);
        this._pendingDeleteIds.forEach((id) => nextDeleted.add(id));
        this._deletedIds = nextDeleted;
        this._pendingDeleteIds = new Set();
    }

    async handleConfigureClick(event) {
        event.preventDefault();
        await ConfigureRecordPagesModal.open({
            size: 'large',
            label: 'Configure Lightning Record Pages for Partner Connect (Beta)',
        });
    }

    async handleMappingClick(event) {
        event.preventDefault();
        const rowId = event.currentTarget?.dataset?.rowId;
        if (!rowId) return;
        const partnerCrm = event.currentTarget?.dataset?.partnerCrm || '';
        const partnerCrmLower = partnerCrm.toLowerCase();
        const isSalesforce = partnerCrmLower === 'salesforce';
        const isConfigurablePartner =
            partnerCrmLower === 'freshsales' || partnerCrmLower === 'pipedrive';

        // Freshsales / Pipedrive get the Configure Partner Connection
        // modal first — their review-mapping flow is different (no
        // predefined mappings; user creates a flow in Flow Builder).
        // If the user proceeds to Create Flow, chain into the standard
        // Direct Sync Object Mapping Flow. Any other resolution ends
        // the interaction without flipping the row to Completed.
        if (isConfigurablePartner) {
            const configResult = await ConfigurePartnerConnectionModal.open({
                size: 'large',
                label: 'Configure Partner Connection',
                partnerCrm,
            });
            if (!configResult) return;
            if (configResult.action === 'done') {
                if (!this._reviewedIds.has(rowId)) {
                    this._reviewedIds = new Set(this._reviewedIds).add(rowId);
                }
                return;
            }
            if (configResult.action === 'createFlow') {
                if (!this._reviewedIds.has(rowId)) {
                    this._reviewedIds = new Set(this._reviewedIds).add(rowId);
                }
                const route = getCurrentRoute();
                const featureId = route?.params?.id;
                if (featureId) {
                    navigate(
                        `/salesforce-go/feature/${featureId}/partner-connect/flow-builder`,
                    );
                }
                return;
            }
            return;
        }

        // Only Salesforce partner CRMs get the Review Mapping modal
        // (choice between Shadow Copy and Direct Sync). For any other
        // CRM the flow is always Direct Sync (3 steps).
        let mode = 'direct';
        if (isSalesforce) {
            const reviewResult = await ReviewMappingModal.open({
                size: 'medium',
                label: 'Start Mapping Objects and Fields',
            });
            if (!reviewResult || reviewResult.action !== 'next') return;
            mode = reviewResult.mode;
        }

        const flowResult = await ObjectMappingFlowModal.open({
            size: 'large',
            label: 'Object and Field Mapping',
            mode,
        });
        if (!flowResult) return;

        // Shadow mode's terminal step chains into the Configure Record
        // Pages modal — same modal as the standalone "Configure" link
        // in the Record Pages column.
        if (flowResult.action === 'openConfigure') {
            await ConfigureRecordPagesModal.open({
                size: 'large',
                label: 'Configure Lightning Record Pages for Partner Connect (Beta)',
            });
        } else if (flowResult.action !== 'complete') {
            return;
        }

        // Terminal step reached — flip the row to Completed.
        if (!this._reviewedIds.has(rowId)) {
            this._reviewedIds = new Set(this._reviewedIds).add(rowId);
        }

        // Track shadow selection so the Record Pages column reveals the
        // "Configure" link only for shadow-mode Salesforce rows.
        if (isSalesforce && mode === 'shadow' && !this._shadowIds.has(rowId)) {
            this._shadowIds = new Set(this._shadowIds).add(rowId);
        }
    }
}
