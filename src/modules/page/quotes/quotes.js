import { LightningElement } from 'lwc';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { gateFor } from '../../../build/editionGates';
import { getAllQuotes } from 'data/quotes';
import { getAllAccounts } from 'data/accounts';

const COLUMNS = [
    {
        label: 'Quote Number',
        fieldName: 'quoteNumber',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'quoteNumber' }, variant: 'base', name: 'view' },
    },
    { label: 'Quote Name', fieldName: 'name', sortable: true },
    { label: 'Account', fieldName: 'accountName', sortable: true },
    { label: 'Status', fieldName: 'status', sortable: true },
    {
        label: 'Total Price',
        fieldName: 'totalPrice',
        type: 'currency',
        typeAttributes: { currencyCode: 'USD' },
        sortable: true,
    },
    { label: 'Expiration', fieldName: 'expirationDate', sortable: true, type: 'date-local' },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Edit', name: 'edit' },
                { label: 'Delete', name: 'delete' },
            ],
        },
    },
];

const SEARCH_FIELDS = ['quoteNumber', 'name', 'accountName', 'status', 'owner'];

/**
 * Quotes list page — renders either the real list OR a FakeApp teaser based on
 * the current edition's `quotes` gate:
 *   - 'enabled'  (Starter, Pro Suite, full) → datatable
 *   - 'limit-N'  (Freemium, today 'limit-1') → FakeApp with upgrade CTA,
 *                 matching the production runtime_sales_easy/freeQuoteContent
 *                 pattern.
 *   - 'locked'   → same FakeApp treatment.
 *
 * freemium users can still reach the standalone fake page at /freemium/freeQuote
 * (rendered by page-free-quote) via the quotesTeaser's "Learn More" action.
 */
const FAKE_APP_BENEFITS = [
    {
        icon: 'standard:sales_cadence_target',
        title: 'Professional quotes in minutes',
        description: 'Build branded quotes with line items, discounts, and tax in just a few clicks.',
    },
    {
        icon: 'standard:marketing_actions',
        title: 'Send, track, and e-sign',
        description: 'Email quotes directly to contacts, track opens, and capture digital signatures.',
    },
    {
        icon: 'standard:product_required',
        title: 'Synced with opportunities',
        description: 'Keep deal amounts and quote totals in sync automatically.',
    },
];

export default class Quotes extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;
    fakeAppBenefits = FAKE_APP_BENEFITS;

    _edition = getCurrentEdition();
    _unsub;

    connectedCallback() {
        const accountsById = Object.fromEntries(
            getAllAccounts().map((a) => [a.id, a.name]),
        );
        this.rows = getAllQuotes().map((q) => ({
            ...q,
            accountName: accountsById[q.accountId] ?? '',
        }));
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get quotesGate() {
        return gateFor('quotes', this._edition);
    }

    get renderAsFakeApp() {
        const state = this.quotesGate;
        return state === 'locked' || state === 'fake-app' || (typeof state === 'string' && state.startsWith('limit-'));
    }

    get renderAsList() {
        return !this.renderAsFakeApp;
    }
}
