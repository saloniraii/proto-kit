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

function readQueryParam(name) {
    const search = window.location.hash.includes('?')
        ? window.location.hash.split('?')[1]
        : window.location.search.replace(/^\?/, '');
    return new URLSearchParams(search).get(name);
}

function fmt(amount) {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default class NbfConfirmation extends LightningElement {
    edition = 'starter';
    userCount = 1;
    cycle = 'annual';
    detailsOpen = false;
    customerEmail = 'email@email.com';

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

    handleToggleDetails() {
        this.detailsOpen = !this.detailsOpen;
    }

    handleDone() {
        navigate(`/users/${this.userId}`);
    }
}
