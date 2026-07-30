import { LightningElement, api, track } from 'lwc';
import { getContactByName } from 'data/contacts';
import { assetUrl } from 'data/assetUrl';
import { linkHref } from '../../../router';

/**
 * Per-mode default column widths (px), keyed by column key. These are the
 * starting widths for each tab; the user can drag-resize any column at
 * runtime and the result is persisted to localStorage per mode. The
 * Collections-only `select` (checkbox) column is intentionally absent — it
 * is a fixed 42px in CSS and is not resizable.
 */
const DEFAULT_WIDTHS = {
    upcoming: {
        num: 48, type: 70, date: 180, call: 300, related: 250,
        participants: 340, record: 152, action: 56
    },
    recorded: {
        num: 48, type: 70, date: 200, call: 200, related: 200,
        participants: 200, context: 250, duration: 110, action: 56
    },
    collections: {
        num: 48, type: 70, date: 180, call: 234, related: 234,
        participants: 180, duration: 100, action: 56
    }
};

/** Smallest a column can be dragged to. */
const MIN_COL_WIDTH = 48;

/** localStorage namespace for persisted per-mode column widths. */
const LS_PREFIX = 'proto-kit:callLibraryTable:widths:';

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
 *   collections → leading checkbox column + Duration column
 *
 * Column widths are data-driven per mode (see DEFAULT_WIDTHS) and applied
 * imperatively in renderedCallback — LWC blocks dynamic inline `style`
 * bindings, so each <th> carries a data-col-key and we set el.style.width
 * from the reactive columnWidths map (same pattern as participantAvatarStack).
 */
export default class CallLibraryTable extends LightningElement {
    @api rows = [];
    @api mode = 'upcoming';

    /** Empty-state copy. When rows is empty the table swaps its body for an
     *  illustration + this heading/body. The parent varies the wording by the
     *  active filter (e.g. "wide open schedule" vs. an all-caught-up message). */
    @api emptyHeading = 'Nothing here yet';
    @api emptyBody = '';

    /** Per-row toggle state, keyed by row.id. Persists across filter changes
     *  so toggling a row in one KPI view, then switching views and back,
     *  preserves the user's choice. Only used in 'upcoming' mode. */
    @track _rowState = {};

    /** Live column widths (px), keyed by column key. Seeded from
     *  DEFAULT_WIDTHS[mode] merged over any persisted widths. */
    @track columnWidths = {};

    /** Transient drag state during a resize; null when not resizing. */
    _resize = null;

    connectedCallback() {
        const defaults = DEFAULT_WIDTHS[this.mode] || {};
        // Persisted widths win, but merge over defaults so a column added
        // after the user last saved still gets a sensible starting width.
        this.columnWidths = { ...defaults, ...this._loadPersistedWidths() };
    }

    renderedCallback() {
        this.template.querySelectorAll('th[data-col-key]').forEach((el) => {
            const w = this.columnWidths[el.dataset.colKey];
            if (w) {
                el.style.width = `${w}px`;
            }
        });
    }

    _loadPersistedWidths() {
        try {
            const raw = localStorage.getItem(LS_PREFIX + this.mode);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    }

    _persistWidths() {
        try {
            localStorage.setItem(LS_PREFIX + this.mode, JSON.stringify(this.columnWidths));
        } catch {
            /* ignore — persistence is best-effort */
        }
    }

    // Drag-to-resize uses Pointer Events with pointer capture: on pointerdown
    // the resizer element captures the pointer, so every subsequent pointermove
    // / pointerup routes back to the declarative handlers on that same element.
    // This avoids document-level listeners, which don't drive reliably inside
    // LWC's synthetic shadow DOM.
    //
    // The live width is written straight to the <th> element's style during the
    // drag rather than through columnWidths reactivity: columnWidths is never
    // read in the template (widths are applied imperatively), so mutating it
    // schedules no re-render and renderedCallback would never re-run mid-drag.
    handleResizeStart(event) {
        // Block text selection / native column-drag during the resize.
        event.preventDefault();
        const key = event.currentTarget.dataset.colKey;
        if (!key) return;
        const th = this.template.querySelector(`th[data-col-key="${key}"]`);
        this._resize = {
            key,
            th,
            startX: event.clientX,
            startWidth: this.columnWidths[key] || (th && th.offsetWidth) || MIN_COL_WIDTH
        };
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    handleResizeMove(event) {
        if (!this._resize) return;
        const delta = event.clientX - this._resize.startX;
        const next = Math.max(MIN_COL_WIDTH, this._resize.startWidth + delta);
        this.columnWidths[this._resize.key] = next;
        // Apply straight to the DOM — table-layout:fixed makes the <th> width
        // govern the whole column, so body cells follow automatically.
        if (this._resize.th) {
            this._resize.th.style.width = `${next}px`;
        }
    }

    handleResizeEnd(event) {
        if (!this._resize) return;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
        this._resize = null;
        this._persistWidths();
    }

    /** No rows to render — show the empty state instead of the table body. */
    get isEmpty() {
        return !this.rows || this.rows.length === 0;
    }

    get hasRows() {
        return !this.isEmpty;
    }

    /** Empty-state illustration (flag/mountain/cloud), BASE_URL-resolved. */
    get emptyIllustrationSrc() {
        return assetUrl('images/illustrations/CallLibraryEmptyState.svg');
    }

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

    /**
     * Resolve an attendee to its Contact record so the popover can link to the
     * contact detail page. External attendees match a real Contact (added in
     * data/contacts.js) and get a logical `contactPath` + prefixed `contactHref`.
     * Internal attendees (sales-team Users) have no Contact record, so they get
     * a null path — the popover renders them link-styled but non-navigating.
     */
    _withContactLink(attendee) {
        const contact = getContactByName(attendee.name);
        const contactPath = contact ? `/contacts/${contact.id}` : null;
        return {
            ...attendee,
            contactId: contact ? contact.id : null,
            contactPath,
            contactHref: contactPath ? linkHref(contactPath) : null
        };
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
            const externalAttendees = participantsArr
                .filter((p) => p.isExternal === true)
                .map((p) => this._withContactLink(p));
            const internalAttendees = participantsArr
                .filter((p) => p.isExternal !== true)
                .map((p) => this._withContactLink(p));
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
                // Related To flags: needsMapping → no CRM record mapped (badge);
                // mappingUncertain → a record is mapped but low-confidence (warning icon).
                needsMapping: row.needsMapping === true,
                mappingUncertain: row.mappingUncertain === true,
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
