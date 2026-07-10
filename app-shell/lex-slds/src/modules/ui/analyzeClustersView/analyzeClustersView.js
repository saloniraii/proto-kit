import { LightningElement, api } from 'lwc';

/**
 * ui-analyze-clusters-view — Analyze tab's cluster table.
 *
 * Columns (in order):
 *   1. #                — row index
 *   2. Cluster          — link (dispatches `clusterselect` on click)
 *   3. Conversations    — SLDS badge with utility:comments icon + count
 *   4. Status           — SLDS badge (Active / Emerging / Fixed / Dismissed)
 *   5. Summary          — plain string
 *   6. Recommended Fix  — bordered SLDS badge (em-dash when no fix)
 *   7. Category         — plain string
 *   8. Actions          — lightning-button-menu row actions
 *
 * Filtering: `@api categoryFilter` — when set to a real category label, rows
 * are filtered to that category. The special sentinel value '__all__' (used
 * by the parent's KPI visual picker "All Categories" tile) means no filter.
 * Unknown values also fall through as "no filter" so a stray KPI value can't
 * accidentally empty the table.
 */

// NOTE: this ROWS data is the same shape used by ui-optimize-themes-view.
// If we start editing rows in two places, extract to a shared module —
// duplicated here for now to keep the Analyze view self-contained.
const STATUS = {
    critical:   { statusLabel: 'Active',    statusThemeClass: 'slds-badge slds-theme_error' },
    needTuning: { statusLabel: 'Emerging',  statusThemeClass: 'slds-badge slds-theme_warning' },
    workingWell:{ statusLabel: 'Fixed',     statusThemeClass: 'slds-badge slds-theme_success' },
    dismissed:  { statusLabel: 'Dismissed', statusThemeClass: 'slds-badge slds-badge_lightest' }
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

// Reserved sentinel from the parent KPI picker meaning "no filter".
const ALL_CATEGORIES = '__all__';

// Categories that are real filter values (so unknown / stale values fall
// through as no-filter instead of accidentally emptying the table).
const KNOWN_CATEGORIES = new Set(
    ROWS.map((r) => r.category)
);

export default class AnalyzeClustersView extends LightningElement {
    @api categoryFilter;

    get rows() {
        const filter = this.categoryFilter;
        const shouldFilter =
            filter && filter !== ALL_CATEGORIES && KNOWN_CATEGORIES.has(filter);
        const source = shouldFilter
            ? ROWS.filter((r) => r.category === filter)
            : ROWS;
        return source.map((row, i) => ({
            ...row,
            index: i + 1,
            hasFix: !!row.suggestedTuning,
            // Bordered SLDS badge for the Recommended Fix cell. When empty,
            // the template renders an em-dash placeholder instead.
            fixBadgeClass: 'slds-badge acv-fix-badge'
        }));
    }

    /**
     * Fires when the Cluster name link is clicked. Composed so it can cross
     * the shadow boundary into the parent page. Parent can inspect
     * `event.detail.id` to open a detail panel.
     */
    handleClusterClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        if (!id) return;
        const row = ROWS.find((r) => r.id === id);
        this.dispatchEvent(
            new CustomEvent('clusterselect', {
                detail: {
                    id,
                    feedbackTheme: row?.feedbackTheme,
                    category: row?.category
                },
                bubbles: true,
                composed: true
            })
        );
    }

    /**
     * Fires when the Conversations badge is clicked. Same event shape as
     * `ui-optimize-themes-view.handleOpenConversations` so parent handlers
     * can be reused.
     */
    handleOpenConversations(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id) return;
        const row = ROWS.find((r) => r.id === id);
        if (!row) return;
        this.dispatchEvent(
            new CustomEvent('conversationsopen', {
                detail: {
                    id: row.id,
                    clusterName: row.feedbackTheme,
                    category: row.category,
                    convCount: row.mentionsCount
                },
                bubbles: true,
                composed: true
            })
        );
    }

    /**
     * Row-action menu selection handler. `event.detail.value` is the menu
     * item's `value` (e.g. 'view', 'fix', 'dismiss'). The row id is on the
     * hosting `lightning-button-menu`'s `data-id` — we read it off the
     * `event.currentTarget`.
     */
    handleRowAction(event) {
        const id = event.currentTarget.dataset.id;
        const value = event.detail?.value;
        if (!id || !value) return;
        this.dispatchEvent(
            new CustomEvent('rowaction', {
                detail: { id, action: value },
                bubbles: true,
                composed: true
            })
        );
    }
}
