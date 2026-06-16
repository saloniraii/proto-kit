import { LightningElement } from 'lwc';

const UNIT_PRICE = 500;
const TAX_RATE = 0.1;
const TERMS_TEXT = `Mattis aliquam faucibus purus in massa. Neque viverra justo nec ultrices dui sapien eget mi. Adipiscing bibendum est ultricies integer. Sapien eget mi proin sed libero enim sed. Aenean sed adipiscing diam donec adipiscing tristique risus nec feugiat. Eget gravida cum sociis natoque penatibus et. Arcu cursus euismod quis viverra nibh. Mattis aliquam faucibus purus in massa. Neque viverra justo nec ultrices dui sapien eget mi.`;

// BASE_URL is `/` in dev, `./` in build (see vite.config.js). Prepending it
// makes the same image path resolve correctly under both root and sub-path
// hosting (gh-pages preview).
const BASE = import.meta.env.BASE_URL;
const IMG_FLEX_CREDITS = `${BASE}images/flex-credits-icon.svg`;
const IMG_VISA_CARD = `${BASE}images/visa-card.png`;
const IMG_ORDER_CONFIRMATION_HERO = `${BASE}images/order-confirmation-hero.png`;
const IMG_CART_EMPTY = `${BASE}images/illustrations/cart-empty.svg`;

function fmt(amount) {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default class PurchasePanel extends LightningElement {
    selectedContract = '1234567890';
    promoCodeValue = '';
    userCount = 1;

    // Single-product prototype: 1 = cart shows the SKU card, 0 = empty state.
    // The X button on the SKU card decrements; reopening or refreshing the
    // panel doesn't reset, so the empty state persists until the user
    // navigates away and back.
    cartItemCount = 1;

    qtyInputId = `purchase-panel-qty-${Math.random().toString(36).slice(2, 9)}`;

    flexCreditsIconSrc = IMG_FLEX_CREDITS;
    flexCreditsPerUnit = 100000;
    visaCardSrc = IMG_VISA_CARD;
    orderConfirmationHeroSrc = IMG_ORDER_CONFIRMATION_HERO;
    cartEmptyIllustrationSrc = IMG_CART_EMPTY;

    panelView = 'cart'; // 'cart' | 'checkout' | 'confirmation'
    detailsOpen = false;
    agreed = false;
    termsText = TERMS_TEXT;

    // Toggle to false for single-contract demos (the picker, supporting
    // text, and divider all hide together). Flip to true when demoing a
    // customer with multiple eligible contracts.
    showContract = false;

    get isCartView() {
        return this.panelView === 'cart';
    }

    get hasItems() {
        return this.cartItemCount > 0;
    }

    get isCartEmpty() {
        return this.cartItemCount === 0;
    }

    get includedQtyLabel() {
        const total = this.flexCreditsPerUnit * Number(this.userCount || 0);
        return total.toLocaleString('en-US');
    }

    get isCheckoutView() {
        return this.panelView === 'checkout';
    }

    get isConfirmationView() {
        return this.panelView === 'confirmation';
    }

    get rootClass() {
        return `ui-purchase-panel ui-purchase-panel_view-${this.panelView}`;
    }

    get customerEmail() {
        return 'email@email.com';
    }

    get contractOptions() {
        return [
            { label: 'Contract 1234567890', value: '1234567890' },
            { label: 'Contract 9876543210', value: '9876543210' },
        ];
    }

    get unitPriceAmount() {
        return fmt(UNIT_PRICE);
    }

    get unitPricePeriod() {
        // Most products need a per-unit suffix here (e.g. "/user/month").
        // Flex Credits encodes the unit in the product name itself, so the
        // period is left empty and the markup hides the span entirely.
        return '';
    }

    get itemTotalLabel() {
        return fmt(UNIT_PRICE * Number(this.userCount || 0));
    }

    get subtotalLabel() {
        return fmt(UNIT_PRICE * Number(this.userCount || 0));
    }

    get taxesLabel() {
        return fmt(UNIT_PRICE * Number(this.userCount || 0) * TAX_RATE);
    }

    get totalLabel() {
        return fmt(UNIT_PRICE * Number(this.userCount || 0) * (1 + TAX_RATE));
    }

    get termDateRange() {
        return 'June 30, 2026 - April 30, 2027';
    }

    get detailsToggleIcon() {
        return this.detailsOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get agreementLabel() {
        return 'I agree this order is subject to the Main Services Agreement and the above Terms and Conditions.';
    }

    get placeOrderDisabled() {
        return !this.agreed;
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
        this.cartItemCount = 0;
    }

    handleCheckout() {
        this.setPanelView('checkout');
    }

    handleBackToCart() {
        this.setPanelView('cart');
    }

    handleToggleDetails() {
        this.detailsOpen = !this.detailsOpen;
    }

    handleEditPayment(event) {
        event.preventDefault();
        // prototype: no-op
    }

    handleAgreementChange(event) {
        this.agreed = event.target.checked;
    }

    handlePlaceOrder() {
        if (this.placeOrderDisabled) return;
        this.setPanelView('confirmation');
    }

    handleDone() {
        // Closes the panel and resets state so the next open starts fresh.
        // Dispatches `purchasecomplete` first so the host page can react to a
        // confirmed order (e.g. swap the digital-wallet mock to its "after"
        // state), then a generic `panelclose` to dismiss the panel itself.
        this.setPanelView('cart');
        this.agreed = false;
        this.dispatchEvent(
            new CustomEvent('purchasecomplete', { bubbles: true, composed: true }),
        );
        this.dispatchEvent(
            new CustomEvent('panelclose', { bubbles: true, composed: true }),
        );
    }

    setPanelView(view) {
        this.panelView = view;
        const titles = {
            cart: 'Cart',
            checkout: 'Checkout',
            confirmation: 'Order Confirmation',
        };
        this.dispatchEvent(
            new CustomEvent('paneltitlechange', {
                detail: { title: titles[view] ?? 'Cart' },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
