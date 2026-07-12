import { LightningElement } from 'lwc';
import { getAllReports } from 'data/reports';

const COLUMNS = [
    {
        label: 'Report Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Folder', fieldName: 'folder', sortable: true },
    { label: 'Format', fieldName: 'format', sortable: true },
    { label: 'Last Run', fieldName: 'lastRun', sortable: true, type: 'date-local' },
    { label: 'Created By', fieldName: 'createdBy', sortable: true },
    {
        label: 'Subscribed',
        fieldName: 'subscribed',
        type: 'boolean',
        sortable: true,
    },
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

const SEARCH_FIELDS = ['name', 'folder', 'format', 'createdBy'];

export default class Reports extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;

    connectedCallback() {
        this.rows = getAllReports();
    }
}
