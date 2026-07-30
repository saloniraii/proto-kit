import { LightningElement, api } from 'lwc';

/**
 * Last Outreach datatable cell: channel icon + relative date, and
 * optionally an error affordance with an Email Error popover
 * (Cancel Outreach / Retry) for Incomplete KPIs.
 */
export default class LastOutreachCell extends LightningElement {
    @api iconName = '';
    @api text = '';
    @api showError = false;
    @api errorTitle = 'Email Error';
    @api errorDate = '';
    @api errorBody =
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.';

    _open = false;
    _boundDocClick;

    get hasContent() {
        return !!(this.iconName || this.text || this.hasError);
    }

    get showEmpty() {
        return !this.hasContent;
    }

    get hasError() {
        return this.showError === true || this.showError === 'true';
    }

    get isOpen() {
        return this._open;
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

    handleErrorClick(event) {
        event.preventDefault();
        event.stopPropagation();
        this._open = !this._open;
        if (this._open) {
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

    handleCancel(event) {
        event.stopPropagation();
        this._open = false;
    }

    handleRetry(event) {
        event.stopPropagation();
        this._open = false;
    }

    _positionPopover() {
        const trigger = this.template.querySelector('.loc-error-btn');
        const popover = this.template.querySelector('.loc-popover');
        if (!trigger || !popover) return;
        const rect = trigger.getBoundingClientRect();
        popover.style.position = 'fixed';
        popover.style.top = `${Math.round(rect.top)}px`;
        popover.style.left = `${Math.round(rect.right + 8)}px`;
    }
}
