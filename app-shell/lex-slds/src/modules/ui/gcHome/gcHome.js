import { LightningElement, api } from 'lwc';

/**
 * Agent Home dashboard.
 *
 * Two prototype states:
 *   built — Agent Dashboard with KPI tiles (Total Agents, Engagement Score,
 *           Engagements Sent, Leads Created, Meetings Booked, Pipeline
 *           Generated, Conversion Rate, Sentiment Distribution).
 *   zero  — "Start with the Knowledge Center" first-time setup card with
 *           Einstein illustration and a numbered checklist.
 */

const SPLIT_TWO = [
    { id: 'buyer', label: 'Buyer Agent', swatch: 'gc-swatch gc-swatch_violet' },
    { id: 'hunter', label: 'Hunter Agent', swatch: 'gc-swatch gc-swatch_teal' },
];

const SPLIT_ENGAGEMENT = [
    { id: 'good', label: 'Good', swatch: 'gc-swatch gc-swatch_green' },
    { id: 'mod',  label: 'Moderate', swatch: 'gc-swatch gc-swatch_amber' },
    { id: 'poor', label: 'Poor', swatch: 'gc-swatch gc-swatch_red' },
];

const SPLIT_CHANNEL = [
    { id: 'web',   label: 'Web',   swatch: 'gc-swatch gc-swatch_red' },
    { id: 'email', label: 'Email', swatch: 'gc-swatch gc-swatch_amber' },
    { id: 'voice', label: 'Voice', swatch: 'gc-swatch gc-swatch_green' },
];

export default class GcHome extends LightningElement {
    @api state = 'built';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    // Trend data for the two ui-chart-metric-card tiles at the top of the
    // dashboard. Weekly points → line chart with peak marker.
    get totalAgentsTrend()   { return [3, 5, 6, 7, 8, 9, 10, 10, 11, 11]; }
    get totalAgentsLabels()  { return ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10']; }

    get engagementScoreTrend()  { return [5.2, 5.4, 5.6, 5.5, 5.8, 6.0, 5.9, 6.0, 6.1, 6.1]; }
    get engagementScoreLabels() { return ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10']; }

    get kpiTiles() {
        return [
            {
                id: 'engagements-sent',
                label: 'Engagements Sent',
                value: '84K',
                barClass: 'gc-bar gc-bar_two-70-30',
                splitLegend: SPLIT_TWO,
            },
            {
                id: 'leads-created',
                label: 'Leads Created',
                value: '9K',
                barClass: 'gc-bar gc-bar_three-45-30-25',
                splitLegend: SPLIT_CHANNEL,
            },
            {
                id: 'meetings-booked',
                label: 'Meetings Booked',
                value: '1,247',
                trendLabel: '+12%',
                trendVariant: 'up',
                sparkPath: 'M 0 30 L 20 28 L 40 24 L 60 22 L 80 18 L 100 15 L 120 12 L 140 10',
                sparkClass: 'gc-spark__line gc-spark__line_blue',
                sparkFillClass: 'gc-spark__fill gc-spark__fill_blue',
                sparkFillPath: 'M 0 30 L 20 28 L 40 24 L 60 22 L 80 18 L 100 15 L 120 12 L 140 10 L 140 40 L 0 40 Z',
            },
            {
                id: 'pipeline-generated',
                label: 'Pipeline Generated',
                value: '$2.4M',
                trendLabel: '+18%',
                trendVariant: 'up',
                sparkPath: 'M 0 34 L 20 30 L 40 28 L 60 24 L 80 20 L 100 15 L 120 10 L 140 6',
                sparkClass: 'gc-spark__line gc-spark__line_green',
                sparkFillClass: 'gc-spark__fill gc-spark__fill_green',
                sparkFillPath: 'M 0 34 L 20 30 L 40 28 L 60 24 L 80 20 L 100 15 L 120 10 L 140 6 L 140 40 L 0 40 Z',
            },
            {
                id: 'conversion-rate',
                label: 'Conversion Rate',
                value: '32%',
                subValue: 'leads → meetings booked',
            },
            {
                id: 'sentiment',
                label: 'Sentiment Distribution',
                value: '64%',
                subValue: 'positive across all channels',
            },
        ];
    }

    get setupSteps() {
        return [
            { id: 1, label: 'Scan your homepage, pricing, and customer pages' },
            { id: 2, label: 'Review what we learned and refine in your own words' },
            { id: 3, label: 'Build agents that sound like you on top' },
        ];
    }

    handleBuildAgent() {
        this.dispatchEvent(new CustomEvent('buildagent'));
    }
}
