import { LightningElement, api } from 'lwc';
import {
    BUYER_MONITOR_KPIS,
    assignMonitorSegments,
    filterByMonitorSegment
} from 'data/monitorKpis';

/**
 * Runs `callback` once the browser has painted. requestAnimationFrame
 * fires just before the next paint, so the nested timeout lands right
 * after it.
 */
function afterNextPaint(callback) {
    requestAnimationFrame(() => setTimeout(callback, 0));
}

// Maps ui-page-header visual-picker values (from salesCommandCenter.js
// VISUAL_PICKER_OPTIONS) to the row.statusLabel we want to keep. Any picker
// value not in this map disables filtering (shows all rows).
const PICKER_TO_STATUS = {
    active: 'Active',
    blocked: 'Blocked',
    flagged: 'Flagged',
    escalations: 'Escalated',
    errors: 'Error'
};

// Maps ui-filter-panel facet ids (see salesCommandCenter.js filterFacets)
// to the corresponding property on a datatable row. Any facet id not in
// this map is silently ignored by the row filter.
const FACET_TO_ROW_FIELD = {
    status: 'statusLabel',
    channel: 'channel',
    sentiment: 'sentiment',
    qualification: 'qualificationLabel',
    source: 'source',
    assignedTo: 'assignedTo'
};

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
        label: 'Status',
        type: 'qualificationBadge',
        initialWidth: 130,
        typeAttributes: {
            label: { fieldName: 'statusLabel' },
            themeClass: { fieldName: 'statusThemeClass' }
        }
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
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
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
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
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
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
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
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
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
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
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
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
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
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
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
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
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
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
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
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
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
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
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
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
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
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Webinar',
        turns: 8,
        campaign: 'Biotech Solutions Q3',
        campaignUrl: '#'
    },
    {
        id: 'be-014',
        name: 'Harper Diaz',
        nameUrl: '#',
        title: 'VP Customer Success',
        company: 'Orion Cloudworks',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-13',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Web',
        turns: 15,
        campaign: 'Enterprise Success Push',
        campaignUrl: '#'
    },
    {
        id: 'be-015',
        name: 'Jamal Foster',
        nameUrl: '#',
        title: 'Director of Growth',
        company: 'Cascade Fintech',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-14',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Referral',
        turns: 13,
        campaign: 'Fintech Growth Wave',
        campaignUrl: '#'
    },
    {
        id: 'be-016',
        name: 'Sanjay Kapoor',
        nameUrl: '#',
        title: 'Head of Revenue Ops',
        company: 'Meridian Robotics',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-15',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 17,
        campaign: 'Robotics Automation Lift',
        campaignUrl: '#'
    },
    {
        id: 'be-017',
        name: 'Eleanor Fox',
        nameUrl: '#',
        title: 'Chief of Staff',
        company: 'Lumen Insurance',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-16',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Web',
        turns: 9,
        campaign: 'Insurance Modernization',
        campaignUrl: '#'
    },
    {
        id: 'be-018',
        name: 'Devon Nguyen',
        nameUrl: '#',
        title: 'Sales Enablement Lead',
        company: 'Terra Agritech',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-17',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Event',
        turns: 6,
        campaign: 'AgriTech Modernize',
        campaignUrl: '#'
    },
    {
        id: 'be-019',
        name: 'Priya Malhotra',
        nameUrl: '#',
        title: 'Enterprise Buyer',
        company: 'Halcyon Media',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-18',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Referral',
        turns: 8,
        campaign: 'Media Renewal Drive',
        campaignUrl: '#'
    },
    {
        id: 'be-020',
        name: 'Owen Blake',
        nameUrl: '#',
        title: 'Procurement Director',
        company: 'Redwood Semiconductors',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-19',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Web',
        turns: 3,
        campaign: 'Chip Supply Reset',
        campaignUrl: '#'
    },
    {
        id: 'be-021',
        name: 'Serena Alvarez',
        nameUrl: '#',
        title: 'Head of Partnerships',
        company: 'Northstar Energy',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-20',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Partner',
        turns: 7,
        campaign: 'Energy Partner Program',
        campaignUrl: '#'
    },
    {
        id: 'be-022',
        name: 'Tomás Ferreira',
        nameUrl: '#',
        title: 'Senior GTM Strategist',
        company: 'Aurora BioLabs',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-21',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Webinar',
        turns: 4,
        campaign: 'BioLabs Awareness',
        campaignUrl: '#'
    },
    {
        id: 'be-023',
        name: 'Yuki Tanaka',
        nameUrl: '#',
        title: 'Regional Head of Sales',
        company: 'Kestrel Aerospace',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-22',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Referral',
        turns: 11,
        campaign: 'Aerospace Modernize',
        campaignUrl: '#'
    },
    {
        id: 'be-024',
        name: 'Colette Beaumont',
        nameUrl: '#',
        title: 'Field Marketing Director',
        company: 'Solstice Hospitality',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-23',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Event',
        turns: 5,
        campaign: 'Hospitality Revamp',
        campaignUrl: '#'
    },
    {
        id: 'be-025',
        name: 'Rashid Al-Farsi',
        nameUrl: '#',
        title: 'Chief Commercial Officer',
        company: 'Bastion Legal Tech',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-24',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Web',
        turns: 6,
        campaign: 'Legal Tech Pipeline',
        campaignUrl: '#'
    },
    {
        id: 'be-026',
        name: 'Grace Sullivan',
        nameUrl: '#',
        title: 'VP Global Sales',
        company: 'Coastal Shipping Co.',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-25',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 12,
        campaign: 'Shipping Digital Push',
        campaignUrl: '#'
    },
    {
        id: 'be-027',
        name: 'Ravi Iyengar',
        nameUrl: '#',
        title: 'SVP Enterprise Sales',
        company: 'Prism Analytics',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-26',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Webinar',
        turns: 9,
        campaign: 'Analytics Enterprise Sweep',
        campaignUrl: '#'
    },
    {
        id: 'be-028',
        name: 'Bianca Rossi',
        nameUrl: '#',
        title: 'Head of Digital Transformation',
        company: 'Verano Wineries',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-27',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Event',
        turns: 7,
        campaign: 'Wine Direct-to-Consumer',
        campaignUrl: '#'
    },
    {
        id: 'be-029',
        name: 'Felix Andersen',
        nameUrl: '#',
        title: 'Director, Sales Systems',
        company: 'Polaris Retail Systems',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-28',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Referral',
        turns: 2,
        campaign: 'Retail Systems Reset',
        campaignUrl: '#'
    },
    {
        id: 'be-030',
        name: 'Amelia Cortez',
        nameUrl: '#',
        title: 'Senior Category Manager',
        company: 'Silverline Grocers',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-29',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Web',
        turns: 3,
        campaign: 'Grocery Omnichannel',
        campaignUrl: '#'
    },
    {
        id: 'be-031',
        name: 'Diego Salinas',
        nameUrl: '#',
        title: 'Ops Excellence Lead',
        company: 'Ironclad Manufacturing',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-06-30',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Webinar',
        turns: 1,
        campaign: 'Industrial Rollout',
        campaignUrl: '#'
    },
    // --- Active (5) ---
    {
        id: 'be-032',
        name: 'Naomi Chen',
        nameUrl: '#',
        title: 'Enterprise Buyer',
        company: 'Skyline Payments',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-01',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Web',
        turns: 19,
        campaign: 'Payments Growth Q3',
        campaignUrl: '#'
    },
    {
        id: 'be-033',
        name: 'Aiden Whitaker',
        nameUrl: '#',
        title: 'Director of Sales Ops',
        company: 'Beacon EdTech',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-02',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Event',
        turns: 12,
        campaign: 'EdTech Enterprise Wave',
        campaignUrl: '#'
    },
    {
        id: 'be-034',
        name: 'Sofia Márquez',
        nameUrl: '#',
        title: 'Head of Growth',
        company: 'Cirrus Weather Systems',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-03',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 16,
        campaign: 'Weather Data Enterprise',
        campaignUrl: '#'
    },
    {
        id: 'be-035',
        name: 'Malik Osei',
        nameUrl: '#',
        title: 'VP Commercial Strategy',
        company: 'Riverstone Insurance',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-04',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Referral',
        turns: 14,
        campaign: 'Insurance Growth Push',
        campaignUrl: '#'
    },
    {
        id: 'be-036',
        name: 'Wren Callahan',
        nameUrl: '#',
        title: 'Chief Revenue Officer',
        company: 'Foundry Analytics',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Excellent',
        sentimentIcon: 'utility:emoji_excellent',
        sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-05',
        statusLabel: 'Active',
        statusThemeClass: 'slds-theme_success',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 21,
        campaign: 'Analytics Enterprise Lift',
        campaignUrl: '#'
    },
    // --- Blocked (5) ---
    {
        id: 'be-037',
        name: 'Camille Roux',
        nameUrl: '#',
        title: 'Senior Procurement Lead',
        company: 'Terrace Building Supply',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-06',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Web',
        turns: 5,
        campaign: 'Construction Digitize',
        campaignUrl: '#'
    },
    {
        id: 'be-038',
        name: 'Tobias Klein',
        nameUrl: '#',
        title: 'Contracts Director',
        company: 'Hemlock Legal',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-07',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Referral',
        turns: 4,
        campaign: 'Legal Efficiency Drive',
        campaignUrl: '#'
    },
    {
        id: 'be-039',
        name: 'Indira Rao',
        nameUrl: '#',
        title: 'Purchasing Manager',
        company: 'Zephyr Textiles',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-08',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Webinar',
        turns: 3,
        campaign: 'Textile Modernize',
        campaignUrl: '#'
    },
    {
        id: 'be-040',
        name: 'Beckett Hoyle',
        nameUrl: '#',
        title: 'Senior Buyer',
        company: 'Prairie Grain Cooperative',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-09',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Event',
        turns: 6,
        campaign: 'AgTech Cooperative Push',
        campaignUrl: '#'
    },
    {
        id: 'be-041',
        name: 'Halima Yusuf',
        nameUrl: '#',
        title: 'Director of Vendor Management',
        company: 'Cobalt Airlines',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-10',
        statusLabel: 'Blocked',
        statusThemeClass: 'slds-theme_shade',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Partner',
        turns: 2,
        campaign: 'Airline Vendor Reset',
        campaignUrl: '#'
    },
    // --- Flagged (5) ---
    {
        id: 'be-042',
        name: 'Julieta Vega',
        nameUrl: '#',
        title: 'Head of Marketing',
        company: 'Anchor Publishing',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-11',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Web',
        turns: 5,
        campaign: 'Publishing Digital Wave',
        campaignUrl: '#'
    },
    {
        id: 'be-043',
        name: 'Hiroshi Sato',
        nameUrl: '#',
        title: 'Regional Sales Director',
        company: 'Tanager Robotics',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-12',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Referral',
        turns: 7,
        campaign: 'Robotics Regional Sweep',
        campaignUrl: '#'
    },
    {
        id: 'be-044',
        name: 'Anders Lindberg',
        nameUrl: '#',
        title: 'VP Product Marketing',
        company: 'Aurora Sports',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-13',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Webinar',
        turns: 4,
        campaign: 'Sportstech Renewal',
        campaignUrl: '#'
    },
    {
        id: 'be-045',
        name: 'Xiuying Zhao',
        nameUrl: '#',
        title: 'Head of Digital Products',
        company: 'Verdant Consumer Goods',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-14',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Event',
        turns: 6,
        campaign: 'CPG Digital Lift',
        campaignUrl: '#'
    },
    {
        id: 'be-046',
        name: 'Priscilla Hong',
        nameUrl: '#',
        title: 'Director of Commercial Excellence',
        company: 'Meadowlark Hospitality Group',
        assignedTo: 'Hunter Agent',
        sentiment: 'Good',
        sentimentIcon: 'utility:emoji_good',
        sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-15',
        statusLabel: 'Flagged',
        statusThemeClass: 'slds-theme_warning',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Web',
        turns: 8,
        campaign: 'Hospitality Excellence',
        campaignUrl: '#'
    },
    // --- Escalated (5) ---
    {
        id: 'be-047',
        name: 'Micah Sinclair',
        nameUrl: '#',
        title: 'General Counsel',
        company: 'Cardinal Federal Bank',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-16',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Partner',
        turns: 11,
        campaign: 'Federal Bank Compliance',
        campaignUrl: '#'
    },
    {
        id: 'be-048',
        name: 'Petra Novak',
        nameUrl: '#',
        title: 'Chief Technology Officer',
        company: 'Arclight Digital',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-17',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Referral',
        turns: 9,
        campaign: 'Digital Enterprise Redo',
        campaignUrl: '#'
    },
    {
        id: 'be-049',
        name: 'Rocco Bianchi',
        nameUrl: '#',
        title: 'SVP Operations',
        company: 'Palladium Automotive',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-18',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Event',
        turns: 12,
        campaign: 'Automotive Enterprise Reset',
        campaignUrl: '#'
    },
    {
        id: 'be-050',
        name: 'Fatima Sylla',
        nameUrl: '#',
        title: 'Head of Data Governance',
        company: 'Aurelian Life Sciences',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-19',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Warm',
        qualificationThemeClass: 'slds-theme_warning',
        source: 'Webinar',
        turns: 8,
        campaign: 'Life Sciences Governance',
        campaignUrl: '#'
    },
    {
        id: 'be-051',
        name: 'Elliot Vance',
        nameUrl: '#',
        title: 'Managing Director',
        company: 'Halyard Maritime',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-20',
        statusLabel: 'Escalated',
        statusThemeClass: 'slds-theme_error',
        owner: 'Derek Cole',
        ownerUrl: '#',
        qualificationLabel: 'Hot',
        qualificationThemeClass: 'slds-theme_error',
        source: 'Web',
        turns: 13,
        campaign: 'Maritime Fleet Modernize',
        campaignUrl: '#'
    },
    // --- Error (5) ---
    {
        id: 'be-052',
        name: 'Vera Petrov',
        nameUrl: '#',
        title: 'IT Systems Administrator',
        company: 'Boulder Restaurants Inc.',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-21',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Priya Shah',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Referral',
        turns: 1,
        campaign: 'Restaurant Systems Retry',
        campaignUrl: '#'
    },
    {
        id: 'be-053',
        name: 'Ismail Bakar',
        nameUrl: '#',
        title: 'Data Integration Lead',
        company: 'Cypress Utilities',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-22',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Oliver Grant',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Web',
        turns: 2,
        campaign: 'Utility Data Integration',
        campaignUrl: '#'
    },
    {
        id: 'be-054',
        name: 'Elena Sarkisyan',
        nameUrl: '#',
        title: 'Head of Field Service',
        company: 'Whetstone Home Repair',
        assignedTo: 'Pipeline Management Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-23',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Nora Kim',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Event',
        turns: 1,
        campaign: 'Field Service Redo',
        campaignUrl: '#'
    },
    {
        id: 'be-055',
        name: 'Kwame Boateng',
        nameUrl: '#',
        title: 'Marketing Operations Manager',
        company: 'Sable Direct-to-Consumer',
        assignedTo: 'Buyer Engagement Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Email',
        channelIcon: 'utility:email',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-24',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Sophia Tran',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Webinar',
        turns: 3,
        campaign: 'D2C Restart',
        campaignUrl: '#'
    },
    {
        id: 'be-056',
        name: 'Lilya Andreev',
        nameUrl: '#',
        title: 'Business Systems Analyst',
        company: 'Beacon Rail',
        assignedTo: 'Hunter Agent',
        sentiment: 'Bad',
        sentimentIcon: 'utility:emoji_bad',
        sentimentStyle: 'color: var(--slds-g-color-error-base-40);',
        channel: 'Chat',
        channelIcon: 'utility:chat',
        channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);',
        firstEngagement: '2026-07-25',
        statusLabel: 'Error',
        statusThemeClass: 'slds-theme_error',
        owner: 'Monica Ray',
        ownerUrl: '#',
        qualificationLabel: 'Not Rated',
        qualificationThemeClass: 'slds-theme_success',
        source: 'Partner',
        turns: 1,
        campaign: 'Rail Analytics Retry',
        campaignUrl: '#'
    },
    // --- Active (6) ---
    { id: 'be-057', name: 'Amara Njeri', nameUrl: '#', title: 'VP Field Operations', company: 'Sundial Solar', assignedTo: 'Buyer Engagement Agent', sentiment: 'Excellent', sentimentIcon: 'utility:emoji_excellent', sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-07-26', statusLabel: 'Active', statusThemeClass: 'slds-theme_success', owner: 'Monica Ray', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Partner', turns: 17, campaign: 'Solar Enterprise Wave', campaignUrl: '#' },
    { id: 'be-058', name: 'Sebastian Reyes', nameUrl: '#', title: 'Growth Marketing Lead', company: 'Vortex Streaming', assignedTo: 'Buyer Engagement Agent', sentiment: 'Good', sentimentIcon: 'utility:emoji_good', sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-07-27', statusLabel: 'Active', statusThemeClass: 'slds-theme_success', owner: 'Nora Kim', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Web', turns: 13, campaign: 'Media Streaming Push', campaignUrl: '#' },
    { id: 'be-059', name: 'Hana Delgado', nameUrl: '#', title: 'Head of Customer Marketing', company: 'Compass Learning', assignedTo: 'Pipeline Management Agent', sentiment: 'Excellent', sentimentIcon: 'utility:emoji_excellent', sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-07-28', statusLabel: 'Active', statusThemeClass: 'slds-theme_success', owner: 'Oliver Grant', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Event', turns: 18, campaign: 'Learning Enterprise Q3', campaignUrl: '#' },
    { id: 'be-060', name: 'Byron Whitmore', nameUrl: '#', title: 'Chief Growth Officer', company: 'Ember Consumer Brands', assignedTo: 'Buyer Engagement Agent', sentiment: 'Excellent', sentimentIcon: 'utility:emoji_excellent', sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-07-29', statusLabel: 'Active', statusThemeClass: 'slds-theme_success', owner: 'Sophia Tran', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Referral', turns: 20, campaign: 'CPG Brand Growth', campaignUrl: '#' },
    { id: 'be-061', name: 'Yara Haddad', nameUrl: '#', title: 'Director of Revenue', company: 'Peregrine Air Cargo', assignedTo: 'Hunter Agent', sentiment: 'Good', sentimentIcon: 'utility:emoji_good', sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-07-30', statusLabel: 'Active', statusThemeClass: 'slds-theme_success', owner: 'Monica Ray', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Partner', turns: 14, campaign: 'Air Cargo Modernize', campaignUrl: '#' },
    { id: 'be-062', name: 'Jonas Weber', nameUrl: '#', title: 'SVP Digital Commerce', company: 'Kilnwood Home Goods', assignedTo: 'Buyer Engagement Agent', sentiment: 'Excellent', sentimentIcon: 'utility:emoji_excellent', sentimentStyle: 'color: var(--slds-g-color-palette-teal-50);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-07-31', statusLabel: 'Active', statusThemeClass: 'slds-theme_success', owner: 'Nora Kim', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Web', turns: 22, campaign: 'Home Goods D2C', campaignUrl: '#' },
    // --- Blocked (6) ---
    { id: 'be-063', name: 'Vivienne Chastain', nameUrl: '#', title: 'Sourcing Manager', company: 'Cascadia Beverages', assignedTo: 'Hunter Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-01', statusLabel: 'Blocked', statusThemeClass: 'slds-theme_shade', owner: 'Priya Shah', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Event', turns: 3, campaign: 'Beverages Sourcing Reset', campaignUrl: '#' },
    { id: 'be-064', name: 'Adaeze Onyekachi', nameUrl: '#', title: 'Head of Procurement', company: 'Everest Chemicals', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-02', statusLabel: 'Blocked', statusThemeClass: 'slds-theme_shade', owner: 'Derek Cole', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Referral', turns: 4, campaign: 'Chemicals Vendor Reset', campaignUrl: '#' },
    { id: 'be-065', name: 'Emeka Adeyemi', nameUrl: '#', title: 'Contracts Manager', company: 'Basalt Bricks', assignedTo: 'Pipeline Management Agent', sentiment: 'Good', sentimentIcon: 'utility:emoji_good', sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-03', statusLabel: 'Blocked', statusThemeClass: 'slds-theme_shade', owner: 'Oliver Grant', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Web', turns: 5, campaign: 'Construction Materials Q3', campaignUrl: '#' },
    { id: 'be-066', name: 'Tuva Espen', nameUrl: '#', title: 'Purchasing Lead', company: 'Fjord Outdoor Apparel', assignedTo: 'Hunter Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-04', statusLabel: 'Blocked', statusThemeClass: 'slds-theme_shade', owner: 'Priya Shah', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Partner', turns: 2, campaign: 'Outdoor Retail Reset', campaignUrl: '#' },
    { id: 'be-067', name: 'Wallace Moreno', nameUrl: '#', title: 'Head of Supplier Ops', company: 'Nightingale Medical', assignedTo: 'Buyer Engagement Agent', sentiment: 'Good', sentimentIcon: 'utility:emoji_good', sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-05', statusLabel: 'Blocked', statusThemeClass: 'slds-theme_shade', owner: 'Sophia Tran', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Webinar', turns: 6, campaign: 'Medical Supplier Reset', campaignUrl: '#' },
    { id: 'be-068', name: 'Selene Aldridge', nameUrl: '#', title: 'VP Vendor Strategy', company: 'Willowbrook Hotels', assignedTo: 'Pipeline Management Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-06', statusLabel: 'Blocked', statusThemeClass: 'slds-theme_shade', owner: 'Nora Kim', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Event', turns: 3, campaign: 'Hospitality Vendor Redo', campaignUrl: '#' },
    // --- Flagged (6) ---
    { id: 'be-069', name: 'Ronan Fitzgerald', nameUrl: '#', title: 'Enterprise AE', company: 'Cliffwood Music', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-07', statusLabel: 'Flagged', statusThemeClass: 'slds-theme_warning', owner: 'Oliver Grant', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Referral', turns: 5, campaign: 'Music Enterprise', campaignUrl: '#' },
    { id: 'be-070', name: 'Ines Batista', nameUrl: '#', title: 'Head of Digital', company: 'Solano Fashion Group', assignedTo: 'Hunter Agent', sentiment: 'Good', sentimentIcon: 'utility:emoji_good', sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-08', statusLabel: 'Flagged', statusThemeClass: 'slds-theme_warning', owner: 'Priya Shah', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Web', turns: 7, campaign: 'Fashion D2C Wave', campaignUrl: '#' },
    { id: 'be-071', name: 'Kaspar Milošević', nameUrl: '#', title: 'SVP Consumer Marketing', company: 'Riparian Beauty', assignedTo: 'Pipeline Management Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-09', statusLabel: 'Flagged', statusThemeClass: 'slds-theme_warning', owner: 'Nora Kim', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Event', turns: 6, campaign: 'Beauty Enterprise', campaignUrl: '#' },
    { id: 'be-072', name: 'Layla Habibi', nameUrl: '#', title: 'Head of Loyalty', company: 'Marigold Grocery', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-10', statusLabel: 'Flagged', statusThemeClass: 'slds-theme_warning', owner: 'Derek Cole', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Referral', turns: 4, campaign: 'Grocery Loyalty', campaignUrl: '#' },
    { id: 'be-073', name: 'Aroon Mahesh', nameUrl: '#', title: 'Director Digital Media', company: 'Ravenline News', assignedTo: 'Hunter Agent', sentiment: 'Good', sentimentIcon: 'utility:emoji_good', sentimentStyle: 'color: var(--slds-g-color-neutral-base-50);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-11', statusLabel: 'Flagged', statusThemeClass: 'slds-theme_warning', owner: 'Monica Ray', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Webinar', turns: 8, campaign: 'News Digital Wave', campaignUrl: '#' },
    { id: 'be-074', name: 'Cassia Marchetti', nameUrl: '#', title: 'Head of Retail Media', company: 'Verano Winery Group', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-12', statusLabel: 'Flagged', statusThemeClass: 'slds-theme_warning', owner: 'Sophia Tran', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Event', turns: 5, campaign: 'Winery Retail Media', campaignUrl: '#' },
    // --- Escalated (6) ---
    { id: 'be-075', name: 'Nadine Al-Khoury', nameUrl: '#', title: 'Chief Risk Officer', company: 'Steelcrest Bank', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-13', statusLabel: 'Escalated', statusThemeClass: 'slds-theme_error', owner: 'Priya Shah', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Web', turns: 12, campaign: 'Bank Risk Modernize', campaignUrl: '#' },
    { id: 'be-076', name: 'Tomas Sanchez', nameUrl: '#', title: 'Chief Product Officer', company: 'Aurelia Health Insurance', assignedTo: 'Hunter Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-14', statusLabel: 'Escalated', statusThemeClass: 'slds-theme_error', owner: 'Monica Ray', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Partner', turns: 10, campaign: 'Insurance Modernize', campaignUrl: '#' },
    { id: 'be-077', name: 'Ainsley Ferrari', nameUrl: '#', title: 'Head of Data Privacy', company: 'Cambria Biotech', assignedTo: 'Pipeline Management Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-15', statusLabel: 'Escalated', statusThemeClass: 'slds-theme_error', owner: 'Nora Kim', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Referral', turns: 11, campaign: 'Biotech Privacy', campaignUrl: '#' },
    { id: 'be-078', name: 'Kwesi Aboagye', nameUrl: '#', title: 'VP Enterprise Sales', company: 'Bramble Media Group', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-16', statusLabel: 'Escalated', statusThemeClass: 'slds-theme_error', owner: 'Oliver Grant', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Event', turns: 9, campaign: 'Media Enterprise Reset', campaignUrl: '#' },
    { id: 'be-079', name: 'Dara Simeone', nameUrl: '#', title: 'Chief Compliance Officer', company: 'Windham Federal Credit Union', assignedTo: 'Hunter Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-17', statusLabel: 'Escalated', statusThemeClass: 'slds-theme_error', owner: 'Derek Cole', ownerUrl: '#', qualificationLabel: 'Hot', qualificationThemeClass: 'slds-theme_error', source: 'Webinar', turns: 13, campaign: 'CU Compliance Wave', campaignUrl: '#' },
    { id: 'be-080', name: 'Ozzy Nakamura', nameUrl: '#', title: 'General Manager', company: 'Ashford Manufacturing', assignedTo: 'Pipeline Management Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-18', statusLabel: 'Escalated', statusThemeClass: 'slds-theme_error', owner: 'Sophia Tran', ownerUrl: '#', qualificationLabel: 'Warm', qualificationThemeClass: 'slds-theme_warning', source: 'Web', turns: 10, campaign: 'Manufacturing Escalation', campaignUrl: '#' },
    // --- Error (6) ---
    { id: 'be-081', name: 'Freya Berg', nameUrl: '#', title: 'Middleware Engineer', company: 'Torrent Delivery Co.', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-19', statusLabel: 'Error', statusThemeClass: 'slds-theme_error', owner: 'Priya Shah', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Web', turns: 2, campaign: 'Delivery Integration Fix', campaignUrl: '#' },
    { id: 'be-082', name: 'Reyansh Iyer', nameUrl: '#', title: 'Solutions Engineer', company: 'Quill & Cadence Publishing', assignedTo: 'Hunter Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-20', statusLabel: 'Error', statusThemeClass: 'slds-theme_error', owner: 'Nora Kim', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Partner', turns: 1, campaign: 'Publishing Systems Fix', campaignUrl: '#' },
    { id: 'be-083', name: 'Ariadne Papadopoulos', nameUrl: '#', title: 'Data Ops Lead', company: 'Ostara Cosmetics', assignedTo: 'Pipeline Management Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-21', statusLabel: 'Error', statusThemeClass: 'slds-theme_error', owner: 'Oliver Grant', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Referral', turns: 3, campaign: 'Cosmetics Data Fix', campaignUrl: '#' },
    { id: 'be-084', name: 'Beatrix Halligan', nameUrl: '#', title: 'Head of Analytics', company: 'Rosewood Furniture Group', assignedTo: 'Buyer Engagement Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-22', statusLabel: 'Error', statusThemeClass: 'slds-theme_error', owner: 'Sophia Tran', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Event', turns: 2, campaign: 'Furniture Analytics Fix', campaignUrl: '#' },
    { id: 'be-085', name: 'Salvador Ortiz', nameUrl: '#', title: 'Application Support Manager', company: 'Highfield Auto Parts', assignedTo: 'Hunter Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Email', channelIcon: 'utility:email', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-23', statusLabel: 'Error', statusThemeClass: 'slds-theme_error', owner: 'Monica Ray', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Web', turns: 1, campaign: 'Auto Parts App Fix', campaignUrl: '#' },
    { id: 'be-086', name: 'Marisol Fuentes', nameUrl: '#', title: 'Systems Integration Lead', company: 'Palmyra Cargo Rail', assignedTo: 'Pipeline Management Agent', sentiment: 'Bad', sentimentIcon: 'utility:emoji_bad', sentimentStyle: 'color: var(--slds-g-color-error-base-40);', channel: 'Chat', channelIcon: 'utility:chat', channelStyle: '--slds-s-icon-color-foreground: var(--slds-g-color-neutral-base-50);', firstEngagement: '2026-08-24', statusLabel: 'Error', statusThemeClass: 'slds-theme_error', owner: 'Derek Cole', ownerUrl: '#', qualificationLabel: 'Not Rated', qualificationThemeClass: 'slds-theme_success', source: 'Webinar', turns: 2, campaign: 'Cargo Rail Integration', campaignUrl: '#' },
];

// Add another balanced set across Active, Blocked, Flagged, Escalated,
// and Error so every Buyer Engagement KPI filter has enough rows to scroll.
const ADDITIONAL_BUYER_NAMES = [
    'Amina Okafor', 'Theo Laurent', 'Mei Tanaka', 'Rafael Costa',
    'Noura Mansour', 'Elias Novak', 'Chiamaka Eze', 'Sofia Lindberg',
    'Mateo Alvarez', 'Anika Mehta', 'Daniel Cho', 'Leila Rahimi',
    'Idris Bello', 'Camille Dubois', 'Haruto Sato', 'Lucia Romano',
    'Omar Haddad', 'Freja Nielsen', 'Nikhil Rao', 'Elena Petrescu',
    'Samira Diallo', 'Jonas Müller', 'Valentina Cruz', 'Arjun Kapoor',
    'Marta Kowalska', 'Kofi Mensah', 'Aya Nakamori', 'Tomás Ferreira',
    'Zara Ibrahim', 'Noah Andersen'
];

// Four of these rows' statuses are a bucket in their own right, and the
// stamp `assignMonitorSegments` hands out is index-based, so on its own it
// will drop an Error row into Active Outreach. These claim their rows.
//
// Blocked goes to Needs Review, alongside Flagged and Escalated. All three
// are a live conversation waiting on a person, which is what Active
// Outreach means here, and a send the guardrail stopped is the plainest
// case of one. It is the opposite of a completed outreach: nothing went
// out, so there is no outcome to record.
const STATUS_SEGMENT = {
    Error: { kpiId: 'incomplete-outreach', subKpiId: 'errors' },
    Blocked: { kpiId: 'active-outreach', subKpiId: 'needs-review' },
    Flagged: { kpiId: 'active-outreach', subKpiId: 'flagged' },
    Escalated: { kpiId: 'active-outreach', subKpiId: 'escalated' }
};

const CLAIMED_SUBKPIS = new Set(
    Object.values(STATUS_SEGMENT).map((segment) => segment.subKpiId)
);

// The pills left over once the statuses above have taken theirs, per KPI.
// Four of five statuses now claim a pill, so what remains is thin and has
// to be shared out rather than pooled on one pill, or a pill lands on a
// one-row table under a five-figure count.
const OPEN_SUBKPIS = new Map(
    BUYER_MONITOR_KPIS.filter((kpi) => kpi.share > 0).map((kpi) => [
        kpi.id,
        kpi.subKpis.map((sub) => sub.id).filter((id) => !CLAIMED_SUBKPIS.has(id))
    ])
);

// Reconcile the index-based stamp with the status the row already shows, so
// no pill contradicts its own rows: Active Outreach holds no errors, and
// Blocked / Flagged / Escalated / Errors hold nothing but their own status.
// Everything else keeps the KPI it was stamped with, which is what sizes
// the buckets, and is dealt round-robin across that KPI's open pills.
function alignSegmentsToStatus(rows) {
    const cursor = new Map();
    return rows.map((row) => {
        const claimed = STATUS_SEGMENT[row.statusLabel];
        if (claimed) {
            return { ...row, ...claimed };
        }
        const open = OPEN_SUBKPIS.get(row.kpiId);
        if (!open || !open.length) {
            return row;
        }
        const nth = cursor.get(row.kpiId) ?? 0;
        cursor.set(row.kpiId, nth + 1);
        return { ...row, subKpiId: open[nth % open.length] };
    });
}

// Stamped with Monitor KPI / sub-KPI buckets so the table drills down
// from Records Assigned the same way every other agent's table does.
// Stamped from the buyer catalog specifically: its pills (Flagged,
// Escalated, Webinar Registration) do not exist in the default one.
const BUYER_ROWS = alignSegmentsToStatus(
    assignMonitorSegments(
        [
            ...ROWS,
            ...ADDITIONAL_BUYER_NAMES.map((name, index) => ({
                ...ROWS[ROWS.length - ADDITIONAL_BUYER_NAMES.length + index],
                id: `be-${String(ROWS.length + index + 1).padStart(3, '0')}`,
                name
            }))
        ],
        BUYER_MONITOR_KPIS
    )
);

export default class BuyerEngagementAgentView extends LightningElement {
    _statusFilter;
    _appliedFilters;
    _kpiId;
    _subKpiId;

    @api
    get statusFilter() {
        return this._statusFilter;
    }
    set statusFilter(value) {
        this._statusFilter = value;
        this._requestRows();
    }

    // Applied filters from <ui-filter-panel>. Shape:
    // { status: [labels], channel: [labels], sentiment: [labels], ... }
    @api
    get appliedFilters() {
        return this._appliedFilters;
    }
    set appliedFilters(value) {
        this._appliedFilters = value;
        this._requestRows();
    }

    // Monitor KPI selection. Empty sub-KPI means "all rows in this KPI".
    @api
    get kpiId() {
        return this._kpiId;
    }
    set kpiId(value) {
        this._kpiId = value;
        this._requestRows();
    }

    @api
    get subKpiId() {
        return this._subKpiId;
    }
    set subKpiId(value) {
        this._subKpiId = value;
        this._requestRows();
    }

    columns = COLUMNS;

    /**
     * Mounts only the rows that fit the scroll viewport (plus a small
     * buffer) and grows as you scroll. `data` still carries the whole
     * filtered set, so counts, sorting, and scrolling are unaffected:
     * this only bounds how many rows exist in the DOM at once. Each row
     * here is 14 cells, five of them custom cell components, so the row
     * count is what a KPI switch actually pays for.
     *
     * `rowHeight` is left at the datatable default (30.5px), which
     * underestimates these rows. Underestimating renders a few more rows
     * than strictly needed, which is the safe direction: overestimating
     * would leave blank space below the last row until you scrolled.
     */
    renderConfig = { viewportRendering: true };

    _rows = [];
    _rowsKey = null;
    _pendingKey = null;
    _connected = false;

    connectedCallback() {
        this._rebuildRows();
        this._connected = true;
    }

    disconnectedCallback() {
        this._pendingKey = null;
    }

    _currentKey() {
        return JSON.stringify([
            this._kpiId,
            this._subKpiId,
            this._statusFilter,
            this._appliedFilters ?? {}
        ]);
    }

    /**
     * Holds the current rows on screen for one frame so the KPI selection
     * can paint without the table rebuild in the same render cycle, then
     * swaps the rows in. There is no intermediate empty state: the old
     * table is visible right up to the moment the new one replaces it.
     * Rapid KPI clicks supersede each other, so only the final selection
     * is ever rendered.
     */
    _requestRows() {
        if (!this._connected) return;
        const key = this._currentKey();
        if (key === this._rowsKey) {
            // Back to what is already on screen. Cancel any pending swap.
            this._pendingKey = null;
            return;
        }
        if (key === this._pendingKey) return;
        this._pendingKey = key;

        afterNextPaint(() => {
            if (this._pendingKey !== key) return;
            this._pendingKey = null;
            this._rebuildRows();
        });
    }

    /**
     * Filters into `_rows` rather than from a getter. The datatable
     * re-normalizes every cell when `data` changes identity, and a
     * filtering getter returns a new array on each access, so the table
     * rebuilt itself on every unrelated re-render. The key guard also
     * collapses the several property writes Monitor makes per change
     * into one rebuild.
     */
    _rebuildRows() {
        const key = this._currentKey();
        if (key === this._rowsKey) return;
        this._rowsKey = key;

        const applied = this._appliedFilters ?? {};
        let out = filterByMonitorSegment(BUYER_ROWS, this._kpiId, this._subKpiId);
        const targetStatus = PICKER_TO_STATUS[this._statusFilter];
        if (targetStatus) {
            out = out.filter((row) => row.statusLabel === targetStatus);
        }
        for (const [facetId, values] of Object.entries(applied)) {
            if (!Array.isArray(values) || values.length === 0) continue;
            const rowField = FACET_TO_ROW_FIELD[facetId];
            if (!rowField) continue;
            const set = new Set(values);
            out = out.filter((row) => set.has(row[rowField]));
        }
        this._rows = out;
    }

    get rows() {
        return this._rows;
    }

    handleRowAction(event) {
        event.stopPropagation();
    }

    handlePreview(event) {
        event.stopPropagation();
        const recordId = event.detail?.recordId;
        const row = BUYER_ROWS.find((r) => r.id === recordId);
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
