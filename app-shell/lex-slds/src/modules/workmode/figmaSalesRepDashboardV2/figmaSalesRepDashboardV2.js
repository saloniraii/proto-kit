import { LightningElement, api } from 'lwc';

// V11: static recreation of the "Sales Rep Simple Dashboard" Lightning App
// Builder reference page — no live report/table data model exists in this
// prototype, so every figure below is a hand-tuned mock chosen to match the
// reference image's proportions (bar widths/heights and donut segments are
// computed from these numbers, not hard-coded percentages, so the shapes
// stay internally consistent if the mock values are ever tweaked).

const CLOSED_BUSINESS = {
    label: 'My Closed Business',
    display: 'USD 10M',
    percent: 92
};

const PIPELINE = {
    totalDisplay: '7.4M',
    rows: [
        { id: 'qualification', label: 'Qualification', value: 2.7 },
        { id: 'discovery', label: 'Discovery', value: 1.0 },
        { id: 'proposal', label: 'Proposal/Quote', value: 1.8 },
        { id: 'negotiation', label: 'Negotiation', value: 1.9 }
    ]
};

const ACTIVITIES = [
    { id: 'call', label: 'Call', percent: 35, colorVar: '--srd-activity-call' },
    { id: 'meeting', label: 'Meeting', percent: 25, colorVar: '--srd-activity-meeting' },
    { id: 'prep', label: 'Prep', percent: 20, colorVar: '--srd-activity-prep' },
    { id: 'email', label: 'Email', percent: 20, colorVar: '--srd-activity-email' }
];

const TOP_ACCOUNTS = [
    { id: 'ajc', name: 'AJC Corporation', amountDisplay: '$604,656' },
    { id: 'displaytech', name: 'Displaytech', amountDisplay: '$611,825' },
    { id: 'homeland', name: 'Homeland Company', amountDisplay: '$530,500' },
    { id: 'accusage', name: 'Accusage Inc.', amountDisplay: '$442,000' },
    { id: 'red-studio', name: 'Red Studio Designs', amountDisplay: '$369,175' },
    { id: 'green-fields', name: 'Green Fields Media', amountDisplay: '$366,800' }
];

const FORECAST = {
    totalDisplay: '9.4M',
    bars: [
        { id: 'q1', label: 'Q1', value: 1.6 },
        { id: 'q2', label: 'Q2', value: 2.0 },
        { id: 'q3', label: 'Q3', value: 2.6 },
        { id: 'q4', label: 'Q4', value: 3.2 }
    ]
};

const LEADERBOARD = [
    { id: 'majji', name: 'Majji', value: 10, display: 'USD 10M' },
    { id: 'cindy', name: 'Cindy Cen', value: 2.9, display: 'USD 2.9M' },
    { id: 'ely', name: 'Ely East', value: 1.3, display: 'USD 1.3M' }
];

export default class FigmaSalesRepDashboardV2 extends LightningElement {
    @api version;

    activeTab = 'activity';

    get isVersion11() {
        return Number(this.version) === 11;
    }

    // ===== Header =====

    get dashboardSubtitle() {
        return 'As of Just now · Viewing as Majji';
    }

    handleOpen() {
        // No-op in this prototype — kept as a real click target so the pill
        // reads as interactive, matching the reference's Open/Refresh/
        // Subscribe row.
    }

    handleRefresh() {
        // No-op — see handleOpen.
    }

    handleSubscribe() {
        // No-op — see handleOpen.
    }

    // ===== My Closed Business (gauge) =====

    get closedBusinessDisplay() {
        return CLOSED_BUSINESS.display;
    }

    // Ring drawn with a conic-gradient: green up to `percent`, then a light
    // track color for the remainder. The inner white circle (layered on top
    // in CSS via the ::after pseudo-element) is what turns the filled disc
    // into a donut/gauge ring.
    get closedBusinessRingStyle() {
        const pct = CLOSED_BUSINESS.percent;
        return `background: conic-gradient(var(--srd-gauge-fill, #4bca81) 0% ${pct}%, var(--srd-gauge-track, #e5f6ec) ${pct}% 100%);`;
    }

    // ===== My Pipeline (horizontal bars) =====

    get pipelineTotalDisplay() {
        return PIPELINE.totalDisplay;
    }

    get pipelineRows() {
        const max = Math.max(...PIPELINE.rows.map((r) => r.value));
        return PIPELINE.rows.map((r) => ({
            ...r,
            valueDisplay: `${r.value}M`,
            barStyle: `width: ${Math.round((r.value / max) * 100)}%;`
        }));
    }

    // ===== My Activities (donut + legend) =====

    get activitiesRingStyle() {
        let cursor = 0;
        const stops = ACTIVITIES.map((a) => {
            const start = cursor;
            cursor += a.percent;
            return `var(${a.colorVar}) ${start}% ${cursor}%`;
        });
        return `background: conic-gradient(${stops.join(', ')});`;
    }

    get activitiesLegend() {
        return ACTIVITIES.map((a) => ({
            id: a.id,
            label: a.label,
            swatchStyle: `background: var(${a.colorVar});`
        }));
    }

    // ===== My Top Accounts (table) =====

    get topAccounts() {
        return TOP_ACCOUNTS;
    }

    // ===== My Forecast (vertical bars) =====

    get forecastTotalDisplay() {
        return FORECAST.totalDisplay;
    }

    get forecastBars() {
        const max = Math.max(...FORECAST.bars.map((b) => b.value));
        return FORECAST.bars.map((b) => ({
            ...b,
            valueDisplay: `${b.value}M`,
            barStyle: `height: ${Math.round((b.value / max) * 100)}%;`
        }));
    }

    // ===== Team Leaderboard (horizontal bars) =====

    get leaderboardRows() {
        const max = Math.max(...LEADERBOARD.map((r) => r.value));
        return LEADERBOARD.map((r) => ({
            ...r,
            barStyle: `width: ${Math.round((r.value / max) * 100)}%;`
        }));
    }

    // ===== Right sidebar: Get Calling! =====

    handleLeadsTileClick() {
        // No-op in this prototype.
    }

    handleOpportunitiesTileClick() {
        // No-op in this prototype.
    }

    handleAppLauncherTileClick() {
        // No-op in this prototype.
    }

    // ===== Right sidebar: Activity / Leads & Campaigns tabs =====

    get isActivityTab() {
        return this.activeTab === 'activity';
    }

    get isLeadsCampaignsTab() {
        return this.activeTab === 'leads-campaigns';
    }

    get activityTabClass() {
        return this.isActivityTab ? 'srd-tab srd-tab-active' : 'srd-tab';
    }

    get leadsCampaignsTabClass() {
        return this.isLeadsCampaignsTab ? 'srd-tab srd-tab-active' : 'srd-tab';
    }

    handleActivityTabClick() {
        this.activeTab = 'activity';
    }

    handleLeadsCampaignsTabClick() {
        this.activeTab = 'leads-campaigns';
    }

    handleViewAllTasks() {
        // No-op in this prototype.
    }
}
