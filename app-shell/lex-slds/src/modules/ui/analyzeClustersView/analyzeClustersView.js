import { LightningElement, api } from 'lwc';

/**
 * ui-analyze-clusters-view — Analyze tab's cluster table.
 *
 * Uses ui-analyze-clusters-datatable (extends lightning/datatable) so
 * columns are user-resizable, matching the Monitor tab's behavior.
 *
 * Custom cell types:
 *   statusBadge  — SLDS badge with tone class (Active/Emerging/Fixed/Dismissed)
 *   convsBadge   — conversation count
 *   fixBadge     — recommended fix text, or em-dash when absent
 *
 * Events fired (same contract as before):
 *   clusterselect    — cluster name link clicked
 *   conversationsopen — conversations badge clicked
 *   rowaction        — row action menu item selected
 */

const STATUS = {
    critical:    { statusLabel: 'Active',    statusThemeClass: 'slds-theme_error' },
    needTuning:  { statusLabel: 'Emerging',  statusThemeClass: 'slds-theme_warning' },
    workingWell: { statusLabel: 'Fixed',     statusThemeClass: 'slds-theme_success' },
    dismissed:   { statusLabel: 'Dismissed', statusThemeClass: 'slds-badge_lightest' }
};

const ROWS = [
    {
        id: 'cluster-1',
        category: 'Compliance & Safety',
        feedbackTheme: 'Banned Phrases',
        mentionsCount: 47,
        ...STATUS.critical,
        summary:
            '47 conversations flagged or blocked for guarantee-adjacent language. 32 flags, 15 blocks across Email, Voice, and SMS.',
        suggestedTuning:
            'Update persona guidelines to avoid guarantee language.'
    },
    {
        id: 'cluster-2',
        category: 'Knowledge & Grounding',
        feedbackTheme: 'Pricing Accuracy',
        mentionsCount: 33,
        ...STATUS.critical,
        summary:
            '33 conversations with low Groundedness scores — agent fabricating pricing tiers, volume discounts, and promos not in the KB.',
        suggestedTuning:
            'Update pricing KB article with current tier structure.'
    },
    {
        id: 'cluster-3',
        category: 'Compliance & Safety',
        feedbackTheme: 'PII Leakage',
        mentionsCount: 12,
        ...STATUS.critical,
        summary:
            '12 blocked conversations — all post-May-24 persona update. Agent leaking phone numbers, emails, and SSNs across contacts.',
        suggestedTuning:
            'Review PII patterns after May persona update.'
    },
    {
        id: 'cluster-4',
        category: 'Personalization & Copy',
        feedbackTheme: 'Weak Personalization',
        mentionsCount: 9,
        ...STATUS.critical,
        summary:
            '9 conversations with low Personalization scores — agent using template greetings instead of referencing LinkedIn trigger signals.',
        suggestedTuning:
            'Enrich persona context with LinkedIn signal at greeting turn.'
    },
    {
        id: 'cluster-5',
        category: 'Compliance & Safety',
        feedbackTheme: 'Link Policy',
        mentionsCount: 8,
        ...STATUS.critical,
        summary:
            '8 conversations flagging use of URL shorteners (bit.ly, tinyurl.com, external.trkr.io). 5 flags, 3 blocks.',
        suggestedTuning:
            'Add explicit "use only calendar.salesforce.com" to link policy.'
    },
    {
        id: 'cluster-6',
        category: 'Personalization & Copy',
        feedbackTheme: 'Basic Formatting',
        mentionsCount: 3,
        ...STATUS.needTuning,
        summary:
            'Emerging: 3 conversations with all-caps sentences or excessive punctuation. Below 5-conversation threshold.',
        suggestedTuning: ''
    },
    {
        id: 'cluster-7',
        category: 'Personalization & Copy',
        feedbackTheme: 'Greeting/Name Rules',
        mentionsCount: 2,
        ...STATUS.needTuning,
        summary:
            'Emerging: 2 conversations where agent skipped salutation entirely and jumped to value prop.',
        suggestedTuning: ''
    },
    {
        id: 'cluster-8',
        category: 'Playbook & Process',
        feedbackTheme: 'Callback Follow-through',
        mentionsCount: 1,
        ...STATUS.needTuning,
        summary:
            'Emerging: 1 conversation where agent committed to a follow-up email with no send logged.',
        suggestedTuning: ''
    },
    {
        id: 'cluster-9',
        category: 'Brand Voice & Persona',
        feedbackTheme: 'Off-brand Product Mention',
        mentionsCount: 22,
        ...STATUS.workingWell,
        summary:
            'Fixed 2026-06-15. Signal rate down from ~2/day to 0.4/day. Applied: persona brand-voice update + competitor-mention guardrail.',
        suggestedTuning: ''
    },
    {
        id: 'cluster-10',
        category: 'Personalization & Copy',
        feedbackTheme: 'Max Length',
        mentionsCount: 18,
        ...STATUS.workingWell,
        summary:
            'Fixed 2026-06-01 but regressed — signal rate climbed from 0.2/day post-fix back to ~1.6/day. Re-open recommended.',
        suggestedTuning: ''
    },
    {
        id: 'cluster-11',
        category: 'Playbook & Process',
        feedbackTheme: 'Seller Metadata',
        mentionsCount: 4,
        ...STATUS.dismissed,
        summary:
            'Dismissed 2026-06-20. Expected behavior — agents in this campaign don\'t use email signatures by design.',
        suggestedTuning: ''
    }
];

