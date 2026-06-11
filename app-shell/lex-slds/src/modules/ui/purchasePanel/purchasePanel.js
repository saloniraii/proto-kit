import { LightningElement } from 'lwc';

const UNIT_PRICE = 500;

export default class PurchasePanel extends LightningElement {
    selectedContract = '1234567890';
    promoCodeValue = '';
    userCount = 15;

    // Toggle to false for single-contract demos (the picker, supporting
    // text, and divider all hide together). Flip to true when demoing a
    // customer with multiple eligible contracts.
    showContract = false;

    get contractOptions() {
        return [
            { label: 'Contract 1234567890', value: '1234567890' },
            { label: 'Contract 9876543210', value: '9876543210' },
        ];
    }

    get unitPriceAmount() {
        return `$${UNIT_PRICE.toFixed(2)}`;
    }

    get unitPricePeriod() {
        // Most products need a per-unit suffix here (e.g. "/user/month").
        // Flex Credits encodes the unit in the product name itself, so the
        // period is left empty and the markup hides the span entirely.
        return '';
    }

    handleContractChange(event) {
        this.selectedContract = event.detail.value;
    }

    handlePromoCodeChange(event) {
        this.promoCodeValue = event.target.value;
    }

    handleApplyPromoCode() {
        // prototype: no-op
    }

    handleUserCountChange(event) {
        this.userCount = Math.max(1, Number(event.target.value) || 1);
    }

    handleRemoveItem() {
        // prototype: no-op
    }

    handleCheckout() {
        // prototype: no-op (real impl would route to /users/:id/nbf/payment with the cart contents)
    }
}
