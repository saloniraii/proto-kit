import { LightningElement } from 'lwc';
import { getAllLeads } from 'data/leads';

const COLUMNS = [
    {
        label: 'Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Company', fieldName: 'company', sortable: true },
    { label: 'Title', fieldName: 'title', sortable: true },
    { label: 'Status', fieldName: 'status', sortable: true },
    { label: 'Rating', fieldName: 'rating', sortable: true },
    { label: 'Lead Source', fieldName: 'leadSource', sortable: true },
    { label: 'Industry', fieldName: 'industry', sortable: true },
    { label: 'Phone', fieldName: 'phone', type: 'phone' },
    { label: 'Email', fieldName: 'email', type: 'email' },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Convert', name: 'edit' },
                { label: 'Delete', name: 'delete' },
            ],
        },
    },
];

const SEARCH_FIELDS = ['name', 'company', 'title', 'email', 'status', 'leadSource', 'industry'];

export default class Leads extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;

    connectedCallback() {
        this.rows = getAllLeads();
    }
}
