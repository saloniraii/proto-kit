import { LightningElement, api } from 'lwc';

/**
 * Next Outreach datatable cell: channel icon + relative date, and
 * optionally a High/Low priority pill with a Pending Outreach popover.
 */
export default class NextOutreachCell extends LightningElement {
    @api iconName = '';
    @api text = '';
    @api priority = '';
    @api scheduledDate = '';
    @api showPriority = false;

    _open = false;
    _boundDocClick;

    get hasContent() {
        return !!(this.iconName || this.text || this.hasPriority);
    }

    get showEmpty() {
        return !this.hasContent;
    }

    get hasPriority() {
        const show =
            this.showPriority === true || this.showPriority === 'true';
        return !!(show && this.priority);
    }

    get isOpen() {
        return this._open;
    }

    get priorityBadgeClass() {
        const p = (this.priority || '').toLowerCase();
        return p === 'high'
            ? 'slds-badge slds-theme_error'
            : 'slds-badge';
    }

    get popoverClass() {
        return this._open
            ? 'slds-popover slds-nubbin_left-top noc-popover noc-popover_open'
            : 'slds-popover slds-nubbin_left-top noc-popover';
    }

    connectedCallback() {
        this._boundDocClick = () => {
            if (this._open) this._open = false;
        };
        document.addEventListener('click', this._boundDocClick);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._boundDocClick);
    }

    handlePriorityClick(event) {
        event.preventDefault();
        event.stopPropagation();
        this._open = !this._open;
        if (this._open) {
            // Position after render so the popover escapes table overflow.
            Promise.resolve().then(() => this._positionPopover());
        }
    }

    handlePopoverClick(event) {
        event.stopPropagation();
    }

    handleClose(event) {
        event.stopPropagation();
        this._open = false;
    }

    _positionPopover() {
        const trigger = this.template.querySelector('.noc-priority-trigger');
        const popover = this.template.querySelector('.noc-popover');
        if (!trigger || !popover) return;
        const rect = trigger.getBoundingClientRect();
        popover.style.position = 'fixed';
        popover.style.top = `${Math.round(rect.top)}px`;
        popover.style.left = `${Math.round(rect.right + 8)}px`;
    }
}
