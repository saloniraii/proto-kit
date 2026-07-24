import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';

const PIPELINE_METRICS = [
    { id: 'open', label: 'Open Pipeline', value: '$1.2M', hasInfo: false },
    { id: 'new', label: 'New', value: '$0', hasInfo: false },
    { id: 'won', label: 'Won', value: '$57M', hasInfo: false },
    { id: 'increased', label: 'Increased', value: '$0', hasInfo: false },
    { id: 'moved-in', label: 'Moved In', value: '$104M', hasInfo: true },
    { id: 'moved-out', label: 'Moved Out', value: '$0', hasInfo: true },
    { id: 'decreased', label: 'Decreased', value: '$0', hasInfo: false },
    { id: 'lost', label: 'Lost', value: '$47M', hasInfo: false },
    { id: 'overdue', label: 'Overdue', value: '$1.8B', hasInfo: true },
];

const TABLE_COLUMNS = [
    {
        label: 'Opportunity Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        initialWidth: 250,
        wrapText: false,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    {
        label: '',
        fieldName: 'peek',
        type: 'button-icon',
        fixedWidth: 36,
        typeAttributes: {
            iconName: 'utility:side_list',
            variant: 'bare',
            alternativeText: 'Open side panel',
            name: 'peek',
        },
        cellAttributes: { class: 'opp-intel__peek-cell' },
    },
    {
        label: '',
        fieldName: 'bookmark',
        type: 'button-icon',
        fixedWidth: 40,
        typeAttributes: {
            iconName: 'utility:bookmark_stroke',
            variant: 'bare',
            alternativeText: 'Bookmark',
            name: 'bookmark',
        },
        headerAttributes: { class: 'opp-intel__bookmark-header' },
    },
    { label: 'Agent Activity', fieldName: 'agentActivity', sortable: true, initialWidth: 180, cellAttributes: { class: { fieldName: 'agentActivityClass' } } },
    { label: 'Account Name', fieldName: 'accountName', sortable: true },
    {
        label: 'Amount',
        fieldName: 'amount',
        type: 'currency',
        typeAttributes: { currencyCode: 'USD' },
        sortable: true,
    },
    { label: 'Close Date', fieldName: 'closeDate', type: 'date-local', sortable: true },
    { label: 'Stage', fieldName: 'stage', sortable: true },
    { label: 'Next Step', fieldName: 'nextStep', sortable: true },
    { label: 'Recent Activity', fieldName: 'recentActivity', sortable: true },
    { label: 'Opportunity Score', fieldName: 'opportunityScore', sortable: true },
    { label: 'Forecast Cat...', fieldName: 'forecastCategory', sortable: true },
    { label: 'Alerts', fieldName: 'alerts' },
    { label: 'Owner Full N...', fieldName: 'ownerFullName' },
];

const TABLE_DATA = [
    { id: 'r1', name: 'DocuSign - 500 seat Sales Cloud renewal (FY27)', agentActivity: 'Update Deal Health?', agentActivityCount: 1, accountName: 'DocuSign', amount: 358462, closeDate: '2026-07-02', stage: 'Qualification', nextStep: '', recentActivity: '58 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 0, activities: [{ title: 'Update Deal Health', date: '07/21/2026', updateOldValue: 'Healthy', updateNewValue: 'At Risk', rationale: 'Champion missed two scheduled calls and has not responded to the last 3 emails. Internal re-org announced — champion may be moving to a different role. Engagement score dropped 40% over the past 2 weeks.', type: 'single-picklist', field: 'dealHealth', suggestedValue: 'At Risk' }] },
    { id: 'r2', name: 'ZoomInfo - Service Cloud expansion + shield add-on', agentActivity: 'Update Products?', agentActivityCount: 1, accountName: 'ZoomInfo', amount: 891266, closeDate: '2026-07-21', stage: 'Qualification', nextStep: '', recentActivity: '58 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 0, activities: [{ title: 'Update Products Discussed', date: '07/20/2026', updateText: 'Update to: Service Cloud, Shield, Einstein AI', rationale: 'During discovery call, champion confirmed interest in Service Cloud for their support team, Shield for compliance requirements, and Einstein AI for case routing automation.', type: 'products', suggestedValues: ['Service Cloud', 'Shield', 'Einstein AI'] }] },
    { id: 'r3', name: 'Acme Corp - Data Cloud implementation (Phase 2)', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Acme Corp', amount: 1250000, closeDate: '2026-08-15', stage: 'Needs Analysis', nextStep: '', recentActivity: '12 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r4', name: 'Global Media - Marketing Cloud multi-BU deployment', agentActivity: 'Update ARR?', agentActivityCount: 3, accountName: 'Global Media', amount: 475000, closeDate: '2026-07-30', stage: 'Proposal', nextStep: '', recentActivity: '3 days ago', opportunityScore: 'Not Available', forecastCategory: 'Best Case', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 2, actionTaken: 1, activities: [{ title: 'Update Forecasted ARR', date: '07/21/2026', updateOldValue: '$475,000', updateNewValue: '$525,000', rationale: 'Customer requested additional 50 Marketing Cloud licenses in latest RFP response, increasing total contract value. Champion confirmed revised budget approval from finance.', type: 'number', field: 'forecastedArr', suggestedValue: 525000 }, { title: 'Update Notes', date: '07/21/2026', updateText: 'Update to: Procurement loop closed. Legal reviewing MSA redlines. Expected sign-off by EOW.', rationale: 'Extracted from email thread between AE and procurement contact dated 07/20.' }, { title: 'Update Close Date', date: '07/19/2026', updateText: 'Update to: 08/05/2026', rationale: 'Shifted due to legal review cycle. Procurement confirmed 2-week turnaround for MSA redlines.' }] },
    { id: 'r5', name: 'Pinnacle Financial - Einstein Analytics 200 users', agentActivity: 'Budget Confirmed?', agentActivityCount: 1, accountName: 'Pinnacle Financial', amount: 620000, closeDate: '2026-09-01', stage: 'Value Proposition', nextStep: '', recentActivity: '21 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 0, activities: [{ title: 'Update Budget Confirmed', date: '07/22/2026', updateOldValue: 'False', updateNewValue: 'True', rationale: 'During the discovery call on 07/21, VP of Finance explicitly stated "we have budget allocated for this in Q3." This was corroborated by the champion in a follow-up email confirming the finance team signed off on the spend.', type: 'boolean', field: 'budgetConfirmed', suggestedValue: true }] },
    { id: 'r6', name: 'Contoso Ltd - MuleSoft API tier upgrade', agentActivity: 'Update Dates?', agentActivityCount: 2, accountName: 'Contoso Ltd', amount: 340000, closeDate: '2026-07-18', stage: 'Negotiation', nextStep: '', recentActivity: '5 days ago', opportunityScore: 'Not Available', forecastCategory: 'Commit', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 2, actionTaken: 1, activities: [{ title: 'Update Target Go-Live Date', date: '07/22/2026', updateOldValue: '09/01/2026', updateNewValue: '08/15/2026', rationale: 'During implementation planning call, the CTO stated they need to be live before their annual conference on 08/20. Team agreed to an accelerated timeline with additional resources.', type: 'date', field: 'targetGoLiveDate', suggestedValue: '2026-08-15' }, { title: 'Update Next Scheduled Meeting', date: '07/22/2026', updateText: 'Update to: 07/25/2026 2:00 PM', rationale: 'Calendar invite confirmed by champion for a contract review session with legal and procurement. Extracted from the meeting confirmation email thread.', type: 'datetime', field: 'nextScheduledMeeting', suggestedValue: '2026-07-25T14:00' }] },
    { id: 'r7', name: 'Northwind Traders - Commerce Cloud B2B storefront', agentActivity: 'Update Products?', agentActivityCount: 1, accountName: 'Northwind Traders', amount: 195000, closeDate: '2026-08-22', stage: 'Qualification', nextStep: '', recentActivity: '30 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 0, activities: [{ title: 'Update Products Discussed', date: '07/23/2026', updateText: 'Update to: Commerce Cloud B2B, Order Management, Inventory Management, Commerce Cloud B2C, Einstein Product Recommendations, Commerce Marketplace, Payment Processing Module', rationale: 'Across three discovery sessions the prospect discussed needs spanning their entire digital commerce stack. They want a unified B2B storefront with B2C capabilities for their direct-to-consumer pilot, plus back-end order and inventory orchestration. Einstein product recs came up in the personalization workshop and they asked specifically about marketplace and payment integrations for their partner channel.', type: 'products', suggestedValues: ['Commerce Cloud B2B', 'Order Management', 'Inventory Management', 'Commerce Cloud B2C', 'Einstein Product Recommendations', 'Commerce Marketplace', 'Payment Processing Module'] }] },
    { id: 'r8', name: 'Fabrikam Inc - Slack Enterprise Grid 2,000 seats', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Fabrikam Inc', amount: 88000, closeDate: '2026-07-10', stage: 'Closed Won', nextStep: '', recentActivity: '45 days ago', opportunityScore: 'Not Available', forecastCategory: 'Closed', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 3, activities: [] },
    { id: 'r9', name: 'Adventure Works - Tableau CRM embedded dashboards', agentActivity: 'Update Risk?', agentActivityCount: 2, accountName: 'Adventure Works', amount: 412000, closeDate: '2026-10-01', stage: 'Needs Analysis', nextStep: '', recentActivity: '14 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 2, actionTaken: 0, activities: [{ title: 'Update Risk', date: '07/20/2026', description: 'Update to: Medium. Champion went on leave; new stakeholder introduced who may re-evaluate vendor shortlist.' }, { title: 'Update Notes', date: '07/18/2026', description: 'Update to: Discovery call rescheduled twice. Engagement cooling — recommend exec sponsor outreach.' }] },
    { id: 'r10', name: 'Proseware - Health Cloud patient 360 rollout', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Proseware', amount: 780000, closeDate: '2026-09-15', stage: 'Value Proposition', nextStep: '', recentActivity: '7 days ago', opportunityScore: 'Not Available', forecastCategory: 'Best Case', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r11', name: 'Tailspin Toys - CPQ + Billing annual contract', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Tailspin Toys', amount: 265000, closeDate: '2026-08-05', stage: 'Proposal', nextStep: '', recentActivity: '19 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r12', name: 'Wingtip Corp - Platform Enterprise Edition upsell', agentActivity: 'Update Stage?', agentActivityCount: 2, accountName: 'Wingtip Corp', amount: 530000, closeDate: '2026-07-25', stage: 'Negotiation', nextStep: '', recentActivity: '2 days ago', opportunityScore: 'Not Available', forecastCategory: 'Commit', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 1, activities: [{ title: 'Update Stage', date: '07/22/2026', description: 'Update to: Closed Won. Verbal confirmation received from procurement. PO expected Monday.' }, { title: 'Update Notes', date: '07/21/2026', description: 'Update to: Final negotiation complete. 3-year term locked at 8% discount. Champion confirmed internally.' }] },
    { id: 'r13', name: 'Litware - Pardot Advanced + B2B Marketing', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Litware', amount: 145000, closeDate: '2026-08-30', stage: 'Qualification', nextStep: '', recentActivity: '35 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r14', name: 'Woodgrove Bank - Financial Services Cloud net new', agentActivity: 'Update Notes?', agentActivityCount: 1, accountName: 'Woodgrove Bank', amount: 920000, closeDate: '2026-11-01', stage: 'Needs Analysis', nextStep: '', recentActivity: '10 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 0, activities: [{ title: 'Update Notes', date: '07/19/2026', description: 'Update to: Technical deep-dive scheduled with IT architecture team. Compliance review in parallel. POC environment provisioned.' }] },
    { id: 'r15', name: 'Relecloud - Field Service Lightning 150 technicians', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Relecloud', amount: 680000, closeDate: '2026-09-20', stage: 'Value Proposition', nextStep: '', recentActivity: '8 days ago', opportunityScore: 'Not Available', forecastCategory: 'Best Case', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r16', name: 'Margie Travel - Experience Cloud partner portal', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Margie Travel', amount: 455000, closeDate: '2026-08-12', stage: 'Proposal', nextStep: '', recentActivity: '16 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r17', name: 'Lamna Healthcare - Shield + Event Monitoring bundle', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Lamna Healthcare', amount: 1100000, closeDate: '2026-10-15', stage: 'Qualification', nextStep: '', recentActivity: '22 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r18', name: 'VanArsdel - Revenue Cloud subscription management', agentActivity: 'Update Amount?', agentActivityCount: 1, accountName: 'VanArsdel', amount: 750000, closeDate: '2026-09-05', stage: 'Negotiation', nextStep: '', recentActivity: '4 days ago', opportunityScore: 'Not Available', forecastCategory: 'Commit', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 1, actionTaken: 1, activities: [{ title: 'Update Amount', date: '07/21/2026', description: 'Update to: $820,000. Upsell opportunity identified — customer interested in Revenue Intelligence add-on.' }] },
    { id: 'r19', name: 'Munson Pickles - Net Zero Cloud sustainability pkg', agentActivity: 'Not Assigned', agentActivityCount: 0, accountName: 'Munson Pickles', amount: 290000, closeDate: '2026-08-28', stage: 'Needs Analysis', nextStep: '', recentActivity: '27 days ago', opportunityScore: 'Not Available', forecastCategory: 'Pipeline', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 0, actionTaken: 0, activities: [] },
    { id: 'r20', name: 'Bellows College - Education Cloud + Agentforce pilot', agentActivity: 'Update Notes?', agentActivityCount: 2, accountName: 'Bellows College', amount: 1450000, closeDate: '2026-11-15', stage: 'Value Proposition', nextStep: '', recentActivity: '6 days ago', opportunityScore: 'Not Available', forecastCategory: 'Best Case', alerts: 'None', ownerFullName: 'OrgFarm EP', forReview: 2, actionTaken: 0, activities: [{ title: 'Update Notes', date: '07/21/2026', description: 'Update to: Pilot scoping complete. 3 departments confirmed for Phase 1. Budget holder meeting scheduled next week.' }, { title: 'Update Risk', date: '07/19/2026', description: 'Update to: Low. Strong executive sponsorship confirmed. No competing vendor in evaluation.' }] },
];

export default class Opportunities extends LightningElement {
    activeTab = 'inspection';
    selectedMetric = 'open';
    metricsValue = 'pipeline-changes';
    closeDateFilter = 'this-month';
    changesSinceFilter = 'start-of-period';
    tableColumns = TABLE_COLUMNS;

    get tableRows() {
        return TABLE_DATA.map((row) => ({
            ...row,
            agentActivityClass: row.agentActivityCount > 0 ? 'opp-intel__agent-badge' : '',
        }));
    }
    isPanelOpen = false;
    panelRecord = {};

    get metricsOptions() {
        return [
            { label: 'Pipeline Changes', value: 'pipeline-changes' },
            { label: 'Pipeline Flow', value: 'pipeline-flow' },
        ];
    }

    get closeDateOptions() {
        return [
            { label: 'This Month', value: 'this-month' },
            { label: 'This Quarter', value: 'this-quarter' },
            { label: 'This Year', value: 'this-year' },
        ];
    }

    get changesSinceOptions() {
        return [
            { label: 'Start of the Period', value: 'start-of-period' },
            { label: 'Last Week', value: 'last-week' },
            { label: 'Last Month', value: 'last-month' },
        ];
    }

    get inspectionTabClass() {
        return this.activeTab === 'inspection'
            ? 'opp-intel__tab opp-intel__tab--active'
            : 'opp-intel__tab';
    }

    get chartTabClass() {
        return this.activeTab === 'chart'
            ? 'opp-intel__tab opp-intel__tab--active'
            : 'opp-intel__tab';
    }

    get pipelineMetrics() {
        return PIPELINE_METRICS.map((m) => ({
            ...m,
            pillClass:
                m.id === this.selectedMetric
                    ? 'opp-intel__metric opp-intel__metric--selected'
                    : 'opp-intel__metric',
        }));
    }

    get tableInfoLabel() {
        return `${TABLE_DATA.length} items • Filtered by Close Date, Me, Open Pipeline`;
    }

    handleTabInspection() {
        this.activeTab = 'inspection';
    }

    handleTabChart() {
        this.activeTab = 'chart';
    }

    handleMetricSelect(event) {
        this.selectedMetric = event.currentTarget.dataset.id;
    }

    handleRowAction(event) {
        const action = event.detail.action;
        const row = event.detail.row;
        if (action.name === 'peek') {
            const source = TABLE_DATA.find((r) => r.id === row.id);
            this.expandedRationales = [];
            this.expandedDescriptions = [];
            this.isPicklistOpen = false;
            this.activePicklistType = '';
            this.panelActivityView = 'forReview';
            const activities = (source?.activities ?? []).map((a, idx) => {
                const hasRationale = !!(a.rationale);
                const isNumber = a.type === 'number';
                const hasOldNewValues = !!(a.updateOldValue && a.updateNewValue);
                return {
                    ...a,
                    id: `${row.id}-act-${idx}`,
                    updateText: a.updateText || a.description || '',
                    updateOldValue: a.updateOldValue || '',
                    updateNewValue: a.updateNewValue || '',
                    rationale: a.rationale || '',
                    hasRationale,
                    isStandard: !a.type,
                    isMultiPicklist: a.type === 'competitors' || a.type === 'products',
                    isSinglePicklist: a.type === 'single-picklist',
                    isNumber,
                    isBoolean: a.type === 'boolean',
                    isDate: a.type === 'date',
                    isDatetime: a.type === 'datetime',
                    hasOldNewValues,
                    showUpdateText: !hasOldNewValues,
                    isTruncatable: (a.type === 'products' || a.type === 'competitors') && (a.updateText || a.description || '').length > 60,
                    descClass: (a.type === 'products' || a.type === 'competitors') ? 'opp-intel__activity-desc--truncate' : 'opp-intel__activity-desc',
                    showMoreLabel: 'Show more',
                    showRationale: false,
                    chevronIcon: hasRationale ? 'utility:chevronright' : 'utility:chevronright',
                    editLabel: 'Edit',
                    pending: true,
                    completed: false,
                    displayTitle: a.title,
                };
            });
            this.panelRecord = {
                ...row,
                forReview: source?.forReview ?? 0,
                actionTaken: source?.actionTaken ?? 0,
                activities,
                hasActivities: activities.length > 0,
                noActivities: activities.length === 0,
            };
            this.isPanelOpen = true;
        }
    }

    selectedPicklistValues = [];
    selectedSingleValue = '';
    selectedNumberValue = 0;
    selectedBooleanValue = false;
    selectedDateValue = '';
    selectedDatetimeValue = '';
    isPicklistOpen = false;
    isMultiSelectDropdownOpen = false;
    expandedDescriptions = [];
    activePicklistType = '';
    expandedRationales = [];
    panelActivityView = 'forReview';

    _allOptions = {
        products: [
            { label: 'Sales Cloud', value: 'Sales Cloud' },
            { label: 'Service Cloud', value: 'Service Cloud' },
            { label: 'Marketing Cloud', value: 'Marketing Cloud' },
            { label: 'Commerce Cloud', value: 'Commerce Cloud' },
            { label: 'Data Cloud', value: 'Data Cloud' },
            { label: 'Shield', value: 'Shield' },
            { label: 'Einstein AI', value: 'Einstein AI' },
            { label: 'MuleSoft', value: 'MuleSoft' },
            { label: 'Tableau', value: 'Tableau' },
            { label: 'Slack', value: 'Slack' },
            { label: 'Revenue Cloud', value: 'Revenue Cloud' },
            { label: 'Experience Cloud', value: 'Experience Cloud' },
        ],
    };

    get isPicklistClosed() {
        return !this.isPicklistOpen;
    }

    get singlePicklistOptions() {
        if (this.activePicklistType === 'single-picklist') {
            return [
                { label: 'Healthy', value: 'Healthy' },
                { label: 'At Risk', value: 'At Risk' },
                { label: 'Churning', value: 'Churning' },
            ];
        }
        return [];
    }

    get forReviewCardClass() {
        return this.panelActivityView === 'forReview'
            ? 'opp-intel__panel-card opp-intel__panel-card--blue'
            : 'opp-intel__panel-card';
    }

    get actionTakenCardClass() {
        return this.panelActivityView === 'actionTaken'
            ? 'opp-intel__panel-card opp-intel__panel-card--blue'
            : 'opp-intel__panel-card';
    }

    get visibleActivities() {
        if (!this.panelRecord.activities) return [];
        if (this.panelActivityView === 'forReview') {
            return this.panelRecord.activities.filter((a) => a.pending);
        }
        return this.panelRecord.activities.filter((a) => a.completed);
    }

    get hasVisibleActivities() {
        return this.visibleActivities.length > 0;
    }

    handleShowForReview() {
        this.panelActivityView = 'forReview';
    }

    handleShowActionTaken() {
        this.panelActivityView = 'actionTaken';
    }

    get availablePicklistOptions() {
        const opts = this._allOptions[this.activePicklistType] || [];
        return opts.map((o) => ({
            ...o,
            checked: this.selectedPicklistValues.includes(o.value),
            notChecked: !this.selectedPicklistValues.includes(o.value),
        }));
    }

    get multiSelectLabel() {
        const count = this.selectedPicklistValues.length;
        if (count === 0) return 'Select...';
        return `${count} Option${count > 1 ? 's' : ''} Selected`;
    }

    handleShowMoreToggle(event) {
        const id = event.currentTarget.dataset.id;
        if (this.expandedDescriptions.includes(id)) {
            this.expandedDescriptions = this.expandedDescriptions.filter((d) => d !== id);
        } else {
            this.expandedDescriptions = [...this.expandedDescriptions, id];
        }
        this.panelRecord = {
            ...this.panelRecord,
            activities: this.panelRecord.activities.map((a) => {
                const isExpanded = this.expandedDescriptions.includes(a.id);
                const isTrunc = (a.type === 'products' || a.type === 'competitors');
                return {
                    ...a,
                    descClass: isTrunc ? (isExpanded ? 'opp-intel__activity-desc--expanded' : 'opp-intel__activity-desc--truncate') : 'opp-intel__activity-desc',
                    showMoreLabel: isExpanded ? 'Show less' : 'Show more',
                };
            }),
        };
    }

    handleMultiSelectToggle() {
        this.isMultiSelectDropdownOpen = !this.isMultiSelectDropdownOpen;
        if (this.isMultiSelectDropdownOpen) {
            this._outsideClickHandler = (e) => {
                const dropdown = this.template.querySelector('.opp-intel__multi-select');
                if (dropdown && !dropdown.contains(e.target)) {
                    this.isMultiSelectDropdownOpen = false;
                    document.removeEventListener('click', this._outsideClickHandler);
                }
            };
            setTimeout(() => document.addEventListener('click', this._outsideClickHandler), 0);
        }
    }

    handlePicklistAdd(event) {
        event.stopPropagation();
        const value = event.currentTarget.dataset.value;
        if (!value) return;
        if (this.selectedPicklistValues.includes(value)) {
            this.selectedPicklistValues = this.selectedPicklistValues.filter((v) => v !== value);
        } else {
            this.selectedPicklistValues = [...this.selectedPicklistValues, value];
        }
    }

    handlePillRemove(event) {
        const removed = event.target.label;
        this.selectedPicklistValues = this.selectedPicklistValues.filter((v) => v !== removed);
    }

    handleRationaleToggle(event) {
        const id = event.currentTarget.dataset.id;
        if (this.expandedRationales.includes(id)) {
            this.expandedRationales = this.expandedRationales.filter((t) => t !== id);
        } else {
            this.expandedRationales = [...this.expandedRationales, id];
        }
        this.panelRecord = {
            ...this.panelRecord,
            activities: this.panelRecord.activities.map((a) => ({
                ...a,
                showRationale: this.expandedRationales.includes(a.id),
                chevronIcon: this.expandedRationales.includes(a.id) ? 'utility:chevrondown' : 'utility:chevronright',
            })),
        };
    }

    handleSinglePicklistChange(event) {
        this.selectedSingleValue = event.detail.value;
    }

    handleNumberChange(event) {
        this.selectedNumberValue = event.detail.value;
    }

    handleBooleanChange(event) {
        this.selectedBooleanValue = event.target.checked;
    }

    handleDateChange(event) {
        this.selectedDateValue = event.detail.value;
    }

    handleDatetimeChange(event) {
        this.selectedDatetimeValue = event.detail.value;
    }

    handleActivityEdit(event) {
        const title = event.currentTarget.dataset.title;
        const activity = this.panelRecord.activities.find((a) => a.title === title);
        if (activity?.type) {
            if (this.isPicklistOpen && this.activePicklistType === activity.type) {
                this.isPicklistOpen = false;
                this.activePicklistType = '';
            } else {
                this.isPicklistOpen = true;
                this.activePicklistType = activity.type;
                if (activity.type === 'single-picklist') {
                    this.selectedSingleValue = activity.suggestedValue || '';
                } else if (activity.type === 'number') {
                    this.selectedNumberValue = activity.suggestedValue || 0;
                } else if (activity.type === 'boolean') {
                    this.selectedBooleanValue = activity.suggestedValue ?? false;
                } else if (activity.type === 'date') {
                    this.selectedDateValue = activity.suggestedValue || '';
                } else if (activity.type === 'datetime') {
                    this.selectedDatetimeValue = activity.suggestedValue || '';
                } else {
                    this.selectedPicklistValues = [...(activity.suggestedValues || [])];
                }
            }
        }
    }

    handleActivityUpdate(event) {
        const activityId = event.currentTarget.dataset.id;
        const activity = this.panelRecord.activities.find((a) => a.id === activityId);
        const updatedActivities = this.panelRecord.activities.map((a) => {
            if (a.id === activityId) {
                return {
                    ...a,
                    pending: false,
                    completed: true,
                    displayTitle: `${a.title.replace('Update ', '')} Updated`,
                    updateText: a.updateText.replace('Update to:', 'Updated to:'),
                };
            }
            return a;
        });

        const forReview = updatedActivities.filter((a) => a.pending).length;
        const actionTaken = updatedActivities.filter((a) => a.completed).length;

        this.panelRecord = {
            ...this.panelRecord,
            activities: updatedActivities,
            forReview,
            actionTaken,
            hasActivities: updatedActivities.length > 0,
        };

        Toast.show({
            label: `Opportunity "${this.panelRecord.name}" was updated.`,
            variant: 'success',
        }, this);
    }

    handlePanelClose() {
        this.isPanelOpen = false;
        this.panelRecord = {};
        this.isPicklistOpen = false;
        this.activePicklistType = '';
        this.panelActivityView = 'forReview';
    }
}
