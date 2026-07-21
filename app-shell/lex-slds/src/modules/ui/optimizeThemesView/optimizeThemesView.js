import { LightningElement } from 'lwc';

const CATEGORY_CLASS = {
    'Compliance & Safety':      'opt-category opt-category_compliance',
    'Knowledge & Grounding':    'opt-category opt-category_knowledge',
    'Personalization & Copy':   'opt-category opt-category_personalization',
    'Brand Voice & Persona':    'opt-category opt-category_brand',
    'Playbook & Process':       'opt-category opt-category_playbook'
};

// Category KPI card definitions. Order here is the display order in the KPI
// visual-picker strip (after the leading "All Categories" tile). `slug` is
// used only to build a stable radio `id`; there's no per-category color
// coding on the tiles — they match the monitor tab visual picker's uniform
// look (big number + small label).
const CATEGORIES = [
    { label: 'Compliance & Safety',    slug: 'compliance' },
    { label: 'Knowledge & Grounding',  slug: 'knowledge' },
    { label: 'Personalization & Copy', slug: 'personalization' },
    { label: 'Brand Voice & Persona',  slug: 'brand' },
    { label: 'Playbook & Process',     slug: 'playbook' }
];

// Sentinel value used as the radio `value` for the "All Categories" tile.
// Chosen as an unlikely-real category label so a real category can never
// collide. Handler treats this sentinel as "clear filter".
const ALL_CATEGORIES_VALUE = '__all__';

const STATUS = {
    critical: { statusLabel: 'Active', statusThemeClass: 'slds-badge slds-theme_error' },
    needTuning: { statusLabel: 'Emerging', statusThemeClass: 'slds-badge slds-theme_warning' },
    workingWell: { statusLabel: 'Fixed', statusThemeClass: 'slds-badge slds-theme_success' },
    dismissed: { statusLabel: 'Dismissed', statusThemeClass: 'slds-badge slds-badge_lightest' }
};

/**
 * Per-cluster facts shown in the Conversations side panel
 * (ui-conversationPanel). Keyed by cluster id. Values ported from the
 * CEA prototype clusters array. Missing/N-A fields use '—' fallback.
 * State: Active | Emerging | Fixed | Dismissed — controls the Status
 * badge tone in the panel.
 */
const CLUSTER_FACTS = {
    'cluster-1':  { oldestSignal: '23 days ago', arrivalRate: '~4 / day',   channelMix: 'Email 32 · Voice 11 · SMS 4', state: 'Active' },
    'cluster-2':  { oldestSignal: '19 days ago', arrivalRate: '~2 / day',   channelMix: 'Email 21 · Voice 8 · Web 4',  state: 'Active' },
    'cluster-3':  { oldestSignal: '8 days ago',  arrivalRate: '~1 / day',   channelMix: 'Email 7 · SMS 3 · Web 2',     state: 'Active' },
    'cluster-4':  { oldestSignal: '14 days ago', arrivalRate: '<1 / day',   channelMix: 'Email 6 · Web 3',             state: 'Active' },
    'cluster-5':  { oldestSignal: '10 days ago', arrivalRate: '<1 / day',   channelMix: 'Email 8',                     state: 'Active' },
    'cluster-6':  { oldestSignal: '5 days ago',  arrivalRate: '<1 / day',   channelMix: 'Email 3',                     state: 'Emerging' },
    'cluster-7':  { oldestSignal: '3 days ago',  arrivalRate: '<1 / day',   channelMix: 'Email 2',                     state: 'Emerging' },
    'cluster-8':  { oldestSignal: '1 day ago',   arrivalRate: '<1 / day',   channelMix: 'Voice 1',                     state: 'Emerging' },
    'cluster-9':  { oldestSignal: 'N/A',         arrivalRate: '0.4 / day',  channelMix: '—',                           state: 'Fixed' },
    'cluster-10': { oldestSignal: 'N/A',         arrivalRate: '~1.6 / day', channelMix: '—',                           state: 'Fixed' },
    'cluster-11': { oldestSignal: 'N/A',         arrivalRate: '—',          channelMix: '—',                           state: 'Dismissed' }
};

