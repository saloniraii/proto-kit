import { LightningElement, api } from 'lwc';
import { getAllLeads } from 'data/leads';

// Maps ui-page-header visual-picker values (from salesCommandCenter.js
// LEAD_NURTURING_VISUAL_PICKER_OPTIONS) to the row.status we want to keep.
// Empty for now — extend when Lead Nurturing KPIs (Nurturing Leads,
// Conversion Rate, Avg Engagement Score, Hot Leads) start corresponding to
// specific lead.status values.
const PICKER_TO_STATUS = {};

const COLUMNS = [
    {
        label: 'Lead Name',
        type: 'namePreview',
        fieldName: 'name',
        sortable: true,
        initialWidth: 190,
        typeAttributes: {
            label: { fieldName: 'name' },
            url: { fieldName: 'nameUrl' },
            recordId: { fieldName: 'id' }
        }
    },
    { label: 'Title', fieldName: 'title', sortable: true, initialWidth: 180 },
    { label: 'Company', fieldName: 'company', sortable: true, initialWidth: 170 },
    {
        label: 'Owner',
        fieldName: 'ownerUrl',
        type: 'url',
        sortable: true,
        initialWidth: 160,
        typeAttributes: { label: { fieldName: 'owner' }, target: '_self' }
    },
    { label: 'Source', fieldName: 'source', sortable: true, initialWidth: 130 },
    { label: 'Agent Type', fieldName: 'agentType', sortable: true, initialWidth: 190 },
    { label: 'Outreaches', fieldName: 'outreachesLabel', sortable: true, initialWidth: 130 },
    {
        label: 'Last Outreach',
        type: 'iconText',
        initialWidth: 170,
        typeAttributes: {
            iconName: { fieldName: 'lastOutreachIcon' },
            iconSize: 'x-small',
            text: { fieldName: 'lastOutreachText' }
        }
    },
    {
        label: 'Next Outreach',
        type: 'iconText',
        initialWidth: 170,
        typeAttributes: {
            iconName: { fieldName: 'nextOutreachIcon' },
            iconSize: 'x-small',
            text: { fieldName: 'nextOutreachText' }
        }
    },
    {
        label: 'Replied',
        type: 'iconText',
        initialWidth: 110,
        typeAttributes: {
            iconName: { fieldName: 'repliedIcon' },
            iconSize: 'x-small',
            iconStyle: { fieldName: 'repliedIconStyle' },
            text: { fieldName: 'repliedText' }
        }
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

// Rotating pools so each row gets varied data. Kept small so patterns show
// up quickly across the table.
const AGENT_TYPES = [
    'Lead Nurturing Agent',
    'Buyer Engagement Agent',
    'Hunter Agent'
];
const OUTREACH_COUNTS = ['4 of 5', '2 of 5', '5 of 5', '1 of 5', '3 of 5'];
const LAST_OUTREACHES = [
    { icon: 'utility:email',       text: 'Yesterday' },
    { icon: 'utility:chat',        text: '2 days ago' },
    { icon: 'utility:call',        text: 'Today' },
    { icon: 'utility:email',       text: '3 days ago' },
    { icon: 'utility:messaging',   text: '5 days ago' }
];
const NEXT_OUTREACHES = [
    { icon: 'utility:email',       text: 'Tomorrow' },
    { icon: 'utility:chat',        text: 'In 2 days' },
    { icon: 'utility:call',        text: 'Today' },
    { icon: 'utility:email',       text: 'Next Monday' },
    { icon: 'utility:messaging',   text: 'In 3 days' }
];
const REPLIED_STATES = [
    // Every 3rd row shows a replied checkmark; the rest show a neutral dash.
    { icon: 'utility:success',     iconStyle: 'color: var(--slds-g-color-success-1, #0b827c);', text: '' },
    { icon: '',                    iconStyle: '',                                                text: '—' },
    { icon: '',                    iconStyle: '',                                                text: '—' }
];

export default class LeadNurturingAgentView extends LightningElement {
    @api statusFilter;

    columns = COLUMNS;
    _allRows = [];

    connectedCallback() {
        this._allRows = getAllLeads().map((lead, i) => {
            const replied = REPLIED_STATES[i % REPLIED_STATES.length];
            return {
                ...lead,
                nameUrl: '#',
                ownerUrl: '#',
                source: lead.leadSource ?? lead.source ?? '—',
                agentType: AGENT_TYPES[i % AGENT_TYPES.length],
                outreachesLabel: OUTREACH_COUNTS[i % OUTREACH_COUNTS.length],
                lastOutreachIcon: LAST_OUTREACHES[i % LAST_OUTREACHES.length].icon,
                lastOutreachText: LAST_OUTREACHES[i % LAST_OUTREACHES.length].text,
                nextOutreachIcon: NEXT_OUTREACHES[i % NEXT_OUTREACHES.length].icon,
                nextOutreachText: NEXT_OUTREACHES[i % NEXT_OUTREACHES.length].text,
                repliedIcon: replied.icon,
                repliedIconStyle: replied.iconStyle,
                repliedText: replied.text
            };
        });
    }

    get rows() {
        const targetStatus = PICKER_TO_STATUS[this.statusFilter];
        if (!targetStatus) return this._allRows;
        return this._allRows.filter((row) => row.status === targetStatus);
    }

    handleRowAction(event) {
        event.stopPropagation();
    }

    handlePreview(event) {
        event.stopPropagation();
        const recordId = event.detail?.recordId;
        const row = this._allRows.find((r) => r.id === recordId);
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
