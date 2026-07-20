import { LightningElement, api } from 'lwc';

/**
 * Attendee popover — inline trigger text with a hover/focus popover showing
 * internal and external attendees grouped by section.
 *
 * Opens on hover + keyboard focus; closes on mouseleave/focusout (with grace
 * delay), Esc, close button click, and outside click.
 */
export default class AttendeePopover extends LightningElement {
    @api summary = '';
    @api internalAttendees = [];
    @api externalAttendees = [];

    _isOpen = false;
    _graceDismissTimeout;
    _boundDocClick;

    connectedCallback() {
        this._boundDocClick = (e) => this._handleDocumentClick(e);
        document.addEventListener('click', this._boundDocClick);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._boundDocClick);
        this._clearGraceDismiss();
    }

    get isOpen() {
        return this._isOpen;
    }

    get popoverClass() {
        return 'slds-popover slds-nubbin_left-top';
    }

    get hasInternalAttendees() {
        return this.internalAttendees && this.internalAttendees.length > 0;
    }

    get hasExternalAttendees() {
        return this.externalAttendees && this.externalAttendees.length > 0;
    }

    handleTriggerMouseEnter() {
        this._clearGraceDismiss();
        this._isOpen = true;
    }

    handleTriggerFocusIn() {
        this._clearGraceDismiss();
        this._isOpen = true;
    }

    handleHostMouseLeave() {
        this._startGraceDismiss();
    }

    handleHostFocusOut() {
        this._startGraceDismiss();
    }

    handleKeydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            this._isOpen = false;
        }
    }

    handleClose(event) {
        event.stopPropagation();
        this._isOpen = false;
    }

    _handleDocumentClick(event) {
        if (!this._isOpen) return;
        const path = event.composedPath ? event.composedPath() : [];
        if (!path.includes(this)) {
            this._isOpen = false;
        }
    }

    _startGraceDismiss() {
        this._clearGraceDismiss();
        this._graceDismissTimeout = setTimeout(() => {
            this._isOpen = false;
        }, 150);
    }

    _clearGraceDismiss() {
        if (this._graceDismissTimeout) {
            clearTimeout(this._graceDismissTimeout);
            this._graceDismissTimeout = null;
        }
    }
}