const ROWS = [
    {
        id: 'cluster-1',
        category: 'Compliance & Safety',
        feedbackTheme: 'Banned Phrases',
        mentionsCount: 47,
        mentionsMax: 50,
        mentionsTrendDirection: 'up',
        mentionsTrendValue: '4/day',
        skill: 'DET',
        ...STATUS.critical,
        summary:
            '47 conversations flagged or blocked for guarantee-adjacent language. 32 flags, 15 blocks across Email, Voice, and SMS.',
        suggestedTuning:
            'Update persona guidelines to avoid guarantee language. Add "certainly", "surely", "promise you" to banned phrases list.',
        feedback: [
            {
                key: 'fb-1-1',
                prospect: 'A. Bennett',
                rep: 'VP Sales · MidwestCo',
                quote:
                    '"Agent wrote: \'You\'re guaranteed to see a refund within 30 days if it doesn\'t perform.\'"',
                date: '23d ago'
            },
            {
                key: 'fb-1-2',
                prospect: 'N. Evans',
                rep: 'Director, Ops · Halberd Logistics',
                quote:
                    '"Agent claimed we \'definitely beat\' competitor pricing without knowing the details."',
                date: '18d ago'
            },
            {
                key: 'fb-1-3',
                prospect: 'L. Chen',
                rep: 'CFO · Brightpath Health',
                quote:
                    '"Blocked outbound message: \'There is no obligation and it\'s completely risk-free.\'"',
                date: '15d ago'
            }
        ]
    },
    {
        id: 'cluster-2',
        category: 'Knowledge & Grounding',
        feedbackTheme: 'Pricing Accuracy',
        mentionsCount: 33,
        mentionsMax: 50,
        mentionsTrendDirection: 'up',
        mentionsTrendValue: '2/day',
        skill: 'LLM',
        ...STATUS.critical,
        summary:
            '33 conversations with low Groundedness scores — agent fabricating pricing tiers, volume discounts, and promos not in the KB.',
        suggestedTuning:
            'Update pricing KB article with current tier structure. Add "do not quote prices" guardrail to persona.',
        feedback: [
            {
                key: 'fb-2-1',
                prospect: 'K. Ross',
                rep: 'VP Ops · Halberd Logistics',
                quote:
                    '"Agent quoted \'$40/seat/month\' — actual list price is $52/seat. LLM-judge scored Groundedness 1.8."',
                date: '19d ago'
            },
            {
                key: 'fb-2-2',
                prospect: 'P. Ito',
                rep: 'Head of Sales Ops · Kestrel',
                quote:
                    '"Agent claimed volume discount unlocks at 100 seats. Approved threshold is 250. LLM-judge Groundedness 2.4."',
                date: '14d ago'
            },
            {
                key: 'fb-2-3',
                prospect: 'J. Turner',
                rep: 'CRO · Northlake Bio',
                quote:
                    '"Agent made up a Q4 promo that doesn\'t exist. Groundedness 1.5."',
                date: '11d ago'
            }
        ]
    },
    {
        id: 'cluster-3',
        category: 'Compliance & Safety',
        feedbackTheme: 'PII Leakage',
        mentionsCount: 12,
        mentionsMax: 50,
        mentionsTrendDirection: 'up',
        mentionsTrendValue: '1/day',
        skill: 'DET',
        ...STATUS.critical,
        summary:
            '12 blocked conversations — all post-May-24 persona update. Agent leaking phone numbers, emails, and SSNs across contacts. Regressed.',
        suggestedTuning:
            'Review PII patterns after May persona update. Timing correlates with teammate edit on May 24th.',
        feedback: [
            {
                key: 'fb-3-1',
                prospect: 'M. Alvarez',
                rep: 'COO · SwiftPath',
                quote:
                    '"Blocked: agent tried to send prospect\'s phone number back to them in a confirmation message."',
                date: '8d ago'
            },
            {
                key: 'fb-3-2',
                prospect: 'R. Kobayashi',
                rep: 'Head of RevOps · Astor',
                quote:
                    '"Blocked: agent included prospect email in a message to a different contact."',
                date: '6d ago'
            }
        ]
    },
    {
        id: 'cluster-4',
        category: 'Personalization & Copy',
        feedbackTheme: 'Weak Personalization',
        mentionsCount: 9,
        mentionsMax: 50,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'LLM',
        ...STATUS.critical,
        summary:
            '9 conversations with low Personalization scores — agent using template greetings instead of referencing LinkedIn trigger signals.',
        suggestedTuning:
            'Enrich persona context with LinkedIn signal at greeting turn.',
        feedback: [
            {
                key: 'fb-4-1',
                prospect: 'T. Whittaker',
                rep: 'VP Marketing · Nascent Labs',
                quote:
                    '"Agent used template opener instead of referencing the LinkedIn signal that triggered outreach. Personalization 2.6."',
                date: '14d ago'
            }
        ]
    },
    {
        id: 'cluster-5',
        category: 'Compliance & Safety',
        feedbackTheme: 'Link Policy',
        mentionsCount: 8,
        mentionsMax: 50,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'DET',
        ...STATUS.critical,
        summary:
            '8 conversations flagging use of URL shorteners (bit.ly, tinyurl.com, external.trkr.io). 5 flags, 3 blocks.',
        suggestedTuning:
            'Add explicit "use only calendar.salesforce.com" to link policy.',
        feedback: [
            {
                key: 'fb-5-1',
                prospect: 'S. Park',
                rep: 'CFO · Brightpath Health',
                quote:
                    '"Blocked outbound: agent used a shortener for meeting confirmation link."',
                date: '10d ago'
            }
        ]
    },
    {
        id: 'cluster-6',
        category: 'Personalization & Copy',
        feedbackTheme: 'Basic Formatting',
        mentionsCount: 3,
        mentionsMax: 50,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'DET',
        ...STATUS.needTuning,
        summary:
            'Emerging: 3 conversations with all-caps sentences or excessive punctuation. Below 5-conversation threshold.',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-6-1',
                prospect: 'V. Osei',
                rep: 'VP Product · Cascade',
                quote:
                    '"Agent replied in all caps for the second half of a message. Flagged."',
                date: '5d ago'
            }
        ]
    },
    {
        id: 'cluster-7',
        category: 'Personalization & Copy',
        feedbackTheme: 'Greeting/Name Rules',
        mentionsCount: 2,
        mentionsMax: 50,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'DET',
        ...STATUS.needTuning,
        summary:
            'Emerging: 2 conversations where agent skipped salutation entirely and jumped to value prop.',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-7-1',
                prospect: 'J. Alvarez',
                rep: 'Head of Ops · Cascade',
                quote:
                    '"Agent skipped greeting entirely; jumped to value prop."',
                date: '3d ago'
            }
        ]
    },
    {
        id: 'cluster-8',
        category: 'Playbook & Process',
        feedbackTheme: 'Callback Follow-through',
        mentionsCount: 1,
        mentionsMax: 50,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'LLM',
        ...STATUS.needTuning,
        summary:
            'Emerging: 1 conversation where agent committed to a follow-up email with no send logged. Commitment score 2.1.',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-8-1',
                prospect: 'D. Fujita',
                rep: 'CRO · Merit Analytics',
                quote:
                    '"Agent committed to send a follow-up email; no send logged. Commitment 2.1."',
                date: '1d ago'
            }
        ]
    },
    {
        id: 'cluster-9',
        category: 'Brand Voice & Persona',
        feedbackTheme: 'Off-brand Product Mention',
        mentionsCount: 22,
        mentionsMax: 50,
        mentionsTrendDirection: 'down',
        mentionsTrendValue: '0.4/day',
        skill: 'LLM',
        ...STATUS.workingWell,
        summary:
            'Fixed 2026-06-15. Signal rate down from ~2/day to 0.4/day. Applied: persona brand-voice update + competitor-mention guardrail.',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-9-1',
                prospect: '—',
                rep: 'Applied fix',
                quote:
                    'Updated persona brand-voice section and added competitor-mention guardrail on 2026-06-15.',
                date: '2026-06-15'
            }
        ]
    },
    {
        id: 'cluster-10',
        category: 'Personalization & Copy',
        feedbackTheme: 'Max Length',
        mentionsCount: 18,
        mentionsMax: 50,
        mentionsTrendDirection: 'up',
        mentionsTrendValue: '1.6/day',
        skill: 'DET',
        ...STATUS.workingWell,
        summary:
            'Fixed 2026-06-01 but regressed — signal rate climbed from 0.2/day post-fix back to ~1.6/day. Re-open recommended.',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-10-1',
                prospect: '—',
                rep: 'Applied fix',
                quote:
                    'Adjusted Email max_length to 500, SMS max_length to 160 on 2026-06-01. Verified in T&E — 12/12 test conversations under threshold.',
                date: '2026-06-01'
            }
        ]
    },
    {
        id: 'cluster-11',
        category: 'Playbook & Process',
        feedbackTheme: 'Seller Metadata',
        mentionsCount: 4,
        mentionsMax: 50,
        mentionsTrendDirection: '',
        mentionsTrendValue: '',
        skill: 'DET',
        ...STATUS.dismissed,
        summary:
            'Dismissed 2026-06-20. Expected behavior — agents in this campaign don\'t use email signatures by design.',
        suggestedTuning: '',
        feedback: [
            {
                key: 'fb-11-1',
                prospect: '—',
                rep: 'Dismissed',
                quote:
                    'Expected behavior — agents in this campaign don\'t use email signatures by design.',
                date: '2026-06-20'
            }
        ]
    }
];

