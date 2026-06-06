import { LightningElement, api } from 'lwc';

export default class NbfEditionCard extends LightningElement {
    @api edition;
    @api recommended = false;
    @api userCount = 2;

    get rootClass() {
        return this.recommended
            ? 'nbf-card nbf-card_recommended'
            : 'nbf-card';
    }

    get features() {
        return this.edition?.features ?? [];
    }

    get showAnnualToggle() {
        return Boolean(this.edition?.showAnnualToggle);
    }

    get annualToggleClass() {
        return this.edition?.billingCycle === 'annual'
            ? 'nbf-toggle__btn nbf-toggle__btn_first nbf-toggle__btn_active'
            : 'nbf-toggle__btn nbf-toggle__btn_first';
    }

    get monthlyToggleClass() {
        return this.edition?.billingCycle === 'monthly'
            ? 'nbf-toggle__btn nbf-toggle__btn_last nbf-toggle__btn_active'
            : 'nbf-toggle__btn nbf-toggle__btn_last';
    }

    get billedAnnuallyText() {
        return this.edition?.billedAnnuallyText;
    }

    handleAnnual() {
        this.dispatchEvent(
            new CustomEvent('billingcyclechange', {
                detail: { id: this.edition.id, cycle: 'annual' },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleMonthly() {
        this.dispatchEvent(
            new CustomEvent('billingcyclechange', {
                detail: { id: this.edition.id, cycle: 'monthly' },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleUserCountChange(event) {
        const value = Math.max(1, Number(event.target.value) || 1);
        this.dispatchEvent(
            new CustomEvent('usercountchange', {
                detail: { id: this.edition.id, userCount: value },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handlePurchase() {
        this.dispatchEvent(
            new CustomEvent('purchase', {
                detail: { id: this.edition.id, userCount: this.userCount },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
