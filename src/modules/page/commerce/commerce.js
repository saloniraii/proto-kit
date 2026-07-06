import { LightningElement } from 'lwc';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { gateFor } from '../../../build/editionGates';

/**
 * Commerce page. Mirrors the marketing page's edition-aware pattern —
 * Freemium gets the ui-fake-app treatment; other editions land on a
 * placeholder for now.
 */

const BENEFITS = [
    {
        icon: 'standard:product_required',
        title: 'Digital storefront',
        description: 'Launch a D2C store in minutes with PayNow checkout and tax/shipping built in.',
    },
    {
        icon: 'standard:orders',
        title: 'Order management',
        description: 'Track orders, fulfillment, and returns alongside your CRM records.',
    },
    {
        icon: 'standard:customers',
        title: 'Customer 360',
        description: 'Unify buyer profiles with your Contacts so every touchpoint gets personal.',
    },
];

export default class Commerce extends LightningElement {
    benefits = BENEFITS;

    _edition = getCurrentEdition();
    _unsub;

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get renderAsFakeApp() {
        return gateFor('commerceApp', this._edition) === 'fake-app';
    }

    get renderAsRealApp() {
        return !this.renderAsFakeApp;
    }
}
