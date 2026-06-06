import { LightningElement } from 'lwc';
import { navigate, getCurrentRoute } from '../../../router';

const STARTER = {
    id: 'starter',
    name: 'Starter Suite',
    description:
        'The smart CRM suite with more sales, service, marketing, and commerce tools. With Starter, you’ll get:',
    features: [
        'Built-in sales flows and lead routing',
        'Dynamic email marketing, forms, and analytics',
        'Seamless customer service management',
        'Secure payment links and e-commerce store',
    ],
    monthlyPrice: 25,
    annualPrice: 25,
    discountBadge: 'Save 70% with code STARTER70',
    showAnnualToggle: true,
};

const PRO = {
    id: 'pro',
    name: 'Pro Suite',
    description:
        'The flexible CRM suite for growing businesses that need deeper customization. With Pro, you unlock:',
    features: [
        'Sales quoting and forecasting',
        'Enhanced real-time chat',
        'Greater automation and customization',
        'Integration with other tools',
    ],
    annualPrice: 100,
    showAnnualToggle: false,
    billedAnnuallyText: 'Billed annually',
};

export default class NbfSelectEdition extends LightningElement {
    starterUserCount = 2;
    proUserCount = 2;
    starterCycle = 'annual';
    proCycle = 'annual';

    get starter() {
        return {
            ...STARTER,
            billingCycle: this.starterCycle,
            priceLabel: `$${STARTER.annualPrice}`,
        };
    }

    get pro() {
        return {
            ...PRO,
            billingCycle: this.proCycle,
            priceLabel: `$${PRO.annualPrice}`,
        };
    }

    get userId() {
        const route = getCurrentRoute();
        return route?.params?.id ?? '42';
    }

    handleBillingCycleChange(event) {
        const { id, cycle } = event.detail;
        if (id === 'starter') this.starterCycle = cycle;
        if (id === 'pro') this.proCycle = cycle;
    }

    handleUserCountChange(event) {
        const { id, userCount } = event.detail;
        if (id === 'starter') this.starterUserCount = userCount;
        if (id === 'pro') this.proUserCount = userCount;
    }

    handlePurchase(event) {
        const { id, userCount } = event.detail;
        const params = new URLSearchParams({
            edition: id,
            users: String(userCount),
            cycle: id === 'starter' ? this.starterCycle : this.proCycle,
        });
        navigate(`/users/${this.userId}/nbf/payment?${params.toString()}`);
    }

    handleCompareFeatures() {
        window.open(
            'https://www.salesforce.com/small-business/pricing/',
            '_blank',
            'noopener',
        );
    }

    handleBack() {
        navigate(`/users/${this.userId}`);
    }
}
