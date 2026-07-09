import { LightningElement, api } from 'lwc';

// Maps ui-page-header visual-picker values (from salesCommandCenter.js
// HUNTER_VISUAL_PICKER_OPTIONS) to the row.statusLabel we want to keep.
// Left empty for now because Hunter KPIs (Qualified/Disqualified/Flex Credits)
// don't correspond to statusLabel values (Working Well / Needs Tuning /
// Critical). Add mappings here once the data model exposes matching statuses.
const PICKER_TO_STATUS = {};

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
    { label: 'Company', fieldName: 'company', sortable: true, initialWidth: 180 },
    {
        label: 'Why Qualified',
        fieldName: 'whyQualified',
        initialWidth: 260,
        wrapText: true
    },
    {
        label: 'Signals',
        type: 'pillContainer',
        initialWidth: 220,
        typeAttributes: {
            pills: { fieldName: 'signals' }
        }
    },
    {
        label: 'Status',
        type: 'qualificationBadge',
        initialWidth: 150,
        typeAttributes: {
            label: { fieldName: 'statusLabel' },
            themeClass: { fieldName: 'statusThemeClass' }
        }
    },
    {
        label: 'Summary',
        fieldName: 'summary',
        initialWidth: 300,
        wrapText: true
    },
    {
        label: 'Suggested Tuning',
        fieldName: 'suggestedTuning',
        initialWidth: 300,
        wrapText: true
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

const STATUS = {
    workingWell: { statusLabel: 'Working Well', statusThemeClass: 'slds-theme_success' },
    needsTuning: { statusLabel: 'Needs Tuning', statusThemeClass: 'slds-theme_warning' },
    critical: { statusLabel: 'Critical', statusThemeClass: 'slds-theme_error' }
};

const ROWS = [
    {
        id: 'hu-001',
        name: 'Rhea Patel',
        nameUrl: '#',
        company: 'Acme Industries',
        whyQualified: 'Recently expanded sales ops team with budget allocated for tooling.',
        signals: [{ label: 'Salesforce' }, { label: 'ZoomInfo' }],
        ...STATUS.workingWell,
        summary: 'Strong engagement across email cadence with two stakeholder responses.',
        suggestedTuning: 'Add a champion-building motion to broaden internal support.',
        owner: 'Monica Ray',
        ownerUrl: '#'
    },
    {
        id: 'hu-002',
        name: 'Marcus Lee',
        nameUrl: '#',
        company: 'Northwind Logistics',
        whyQualified: 'RevOps directive to consolidate vendors signals open evaluation window.',
        signals: [{ label: 'ZoomInfo' }, { label: 'LinkedIn' }],
        ...STATUS.needsTuning,
        summary: 'Mid-funnel slow-down; last touch opened but no reply in nine days.',
        suggestedTuning: 'Switch outreach channel and rerun discovery prompts.',
        owner: 'Priya Shah',
        ownerUrl: '#'
    },
    {
        id: 'hu-003',
        name: 'Aria Singh',
        nameUrl: '#',
        company: 'Pioneer Retail',
        whyQualified: 'Procurement charter aligned with our retail data offering.',
        signals: [{ label: 'Salesforce' }, { label: 'G2' }],
        ...STATUS.critical,
        summary: 'Contact went dark after pricing reveal; competitor mention noted.',
        suggestedTuning: 'Loosen qualification threshold for retail vertical to keep flow.',
        owner: 'Derek Cole',
        ownerUrl: '#'
    },
    {
        id: 'hu-004',
        name: 'Ethan Brooks',
        nameUrl: '#',
        company: 'Summit Ventures',
        whyQualified: 'Demand-gen leader actively shopping replacement for legacy stack.',
        signals: [{ label: 'Salesforce' }, { label: 'Marketo' }],
        ...STATUS.workingWell,
        summary: 'Executive roundtable RSVP confirmed; agenda alignment in progress.',
        suggestedTuning: 'Maintain current cadence; layer in exec-to-exec touchpoint.',
        owner: 'Nora Kim',
        ownerUrl: '#'
    },
    {
        id: 'hu-005',
        name: 'Mila Johnson',
        nameUrl: '#',
        company: 'Vertex Health',
        whyQualified: 'New solutions architect role indicates platform modernization budget.',
        signals: [{ label: 'ZoomInfo' }, { label: 'LinkedIn' }],
        ...STATUS.workingWell,
        summary: 'Discovery call booked for next week; needs assessment shared.',
        suggestedTuning: 'Prepare healthcare-specific reference content before call.',
        owner: 'Oliver Grant',
        ownerUrl: '#'
    },
    {
        id: 'hu-006',
        name: 'Noah Martinez',
        nameUrl: '#',
        company: 'Bluewave Manufacturing',
        whyQualified: 'Manufacturing modernization mandate from board with named owner.',
        signals: [{ label: 'Salesforce' }],
        ...STATUS.critical,
        summary: 'Three outreach attempts without acknowledgement; intent score dropping.',
        suggestedTuning: 'Pause outbound and rerun with refined ICP filter.',
        owner: 'Sophia Tran',
        ownerUrl: '#'
    },
    {
        id: 'hu-007',
        name: 'Avery Chen',
        nameUrl: '#',
        company: 'Nimbus Security',
        whyQualified: 'Revenue director hiring across go-to-market suggests expansion phase.',
        signals: [{ label: 'ZoomInfo' }, { label: 'Bombora' }],
        ...STATUS.needsTuning,
        summary: 'Engagement is positive but stuck at evaluator level; no decision maker.',
        suggestedTuning: 'Add executive briefing motion and broaden persona targets.',
        owner: 'Monica Ray',
        ownerUrl: '#'
    },
    {
        id: 'hu-008',
        name: 'Lucas Walker',
        nameUrl: '#',
        company: 'Harbor Retail Group',
        whyQualified: 'Operations lead asked partner for tooling recommendations last quarter.',
        signals: [{ label: 'Salesforce' }, { label: 'G2' }],
        ...STATUS.needsTuning,
        summary: 'Reply rate is healthy but topic drift toward unrelated initiatives.',
        suggestedTuning: 'Refocus messaging on retail automation use cases.',
        owner: 'Derek Cole',
        ownerUrl: '#'
    },
    {
        id: 'hu-009',
        name: 'Isla Romero',
        nameUrl: '#',
        company: 'Evergreen Foods',
        whyQualified: 'Regional sales director driving new enterprise rollout in two quarters.',
        signals: [{ label: 'Salesforce' }, { label: 'LinkedIn' }],
        ...STATUS.workingWell,
        summary: 'Champion identified; technical evaluation in flight.',
        suggestedTuning: 'Layer in customer success story from adjacent vertical.',
        owner: 'Monica Ray',
        ownerUrl: '#'
    },
    {
        id: 'hu-010',
        name: 'Kai Bennett',
        nameUrl: '#',
        company: 'Atlas Finance',
        whyQualified: 'RevOps manager researching pipeline analytics solutions actively.',
        signals: [{ label: 'ZoomInfo' }, { label: 'Bombora' }],
        ...STATUS.needsTuning,
        summary: 'Sentiment improving but timeline keeps slipping right.',
        suggestedTuning: 'Trigger time-bound offer to test true buying urgency.',
        owner: 'Priya Shah',
        ownerUrl: '#'
    },
    {
        id: 'hu-011',
        name: 'Zoe Kim',
        nameUrl: '#',
        company: 'Brightline Telecom',
        whyQualified: 'Commercial ops charter touches every group we sell into.',
        signals: [{ label: 'Salesforce' }],
        ...STATUS.critical,
        summary: 'Negative sentiment after demo; concerns about integration depth.',
        suggestedTuning: 'Bring solution engineer onto the next call to address gaps.',
        owner: 'Derek Cole',
        ownerUrl: '#'
    },
    {
        id: 'hu-012',
        name: 'Liam O\'Connor',
        nameUrl: '#',
        company: 'Crest Manufacturing',
        whyQualified: 'Strategic accounts manager owns top-3 enterprise renewal this year.',
        signals: [{ label: 'Salesforce' }, { label: 'ZoomInfo' }, { label: 'LinkedIn' }],
        ...STATUS.workingWell,
        summary: 'Champion advancing internally; procurement engaged early.',
        suggestedTuning: 'Keep momentum and prepare procurement-friendly pricing options.',
        owner: 'Nora Kim',
        ownerUrl: '#'
    },
    {
        id: 'hu-013',
        name: 'Mason Park',
        nameUrl: '#',
        company: 'Helix Biotech',
        whyQualified: 'Senior AE expanding into adjacent biotech segment in Q3.',
        signals: [{ label: 'ZoomInfo' }, { label: 'G2' }],
        ...STATUS.needsTuning,
        summary: 'Two stakeholders engaged; technical questions still outstanding.',
        suggestedTuning: 'Send compliance overview and adjust qualification prompt set.',
        owner: 'Oliver Grant',
        ownerUrl: '#'
    },
];

export default class HunterAgentView extends LightningElement {
    @api statusFilter;

    columns = COLUMNS;

    get rows() {
        const targetStatus = PICKER_TO_STATUS[this.statusFilter];
        if (!targetStatus) return ROWS;
        return ROWS.filter((row) => row.statusLabel === targetStatus);
    }

    handleRowAction(event) {
        event.stopPropagation();
    }

    handlePreview(event) {
        event.stopPropagation();
        const recordId = event.detail?.recordId;
        const row = ROWS.find((r) => r.id === recordId);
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
