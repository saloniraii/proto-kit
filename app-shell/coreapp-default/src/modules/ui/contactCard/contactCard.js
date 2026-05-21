import { LightningElement, api } from 'lwc';

export default class ContactCard extends LightningElement {
    @api firstName;
    @api lastName;
    @api title;
    @api company;
    @api email;
    @api phone;
    @api account;

    get initials() {
        const f = (this.firstName || '')[0] || '';
        const l = (this.lastName || '')[0] || '';
        return (f + l).toUpperCase() || '?';
    }

    get displayName() {
        return [this.firstName, this.lastName].filter(Boolean).join(' ') || '';
    }

    get hasPlaceholderName() {
        return !this.firstName || !this.lastName;
    }

    get filledName() {
        return [this.firstName, this.lastName].filter(Boolean).join(' ');
    }

    get placeholderName() {
        const missing = [];
        if (!this.firstName) missing.push('First name');
        if (!this.lastName) missing.push('Last name');
        return missing.join(' ');
    }

    get emailDisplay() {
        return this.email || 'Email address';
    }

    get emailClass() {
        return this.email ? 'contact-card__value' : 'contact-card__value contact-card__value_placeholder';
    }

    get phoneDisplay() {
        return this.phone || 'Phone number';
    }

    get phoneClass() {
        return this.phone ? 'contact-card__value' : 'contact-card__value contact-card__value_placeholder';
    }

    get accountDisplay() {
        return this.account || 'Account name';
    }

    get accountClass() {
        return this.account ? 'contact-card__value' : 'contact-card__value contact-card__value_placeholder';
    }
}
