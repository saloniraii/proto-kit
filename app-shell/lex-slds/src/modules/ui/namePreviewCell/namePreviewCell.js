import { LightningElement, api } from 'lwc';

const HIDDEN_BUTTON_CLASS =
    'name-preview-cell__button slds-button slds-button_icon slds-button_icon-x-small';
const VISIBLE_BUTTON_CLASS = `${HIDDEN_BUTTON_CLASS} is-visible`;

export default class NamePreviewCell extends LightningElement {
    @api label = '';
    @api url = '#';
    @api recordId = '';

    isRowHovered = false;
    rowEl = null;
    boundEnter;
    boundLeave;

    connectedCallback() {
        this.boundEnter = () => {
            this.isRowHovered = true;
        };
        this.boundLeave = () => {
            this.isRowHovered = false;
        };
        Promise.resolve().then(() => this.attachRowListeners());
    }

    disconnectedCallback() {
        this.detachRowListeners();
    }

    attachRowListeners() {
        const host = this.template?.host || this;
        const row = host.closest && host.closest('tr');
        if (!row) return;
        this.rowEl = row;
        this.rowEl.addEventListener('mouseenter', this.boundEnter);
        this.rowEl.addEventListener('mouseleave', this.boundLeave);
    }

    detachRowListeners() {
        if (!this.rowEl) return;
        this.rowEl.removeEventListener('mouseenter', this.boundEnter);
        this.rowEl.removeEventListener('mouseleave', this.boundLeave);
        this.rowEl = null;
    }

    get buttonClass() {
        return this.isRowHovered ? VISIBLE_BUTTON_CLASS : HIDDEN_BUTTON_CLASS;
    }

    handlePreviewClick(event) {
        event.preventDefault();
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('preview', {
                detail: { recordId: this.recordId },
                bubbles: true,
                composed: true
            })
        );
    }
}
