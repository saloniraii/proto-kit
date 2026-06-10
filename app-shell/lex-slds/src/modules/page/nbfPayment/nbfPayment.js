import { LightningElement } from 'lwc';
import { navigate, getCurrentRoute } from '../../../router';

const BUSINESS_TYPE_OPTIONS = [
    { label: 'Business to Business', value: 'b2b' },
    { label: 'Business to Consumer', value: 'b2c' },
    { label: 'Non-profit', value: 'nonprofit' },
];

const COUNTRY_OPTIONS = [
    { label: 'Select', value: '' },
    { label: 'United States', value: 'US' },
    { label: 'Canada', value: 'CA' },
    { label: 'United Kingdom', value: 'GB' },
    { label: 'Australia', value: 'AU' },
];

const STATE_OPTIONS = [
    { label: 'Select', value: '' },
    { label: 'California', value: 'CA' },
    { label: 'New York', value: 'NY' },
    { label: 'Texas', value: 'TX' },
    { label: 'Washington', value: 'WA' },
];

function readQueryParam(name) {
    const search = window.location.hash.includes('?')
        ? window.location.hash.split('?')[1]
        : window.location.search.replace(/^\?/, '');
    return new URLSearchParams(search).get(name);
}

export default class NbfPayment extends LightningElement {
    edition = 'starter';
    userCount = 1;
    cycle = 'annual';
    shippingSameAsBilling = true;

    businessTypeOptions = BUSINESS_TYPE_OPTIONS;
    countryOptions = COUNTRY_OPTIONS;
    stateOptions = STATE_OPTIONS;

    get monthOptions() {
        return Array.from({ length: 12 }, (_, i) => {
            const value = String(i + 1).padStart(2, '0');
            return { label: value, value };
        });
    }

    get yearOptions() {
        const start = 2026;
        return Array.from({ length: 10 }, (_, i) => {
            const value = String(start + i);
            return { label: value, value };
        });
    }

    connectedCallback() {
        this.edition = readQueryParam('edition') || 'starter';
        this.userCount = Number(readQueryParam('users')) || 1;
        this.cycle = readQueryParam('cycle') || 'annual';
    }

    get userId() {
        return getCurrentRoute()?.params?.id ?? '42';
    }

    get showShippingAddress() {
        return !this.shippingSameAsBilling;
    }

    handleShippingToggle(event) {
        this.shippingSameAsBilling = event.target.checked;
    }

    handleUserCountChange(event) {
        this.userCount = event.detail?.userCount ?? this.userCount;
    }

    handlePromoCodeApply() {
        // prototype: no-op
    }

    handleBack() {
        navigate(`/users/${this.userId}/nbf`);
    }

    handleNext() {
        const params = new URLSearchParams({
            edition: this.edition,
            users: String(this.userCount),
            cycle: this.cycle,
        });
        navigate(
            `/users/${this.userId}/nbf/review?${params.toString()}`,
        );
    }
}
