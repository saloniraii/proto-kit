import { LightningElement } from 'lwc';
import { getAllAccounts } from 'data/accounts';

const COLUMNS = [
    {
        label: 'Account Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Industry', fieldName: 'industry', sortable: true },
    { label: 'Type', fieldName: 'type', sortable: true },
    {
        label: 'Annual Revenue',
        fieldName: 'annualRevenue',
        type: 'currency',
        typeAttributes: { currencyCode: 'USD' },
        sortable: true,
    },
    { label: 'Employees', fieldName: 'employees', type: 'number', sortable: true },
    { label: 'Phone', fieldName: 'phone', type: 'phone' },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    { label: 'Rating', fieldName: 'rating', sortable: true },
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

const SEARCH_FIELDS = ['name', 'industry', 'type', 'owner'];

export default class Accounts extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;

    connectedCallback() {
        this.rows = getAllAccounts();
    }
}
