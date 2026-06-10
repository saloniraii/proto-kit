import { LightningElement, api } from 'lwc';

const EDITION_LABELS = {
    starter: 'Starter Suite',
    pro: 'Pro Suite',
};

const EDITION_PRICES = {
    starter: 25,
    pro: 100,
};

export default class NbfOrderSummary extends LightningElement {
    @api edition = 'starter';
    @api userCount = 1;
    @api cycle = 'annual';
    @api editable = false;
    @api hidePromoCode = false;

    promoCodeValue = '';

    get editionLabel() {
        return EDITION_LABELS[this.edition] ?? 'Starter Suite';
    }

    get unitPriceAmount() {
        const price = EDITION_PRICES[this.edition] ?? 25;
        return `$${price.toFixed(2)}`;
    }

    get unitPricePeriod() {
        return '/user/month';
    }

    get itemTotalLabel() {
        const price = EDITION_PRICES[this.edition] ?? 25;
        const total = price * Number(this.userCount || 0);
        return `$${total.toFixed(2)}/mo`;
    }

    get annualSubtotalLabel() {
        const price = EDITION_PRICES[this.edition] ?? 25;
        const annual = price * Number(this.userCount || 0) * 12;
        return `$${annual.toFixed(2)}`;
    }

    get qtyReadOnly() {
        return !this.editable;
    }

    handlePromoCodeChange(event) {
        this.promoCodeValue = event.target.value;
    }

    handleApplyPromoCode() {
        this.dispatchEvent(
            new CustomEvent('promocodeapply', {
                detail: { code: this.promoCodeValue },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleUserCountChange(event) {
        const value = Math.max(1, Number(event.target.value) || 1);
        this.dispatchEvent(
            new CustomEvent('usercountchange', {
                detail: { userCount: value },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
