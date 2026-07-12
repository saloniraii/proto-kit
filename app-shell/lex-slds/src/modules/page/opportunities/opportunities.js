import { LightningElement } from 'lwc';
import { getAllOpportunities } from 'data/opportunities';
import { getAllAccounts } from 'data/accounts';

const COLUMNS = [
    {
        label: 'Opportunity Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Account', fieldName: 'accountName', sortable: true },
    { label: 'Stage', fieldName: 'stage', sortable: true },
    {
        label: 'Amount',
        fieldName: 'amount',
        type: 'currency',
        typeAttributes: { currencyCode: 'USD' },
        sortable: true,
    },
    {
        label: 'Probability',
        fieldName: 'probability',
        type: 'percent',
        typeAttributes: { step: '1', maximumFractionDigits: '0' },
        cellAttributes: { alignment: 'left' },
        sortable: true,
    },
    { label: 'Close Date', fieldName: 'closeDate', sortable: true, type: 'date-local' },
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

const SEARCH_FIELDS = ['name', 'accountName', 'stage', 'owner'];

export default class Opportunities extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;

    connectedCallback() {
        const accountsById = Object.fromEntries(
            getAllAccounts().map((a) => [a.id, a.name]),
        );
        // Datatable percent expects a 0..1 fraction.
        this.rows = getAllOpportunities().map((o) => ({
            ...o,
            accountName: accountsById[o.accountId] ?? '',
            probability: (o.probability ?? 0) / 100,
        }));
    }
}
