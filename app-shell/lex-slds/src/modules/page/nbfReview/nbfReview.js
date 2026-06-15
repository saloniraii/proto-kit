import { LightningElement } from 'lwc';
import { navigate, getCurrentRoute } from '../../../router';

const EDITION_LABELS = {
    starter: 'Starter Suite',
    pro: 'Pro Suite',
};

const EDITION_PRICES = {
    starter: 25,
    pro: 100,
};

const TAX_RATE = 0.1;

const TERMS_TEXT = `Mattis aliquam faucibus purus in massa. Neque viverra justo nec ultrices dui sapien eget mi. Adipiscing bibendum est ultricies integer. Sapien eget mi proin sed libero enim sed. Aenean sed adipiscing diam donec adipiscing tristique risus nec feugiat. Eget gravida cum sociis natoque penatibus et. Arcu cursus euismod quis viverra nibh. Mattis aliquam faucibus purus in massa. Neque viverra justo nec ultrices dui sapien eget mi.`;

function readQueryParam(name) {
    const search = window.location.hash.includes('?')
        ? window.location.hash.split('?')[1]
        : window.location.search.replace(/^\?/, '');
    return new URLSearchParams(search).get(name);
}

function fmt(amount) {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default class NbfReview extends LightningElement {
    edition = 'starter';
    userCount = 1;
    cycle = 'annual';
    detailsOpen = false;
    agreed = false;

    termsText = TERMS_TEXT;

    connectedCallback() {
        this.edition = readQueryParam('edition') || 'starter';
        this.userCount = Number(readQueryParam('users')) || 1;
        this.cycle = readQueryParam('cycle') || 'annual';
    }

    get userId() {
        return getCurrentRoute()?.params?.id ?? '42';
    }

    get editionLabel() {
        return EDITION_LABELS[this.edition] ?? 'Starter Suite';
    }

    get unitPrice() {
        return EDITION_PRICES[this.edition] ?? 25;
    }

    get unitPriceLabel() {
        return `${fmt(this.unitPrice)}/user/month`;
    }

    get unitPriceAmount() {
        return fmt(this.unitPrice);
    }

    get unitPricePeriod() {
        return '/user/month';
    }

    get itemTotal() {
        return this.unitPrice * this.userCount * 12;
    }

    get itemTotalLabel() {
        return fmt(this.itemTotal);
    }

    get annualSubtotalLabel() {
        return fmt(this.itemTotal);
    }

    get taxesLabel() {
        return fmt(this.itemTotal * TAX_RATE);
    }

    get totalLabel() {
        return fmt(this.itemTotal * (1 + TAX_RATE));
    }

    get termLabel() {
        return this.cycle === 'monthly' ? '1 month' : '12 months';
    }

    get detailsToggleIcon() {
        return this.detailsOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get detailsToggleLabel() {
        return this.detailsOpen ? 'Hide details' : 'Show details';
    }

    get placeOrderDisabled() {
        return !this.agreed;
    }

    handleToggleDetails() {
        this.detailsOpen = !this.detailsOpen;
    }

    handleAgreementChange(event) {
        this.agreed = event.target.checked;
    }

    handleBack() {
        const params = new URLSearchParams({
            edition: this.edition,
            users: String(this.userCount),
            cycle: this.cycle,
        });
        navigate(
            `/users/${this.userId}/nbf/payment?${params.toString()}`,
        );
    }

    handlePlaceOrder() {
        if (this.placeOrderDisabled) return;
        const params = new URLSearchParams({
            edition: this.edition,
            users: String(this.userCount),
            cycle: this.cycle,
        });
        navigate(
            `/users/${this.userId}/nbf/confirmation?${params.toString()}`,
        );
    }
}