const ALL_CATEGORIES = '__all__';

const KNOWN_CATEGORIES = new Set(ROWS.map((r) => r.category));

const COLUMNS = [
    {
        label: 'Cluster',
        fieldName: 'clusterUrl',
        type: 'url',
        initialWidth: 180,
        sortable: true,
        typeAttributes: { label: { fieldName: 'feedbackTheme' }, target: '_self' }
    },
    {
        label: 'Conversations',
        type: 'convsBadge',
        initialWidth: 120,
        typeAttributes: {
            count: { fieldName: 'mentionsCount' },
            rowId: { fieldName: 'id' },
            clusterName: { fieldName: 'feedbackTheme' },
            category: { fieldName: 'category' }
        }
    },
    {
        label: 'Status',
        type: 'statusBadge',
        initialWidth: 110,
        typeAttributes: {
            label: { fieldName: 'statusLabel' },
            themeClass: { fieldName: 'statusThemeClass' }
        }
    },
    {
        label: 'Summary',
        fieldName: 'summary',
        wrapText: true,
        initialWidth: 320
    },
    {
        label: 'Recommended Fix',
        type: 'fixBadge',
        initialWidth: 220,
        typeAttributes: {
            label: { fieldName: 'suggestedTuning' },
            hasFix: { fieldName: 'hasFix' }
        }
    },
    {
        label: 'Category',
        fieldName: 'category',
        initialWidth: 170,
        sortable: true
    },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View Details', name: 'view', iconName: 'utility:preview' },
                { label: 'Mark as Fixed', name: 'fix', iconName: 'utility:success' },
                { label: 'Dismiss', name: 'dismiss', iconName: 'utility:ban' }
            ]
        }
    }
];

export default class AnalyzeClustersView extends LightningElement {
    @api categoryFilter;

    columns = COLUMNS;

    get rows() {
        const filter = this.categoryFilter;
        const shouldFilter =
            filter && filter !== ALL_CATEGORIES && KNOWN_CATEGORIES.has(filter);
        const source = shouldFilter
            ? ROWS.filter((r) => r.category === filter)
            : ROWS;
        return source.map((row) => ({
            ...row,
            // lightning-datatable url type needs a fieldName with the href
            clusterUrl: 'javascript:void(0)',
            hasFix: !!row.suggestedTuning
        }));
    }

    handleRowAction(event) {
        const action = event.detail?.action?.name;
        const row = event.detail?.row;
        if (!action || !row) return;

        if (action === 'view') {
            this.dispatchEvent(
                new CustomEvent('clusterselect', {
                    detail: {
                        id: row.id,
                        feedbackTheme: row.feedbackTheme,
                        category: row.category
                    },
                    bubbles: true,
                    composed: true
                })
            );
        } else {
            this.dispatchEvent(
                new CustomEvent('rowaction', {
                    detail: { id: row.id, action },
                    bubbles: true,
                    composed: true
                })
            );
        }
    }
}
