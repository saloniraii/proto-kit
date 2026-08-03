import { LightningElement } from 'lwc';
import { getAllDashboards } from 'data/dashboards';

const COLUMNS = [
    {
        label: 'Dashboard Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Folder', fieldName: 'folder', sortable: true },
    { label: 'Components', fieldName: 'componentCount', type: 'number', sortable: true },
    { label: 'Last Viewed', fieldName: 'lastViewed', sortable: true, type: 'date-local' },
    { label: 'Created By', fieldName: 'createdBy', sortable: true },
    { label: 'Subscribed', fieldName: 'subscribed', type: 'boolean', sortable: true },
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

const SEARCH_FIELDS = ['name', 'folder', 'createdBy'];

export default class Dashboards extends LightningElement {
    columns = COLUMNS;
    rows = [];
    searchFields = SEARCH_FIELDS;

    connectedCallback() {
        this.rows = getAllDashboards();
    }
}
