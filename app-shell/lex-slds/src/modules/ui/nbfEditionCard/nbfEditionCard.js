import { LightningElement, api } from 'lwc';

export default class NbfEditionCard extends LightningElement {
    @api edition;
    @api recommended = false;
    @api userCount = 2;

    qtyInputId = `nbf-card-qty-${Math.random().toString(36).slice(2, 9)}`;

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

    get billingCycleOptions() {
        return [
            { label: 'Pay Annually', value: 'annual' },
            { label: 'Pay Monthly', value: 'monthly' },
        ];
    }

    get billedAnnuallyText() {
        return this.edition?.billedAnnuallyText;
    }

    handleBillingCycleChange(event) {
        this.dispatchEvent(
            new CustomEvent('billingcyclechange', {
                detail: { id: this.edition.id, cycle: event.detail.value },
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
