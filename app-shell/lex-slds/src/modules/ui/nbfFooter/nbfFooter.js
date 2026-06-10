import { LightningElement, api } from 'lwc';

const STEPS = [
    { key: 'edition', label: 'Select Edition' },
    { key: 'payment', label: 'Payment' },
    { key: 'review', label: 'Review' },
    { key: 'confirmation', label: 'Confirmation' },
];

export default class NbfFooter extends LightningElement {
    @api currentStep = 'edition';
    @api primaryLabel;
    @api primaryDisabled = false;
    @api hideBack = false;

    get steps() {
        return STEPS;
    }

    get hasPrimary() {
        return Boolean(this.primaryLabel);
    }

    handleBack() {
        this.dispatchEvent(
            new CustomEvent('back', { bubbles: true, composed: true }),
        );
    }

    handlePrimary() {
        this.dispatchEvent(
            new CustomEvent('primary', { bubbles: true, composed: true }),
        );
    }
}
