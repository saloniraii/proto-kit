import { LightningElement, api } from 'lwc';

const STEP_KEYS = ['edition', 'payment', 'review', 'confirmation'];

export default class NbfFooter extends LightningElement {
    @api currentStep = 'edition';
    @api primaryLabel;
    @api primaryDisabled = false;
    @api hideBack = false;

    get steps() {
        const currentIndex = STEP_KEYS.indexOf(this.currentStep);
        return STEP_KEYS.map((key, index) => {
            let state = 'upcoming';
            if (index < currentIndex) state = 'complete';
            else if (index === currentIndex) state = 'current';

            return {
                key,
                state,
                indicatorClass: `nbf-footer__indicator nbf-footer__indicator_${state}`,
                isLast: index === STEP_KEYS.length - 1,
            };
        });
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