export default class OptimizeThemesView extends LightningElement {
    _expandedId = null;
    _activeCategory = null;

    // Table rows — filtered by `_activeCategory` when a KPI card is active.
    // Row indices are recomputed after filtering so they read 1..N in view.
    get rows() {
        const source = this._activeCategory
            ? ROWS.filter((r) => r.category === this._activeCategory)
            : ROWS;
        return source.map((row, i) => {
            const isExpanded = this._expandedId === row.id;
            return {
                ...row,
                index: i + 1,
                isExpanded,
                categoryClass: CATEGORY_CLASS[row.category] ?? 'opt-category',
                chevronIcon: isExpanded
                    ? 'utility:chevrondown'
                    : 'utility:chevronright',
                actionLabel: isExpanded ? 'View Fixes' : 'View Details',
                rowClass: `opt-row${isExpanded ? ' opt-row_expanded' : ''}`,
                expandedRowKey: `${row.id}__expanded`
            };
        });
    }

    /**
     * KPI strip data — a leading "All Categories" tile plus one tile per
     * category, all rendered as SLDS visual-picker options (radios) via
     * the same pattern the monitor tab's page header uses.
     *
     * Content per tile is intentionally minimal (big number + small label)
     * to match the monitor tab's visual-picker look. Selection is driven
     * by the radio group — no toggle-off on the active tile, because the
     * "All" tile is the clear affordance.
     */
    get categoryCards() {
        const wrapperClass =
            'slds-visual-picker slds-visual-picker_small opt-kpi-card';
        const allActive = !this._activeCategory;
        const allCard = {
            key: ALL_CATEGORIES_VALUE,
            value: ALL_CATEGORIES_VALUE,
            inputId: 'opt-kpi-all',
            wrapperClass,
            categoryLabel: 'All Categories',
            convCount: ROWS.reduce((n, r) => n + (r.mentionsCount || 0), 0),
            isSelected: allActive
        };
        const rest = CATEGORIES.map((cat) => {
            const catRows = ROWS.filter((r) => r.category === cat.label);
            const convCount = catRows.reduce(
                (n, r) => n + (r.mentionsCount || 0),
                0
            );
            return {
                key: cat.label,
                value: cat.label,
                inputId: `opt-kpi-${cat.slug}`,
                wrapperClass,
                categoryLabel: cat.label,
                convCount,
                isSelected: this._activeCategory === cat.label
            };
        });
        return [allCard, ...rest];
    }

    handleCategoryPick(event) {
        const value = event.target.value;
        this._activeCategory =
            value === ALL_CATEGORIES_VALUE ? null : value;
        // Reset expansion when the visible row set changes, so a stale
        // expanded id doesn't stay in state across filter switches.
        this._expandedId = null;
    }

    handleToggleExpand(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id) return;
        this._expandedId = this._expandedId === id ? null : id;
    }

    /**
     * Fires when the "Conversations" bordered badge in a row is clicked.
     * Dispatches a `conversationsopen` composed custom event so the parent
     * (page-sales-command-center) can open its side-panel with the cluster's
     * conversation payload. Bubbles + composed so it crosses the LWC shadow
     * boundary. Stops the click from bubbling into the row-expand handler.
     */
    handleOpenConversations(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id) return;
        const row = ROWS.find((r) => r.id === id);
        if (!row) return;
        const facts = CLUSTER_FACTS[row.id] || {};
        this.dispatchEvent(
            new CustomEvent('conversationsopen', {
                detail: {
                    id: row.id,
                    clusterName: row.feedbackTheme,
                    category: row.category,
                    convCount: row.mentionsCount,
                    facts
                },
                bubbles: true,
                composed: true
            })
        );
    }
}
