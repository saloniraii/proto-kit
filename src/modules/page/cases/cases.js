import { LightningElement } from 'lwc';
import { getAllCases } from 'data/cases';
import { getAllAccounts } from 'data/accounts';

const COLUMNS = [
    {
        label: 'Case Number',
        fieldName: 'caseNumber',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'caseNumber' }, variant: 'base', name: 'view' },
    },
    { label: 'Subject', fieldName: 'subject', sortable: true, wrapText: true },
    { label: 'Account', fieldName: 'accountName', sortable: true },
    { label: 'Status', fieldName: 'status', sortable: true },
    { label: 'Priority', fieldName: 'priority', sortable: true },
    { label: 'Origin', fieldName: 'origin', sortable: true },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    { label: 'Opened', fieldName: 'createdDate', sortable: true, type: 'date-local' },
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

const SEARCH_FIELDS = ['caseNumber', 'subject', 'accountName', 'status', 'priority', 'owner'];

export default class Cases extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;

    connectedCallback() {
        const accountsById = Object.fromEntries(
            getAllAccounts().map((a) => [a.id, a.name]),
        );
        this.rows = getAllCases().map((c) => ({
            ...c,
            accountName: accountsById[c.accountId] ?? '',
        }));
    }
}
