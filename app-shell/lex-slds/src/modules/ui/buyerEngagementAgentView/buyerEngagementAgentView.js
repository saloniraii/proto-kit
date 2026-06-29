import { LightningElement } from 'lwc';

const COLUMNS = [
    { label: 'Account', fieldName: 'accountName', sortable: true },
    { label: 'Contact', fieldName: 'contactName', sortable: true },
    { label: 'Engagement Score', fieldName: 'engagementScore', type: 'number', sortable: true },
    { label: 'Last Activity', fieldName: 'lastActivity', type: 'date-local', sortable: true },
    { label: 'Status', fieldName: 'status', sortable: true },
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

const ROWS = [
    {
        id: 'be-001',
        accountName: 'Acme Industries',
        contactName: 'Rhea Patel',
        engagementScore: 92,
        lastActivity: '2026-06-28',
        status: 'Hot',
    },
    {
        id: 'be-002',
        accountName: 'Northwind Logistics',
        contactName: 'Marcus Lee',
        engagementScore: 78,
        lastActivity: '2026-06-27',
        status: 'Warm',
    },
    {
        id: 'be-003',
        accountName: 'Pioneer Retail',
        contactName: 'Aria Singh',
        engagementScore: 61,
        lastActivity: '2026-06-25',
        status: 'Nurture',
    },
];

export default class BuyerEngagementAgentView extends LightningElement {
    columns = COLUMNS;
    rows = ROWS;

    handleRowAction(event) {
        event.stopPropagation();
    }
}
