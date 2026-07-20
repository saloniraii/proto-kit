import { LightningElement, api, track } from 'lwc';

/**
 * Hand-rolled SLDS data table for the Call Library.
 *
 * This stays a hand-rolled `<table class="slds-table">` rather than
 * `lightning-datatable` because the cells host custom components
 * (ui-cell-toggle, ui-attendee-popover) and a per-row action menu
 * that a standard datatable column type can't render.
 *
 * Three modes drive which columns show:
 *   upcoming    → Record + Visible to Team toggle columns
 *   recorded    → Context + Duration columns
 *   collections → Duration column
 */
export default class CallLibraryTable extends LightningElement {
    @api rows = [];
    @api mode = 'upcoming';

    /** Per-row toggle state, keyed by row.id. Persists across filter changes
     *  so toggling a row in one KPI view, then switching views and back,
     *  preserves the user's choice. Only used in 'upcoming' mode. */
    @track _rowState = {};

    get isUpcomingMode() {
        return this.mode === 'upcoming';
    }

    get isRecordedMode() {
        return this.mode === 'recorded';
    }

    get isCollectionsMode() {
        return this.mode === 'collections';
    }

    /** Duration column shows for both Recorded and Collections views. */
    get showsDurationCol() {
        return this.isRecordedMode || this.isCollectionsMode;
    }

    get tableAriaLabel() {
        if (this.isRecordedMode) return 'Recorded Calls';
        if (this.isCollectionsMode) return 'Collection Calls';
        return 'Upcoming Calls';
    }

    get participantsColumnLabel() {
        return this.isUpcomingMode ? 'Invitees' : 'Participants';
    }

    get rowActions() {
        if (this.isCollectionsMode) {
            return [
                { value: 'edit-mapping', label: 'Edit Mapping Relation' },
                { value: 'remove-from-collection', label: 'Remove from collection' }
            ];
        }
        return [
            { value: 'prepare', label: 'Prepare' },
            { value: 'add-bot', label: 'Add Bot' }
        ];
    }

    get rowsWithComputed() {
        return this.rows.map((row, i) => {
            const state = this._rowState[row.id] || {};
            // Initial values come from the data file; once the user touches a toggle
            // the local _rowState entry takes over for that row.
            const recordOn = 'recordOn' in state
                ? state.recordOn
                : row.record === 'on';
            const visibleOn = 'visibleOn' in state
                ? state.visibleOn
                : !!row.visibleToTeam;

            const participantsArr = row.participants || [];
            const externalAttendees = participantsArr.filter((p) => p.isExternal === true);
            const internalAttendees = participantsArr.filter((p) => p.isExternal !== true);
            const firstExternalName = externalAttendees.length > 0
                ? externalAttendees[0].name
                : participantsArr.length > 0 ? participantsArr[0].name : '';
            const otherCount = participantsArr.length - 1;
            let attendeeSummary = firstExternalName;
            if (otherCount === 1) {
                attendeeSummary = `${firstExternalName} + 1 other`;
            } else if (otherCount > 1) {
                attendeeSummary = `${firstExternalName} + ${otherCount} others`;
            }

            return {
                ...row,
                rowNumber: i + 1,
                isVideo: row.type === 'video',
                isPhone: row.type === 'phone',
                relatedToLabel: row.relatedTo ? row.relatedTo.label : '',
                participantsArr,
                overflowCount: row.overflow || 0,
                externalAttendees,
                internalAttendees,
                firstExternalName,
                otherCount,
                attendeeSummary,
                recordOn,
                visibleOn,
                visibleDisabled: !recordOn
            };
        });
    }

    handleRecordChange(event) {
        const id = event.target.dataset.rowId;
        const checked = event.detail.checked;
        const prev = this._rowState[id] || {};
        // When Record is toggled off, force Visible off too (and it'll render disabled).
        const visibleOn = checked ? prev.visibleOn ?? false : false;
        this._rowState = {
            ...this._rowState,
            [id]: { ...prev, recordOn: checked, visibleOn }
        };
    }

    handleVisibleChange(event) {
        const id = event.target.dataset.rowId;
        const checked = event.detail.checked;
        const prev = this._rowState[id] || {};
        this._rowState = {
            ...this._rowState,
            [id]: { ...prev, visibleOn: checked }
        };
    }

    handleRowAction(event) {
        const id = event.target.dataset.rowId;
        const action = event.detail.value;
        // eslint-disable-next-line no-console
        console.log(`Row ${id} action selected:`, action);
    }
}
