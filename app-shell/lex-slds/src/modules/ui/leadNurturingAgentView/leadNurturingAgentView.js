import { LightningElement } from 'lwc';
import { getAllLeads } from 'data/leads';

const COLUMNS = [
    {
        label: 'Lead Name',
        type: 'namePreview',
        fieldName: 'name',
        sortable: true,
        initialWidth: 200,
        typeAttributes: {
            label: { fieldName: 'name' },
            url: { fieldName: 'nameUrl' },
            recordId: { fieldName: 'id' }
        }
    },
    { label: 'Title', fieldName: 'title', sortable: true, initialWidth: 190 },
    { label: 'Company', fieldName: 'company', sortable: true, initialWidth: 180 },
    { label: 'Email', fieldName: 'email', sortable: true, initialWidth: 220 },
    { label: 'Status', fieldName: 'status', sortable: true, initialWidth: 150 },
    { label: 'Rating', fieldName: 'rating', sortable: true, initialWidth: 120 },
    { label: 'Lead Source', fieldName: 'leadSource', sortable: true, initialWidth: 150 },
    {
        label: 'Owner',
        fieldName: 'ownerUrl',
        type: 'url',
        sortable: true,
        initialWidth: 170,
        typeAttributes: { label: { fieldName: 'owner' }, target: '_self' }
    },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Edit', name: 'edit' },
                { label: 'Reassign', name: 'reassign' }
            ]
        }
    }
];

export default class LeadNurturingAgentView extends LightningElement {
    columns = COLUMNS;
    rows = [];

    connectedCallback() {
        this.rows = getAllLeads().map((lead) => ({
            ...lead,
            nameUrl: '#',
            ownerUrl: '#'
        }));
    }

    handleRowAction(event) {
        event.stopPropagation();
    }

    handlePreview(event) {
        event.stopPropagation();
        const recordId = event.detail?.recordId;
        const row = this.rows.find((r) => r.id === recordId);
        if (!row) return;
        this.dispatchEvent(
            new CustomEvent('preview', {
                detail: { row },
                bubbles: true,
                composed: true
            })
        );
    }
}
