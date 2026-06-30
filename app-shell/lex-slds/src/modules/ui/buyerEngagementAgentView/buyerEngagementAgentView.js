import { LightningElement } from 'lwc';

const COLUMNS = [
    {
        label: 'Name',
        type: 'namePreview',
        fieldName: 'name',
        initialWidth: 180,
        sortable: true,
        typeAttributes: {
            label: { fieldName: 'name' },
            url: { fieldName: 'nameUrl' },
            recordId: { fieldName: 'id' }
        }
    },
    { label: 'Title', fieldName: 'title', sortable: true, initialWidth: 190 },
    { label: 'Company', fieldName: 'company', sortable: true, initialWidth: 180 },
    { label: 'Assigned To', fieldName: 'assignedTo', sortable: true, initialWidth: 190 },
    {
        label: 'Sentiment',
        type: 'sentimentIcon',
        initialWidth: 100,
        typeAttributes: {
            iconName: { fieldName: 'sentimentIcon' },
            alternativeText: { fieldName: 'sentiment' },
            title: { fieldName: 'sentiment' },
            iconStyle: { fieldName: 'sentimentStyle' }
        }
    },
    {
        label: 'Channels',
        type: 'channelIcon',
        initialWidth: 90,
        cellAttributes: { alignment: 'left' },
        typeAttributes: {
            iconName: { fieldName: 'channelIcon' },
            alternativeText: { fieldName: 'channel' },
            title: { fieldName: 'channel' },
            iconStyle: { fieldName: 'channelStyle' }
        }
    },
    {
        label: 'First Engagement',
        fieldName: 'firstEngagement',
        type: 'date',
        sortable: true,
        typeAttributes: { month: 'short', day: '2-digit', year: 'numeric' }
    },
    {
        label: 'Owner',
        fieldName: 'ownerUrl',
        type: 'url',
        initialWidth: 170,
        sortable: true,
        typeAttributes: { label: { fieldName: 'owner' }, target: '_self' }
    },
    {
        label: 'Qualification',
        type: 'qualificationBadge',
        initialWidth: 140,
        typeAttributes: {
            label: { fieldName: 'qualificationLabel' },
            themeClass: { fieldName: 'qualificationThemeClass' }
        }
    },
    { label: 'Source', fieldName: 'source', sortable: true },
    { label: 'Turns', fieldName: 'turns', type: 'number', sortable: true },
    {
        label: 'Campaign',
        fieldName: 'campaignUrl',
        type: 'url',
        sortable: true,
        typeAttributes: { label: { fieldName: 'campaign' }, target: '_self' }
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

const ROWS = [
    {
        id: 'be-001',
        name: 'Rhea Patel',
        nameUrl: '#',
        title: 'VP Sales Operations',
        company: 'Acme Industries',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-palette-teal-50);   ',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-05-12',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Web',
        turns: 14,
        campaign: 'FY26 Q2 Expansion',
        campaignUrl: '#'
    },
    {
        id: 'be-002',
        name: 'Marcus Lee',
        nameUrl: '#',
        title: 'Director, RevOps',
        company: 'Northwind Logistics',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-05-22',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Referral',
        turns: 9,
        campaign: 'Logistics Growth Push',
        campaignUrl: '#'
    },
    {
        id: 'be-003',
        name: 'Aria Singh',
        nameUrl: '#',
        title: 'Senior Procurement Lead',
        company: 'Pioneer Retail',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-04-30',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Webinar',
        turns: 5,
        campaign: 'Retail Renewal Drive',
        campaignUrl: '#'
    },
    {
        id: 'be-004',
        name: 'Ethan Brooks',
        nameUrl: '#',
        title: 'Head of Demand Gen',
        company: 'Summit Ventures',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-05-05',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Event',
        turns: 18,
        campaign: 'Executive Roundtable',
        campaignUrl: '#'
    },
    {
        id: 'be-005',
        name: 'Mila Johnson',
        nameUrl: '#',
        title: 'Senior Solutions Architect',
        company: 'Vertex Health',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-05-18',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Web',
        turns: 11,
        campaign: 'Healthcare Platform Push',
        campaignUrl: '#'
    },
    {
        id: 'be-006',
        name: 'Noah Martinez',
        nameUrl: '#',
        title: 'Procurement Manager',
        company: 'Bluewave Manufacturing',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-04-21',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Referral',
        turns: 4,
        campaign: 'Manufacturing Modernization',
        campaignUrl: '#'
    },
    {
        id: 'be-007',
        name: 'Avery Chen',
        nameUrl: '#',
        title: 'Director of Revenue',
        company: 'Nimbus Security',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-05-29',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 16,
        campaign: 'Security Cloud Expansion',
        campaignUrl: '#'
    },
    {
        id: 'be-008',
        name: 'Lucas Walker',
        nameUrl: '#',
        title: 'Operations Lead',
        company: 'Harbor Retail Group',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-02',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Webinar',
        turns: 7,
        campaign: 'Retail Automation Sprint',
        campaignUrl: '#'
    },
    {
        id: 'be-009',
        name: 'Isla Romero',
        nameUrl: '#',
        title: 'Regional Sales Director',
        company: 'Evergreen Foods',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-06',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Web',
        turns: 12,
        campaign: 'Food Enterprise Lift',
        campaignUrl: '#'
    },
    {
        id: 'be-010',
        name: 'Kai Bennett',
        nameUrl: '#',
        title: 'Revenue Operations Manager',
        company: 'Atlas Finance',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-08',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Referral',
        turns: 10,
        campaign: 'Finance Pipeline Expansion',
        campaignUrl: '#'
    },
    {
        id: 'be-011',
        name: 'Zoe Kim',
        nameUrl: '#',
        title: 'Commercial Ops Lead',
        company: 'Brightline Telecom',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-05-09',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Event',
        turns: 6,
        campaign: 'Telecom Renewal Wave',
        campaignUrl: '#'
    },
    {
        id: 'be-012',
        name: 'Liam O\'Connor',
        nameUrl: '#',
        title: 'Strategic Accounts Manager',
        company: 'Crest Manufacturing',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-10',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 20,
        campaign: 'Manufacturing Growth Track',
        campaignUrl: '#'
    },
    {
        id: 'be-013',
        name: 'Mason Park',
        nameUrl: '#',
        title: 'Senior Account Executive',
        company: 'Helix Biotech',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-11',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Webinar',
        turns: 8,
        campaign: 'Biotech Solutions Q3',
        campaignUrl: '#'
    },
];

export default class BuyerEngagementAgentView extends LightningElement {
    columns = COLUMNS;
    rows = ROWS;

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
