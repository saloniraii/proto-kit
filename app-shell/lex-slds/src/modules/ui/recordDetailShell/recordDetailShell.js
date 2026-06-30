import { LightningElement, api } from 'lwc';

/**
 * Shared chrome for record-detail pages. Owns:
 *   - highlights panel (prop-driven, not slotted)
 *   - two-column body grid with responsive breakpoint
 *   - main-content card surface (radius, border, overflow)
 *   - sidebar column container
 *   - not-found state
 *
 * Consumers slot:
 *   - "main" — the record-tabs (or any main content)
 *   - "sidebar" — activity timeline, related lists, einstein, etc.
 *   - "not-found-actions" — optional override for the not-found CTA
 */
export default class RecordDetailShell extends LightningElement {
    @api breadcrumb;
    @api iconName;
    @api title;
    @api objectLabel;
    @api pinnedFields;
    @api isFollowing = false;
    @api hasRecord = false;
    @api notFoundLabel = 'Record not found';
    @api hideDetails = false;

    handleFollowToggle(event) {
        this.dispatchEvent(
            new CustomEvent('followtoggle', { detail: event.detail }),
        );
    }

    handleEdit(event) {
        this.dispatchEvent(new CustomEvent('edit', { detail: event.detail }));
    }

    handleAction(event) {
        this.dispatchEvent(new CustomEvent('action', { detail: event.detail }));
    }
}
