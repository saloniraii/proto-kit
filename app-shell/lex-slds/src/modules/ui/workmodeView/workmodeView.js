import { LightningElement } from 'lwc';
import { select } from 'd3-selection';
import {
    sankey as d3Sankey,
    sankeyJustify,
    sankeyLinkHorizontal
} from 'd3-sankey';
import cloud from 'd3-cloud';
import SankeyModal from 'ui/sankeyModal';

/**
 * Workmode tab for Sales Command Center.
 *
 * Content ported from the AI Signals panel in the internal `bea` prototype
 * (src/views/wallboard.html → #wbAiSignals). Three-column layout:
 *   - Left rail: search + list of KPI-style signal cards
 *   - Middle:    signal header, metrics grid, conversation-outcomes viz,
 *                conversations carousel
 *   - Right:     actions panel — projected impact KPIs + action cards
 *
 * The Sankey visualization from the source is preserved as a simplified
 * inline SVG per signal so we don't pull in d3 here.
 */
// "Negative" outcome nodes — links terminating here get a red gradient in
// the mini sankey. Matches the `NEG_NODES` set in wallboard.html.
const SANKEY_NEG_NODES = new Set([
    'Lost to Competitor',
    'Pricing Objection',
    'Stalled Conversation',
    'Referral lost',
    'Dropped',
    'Unsubscribed',
    'Marked spam'
]);

// Full multi-column node/link dataset for the Competitor Pricing sankey —
// ported verbatim from wallboard.html § "buildSankeyMini". The mini renderer
// filters this to the paths that terminate at a negative outcome (plus one
// upstream hop) so we get the dense many-to-3 look.
const COMPETITOR_PRICING_FULL = {
    nodes: [
        { name: 'General FAQs', col: 0 },
        { name: 'Competitor Mention', col: 1 },
        { name: 'Feature Gap', col: 1 },
        { name: 'Pricing & Packaging', col: 2 },
        { name: 'Implementation Timeline', col: 2 },
        { name: 'Security/Compliance', col: 2 },
        { name: 'Training Programs', col: 2 },
        { name: 'Technical Support', col: 2 },
        { name: 'Contract Terms', col: 2 },
        { name: 'Case Studies', col: 2 },
        { name: 'Reliability', col: 2 },
        { name: 'Cost & Pricing Comparison', col: 3 },
        { name: 'Feature Demo', col: 3 },
        { name: 'Data Privacy Guarantees', col: 3 },
        { name: 'Uptime History', col: 3 },
        { name: 'Testimonials', col: 3 },
        { name: 'Ecosystem', col: 3 },
        { name: 'Scalability', col: 3 },
        { name: 'Customization/Flexibility', col: 3 },
        { name: 'UI Comparison', col: 3 },
        { name: 'Switching Costs', col: 3 },
        { name: 'Feature Parity Breakdown', col: 3 },
        { name: 'Sent Competitive Pricing', col: 4 },
        { name: 'Book Meeting', col: 4 },
        { name: 'Schedule Demo', col: 4 },
        { name: 'Quote', col: 4 },
        { name: 'Lost to Competitor', col: 4 },
        { name: 'Pricing Objection', col: 4 },
        { name: 'Stalled Conversation', col: 4 }
    ],
    links: [
        { source: 'General FAQs', target: 'Competitor Mention', value: 38200 },
        { source: 'General FAQs', target: 'Feature Gap', value: 18400 },
        { source: 'Competitor Mention', target: 'Pricing & Packaging', value: 14800 },
        { source: 'Competitor Mention', target: 'Implementation Timeline', value: 5200 },
        { source: 'Competitor Mention', target: 'Security/Compliance', value: 6100 },
        { source: 'Competitor Mention', target: 'Training Programs', value: 3100 },
        { source: 'Competitor Mention', target: 'Technical Support', value: 2800 },
        { source: 'Competitor Mention', target: 'Contract Terms', value: 2600 },
        { source: 'Feature Gap', target: 'Case Studies', value: 4200 },
        { source: 'Feature Gap', target: 'Reliability', value: 3800 },
        { source: 'Feature Gap', target: 'Training Programs', value: 2900 },
        { source: 'Feature Gap', target: 'Technical Support', value: 3400 },
        { source: 'Feature Gap', target: 'Security/Compliance', value: 2100 },
        { source: 'Pricing & Packaging', target: 'Cost & Pricing Comparison', value: 9400 },
        { source: 'Pricing & Packaging', target: 'Switching Costs', value: 3200 },
        { source: 'Implementation Timeline', target: 'Feature Demo', value: 3100 },
        { source: 'Implementation Timeline', target: 'Uptime History', value: 2100 },
        { source: 'Security/Compliance', target: 'Data Privacy Guarantees', value: 5800 },
        { source: 'Security/Compliance', target: 'Ecosystem', value: 2400 },
        { source: 'Training Programs', target: 'Testimonials', value: 3200 },
        { source: 'Training Programs', target: 'Scalability', value: 2800 },
        { source: 'Technical Support', target: 'Customization/Flexibility', value: 3600 },
        { source: 'Technical Support', target: 'UI Comparison', value: 2600 },
        { source: 'Contract Terms', target: 'Switching Costs', value: 1400 },
        { source: 'Contract Terms', target: 'Feature Parity Breakdown', value: 1200 },
        { source: 'Case Studies', target: 'Testimonials', value: 2200 },
        { source: 'Case Studies', target: 'Feature Parity Breakdown', value: 2000 },
        { source: 'Reliability', target: 'Uptime History', value: 2200 },
        { source: 'Reliability', target: 'Ecosystem', value: 1600 },
        { source: 'Cost & Pricing Comparison', target: 'Sent Competitive Pricing', value: 3200 },
        { source: 'Cost & Pricing Comparison', target: 'Lost to Competitor', value: 4100 },
        { source: 'Cost & Pricing Comparison', target: 'Pricing Objection', value: 2100 },
        { source: 'Feature Demo', target: 'Schedule Demo', value: 2200 },
        { source: 'Feature Demo', target: 'Book Meeting', value: 900 },
        { source: 'Data Privacy Guarantees', target: 'Book Meeting', value: 2600 },
        { source: 'Data Privacy Guarantees', target: 'Schedule Demo', value: 1800 },
        { source: 'Data Privacy Guarantees', target: 'Stalled Conversation', value: 1400 },
        { source: 'Uptime History', target: 'Quote', value: 2400 },
        { source: 'Uptime History', target: 'Book Meeting', value: 1900 },
        { source: 'Testimonials', target: 'Sent Competitive Pricing', value: 2200 },
        { source: 'Testimonials', target: 'Schedule Demo', value: 1600 },
        { source: 'Testimonials', target: 'Book Meeting', value: 1600 },
        { source: 'Ecosystem', target: 'Quote', value: 2000 },
        { source: 'Ecosystem', target: 'Stalled Conversation', value: 2000 },
        { source: 'Scalability', target: 'Schedule Demo', value: 1600 },
        { source: 'Scalability', target: 'Book Meeting', value: 1200 },
        { source: 'Customization/Flexibility', target: 'Quote', value: 1800 },
        { source: 'Customization/Flexibility', target: 'Stalled Conversation', value: 1800 },
        { source: 'UI Comparison', target: 'Lost to Competitor', value: 1400 },
        { source: 'UI Comparison', target: 'Pricing Objection', value: 1200 },
        { source: 'Switching Costs', target: 'Lost to Competitor', value: 2800 },
        { source: 'Switching Costs', target: 'Pricing Objection', value: 1800 },
        { source: 'Feature Parity Breakdown', target: 'Lost to Competitor', value: 1900 },
        { source: 'Feature Parity Breakdown', target: 'Stalled Conversation', value: 1300 }
    ]
};

// Sankey node/link graphs per signal. `full: true` graphs go through the
// negative-target filter for the dense many-to-3 look (matches wbSankeyMini);
// simpler graphs are drawn as-is.
const SANKEY_GRAPHS = {
    'kitchen-fittings': {
        nodes: [
            { name: 'VIP fittings' },
            { name: 'On schedule' },
            { name: 'Delayed' },
            { name: 'Recovered' },
            { name: 'At risk' },
            { name: 'Referral kept' },
            { name: 'Referral lost' }
        ],
        links: [
            { source: 'VIP fittings', target: 'On schedule', value: 24 },
            { source: 'VIP fittings', target: 'Delayed', value: 12 },
            { source: 'On schedule', target: 'Referral kept', value: 22 },
            { source: 'On schedule', target: 'Referral lost', value: 2 },
            { source: 'Delayed', target: 'Recovered', value: 5 },
            { source: 'Delayed', target: 'At risk', value: 7 },
            { source: 'Recovered', target: 'Referral kept', value: 4 },
            { source: 'At risk', target: 'Referral lost', value: 7 }
        ]
    },
    'competitor-pricing': {
        // Full multi-column dataset; renderer filters to negative-target paths.
        nodes: COMPETITOR_PRICING_FULL.nodes,
        links: COMPETITOR_PRICING_FULL.links,
        useNegativeFilter: true
    },
    'qualification-drop': {
        nodes: [
            { name: 'Top of funnel' },
            { name: 'MQL' },
            { name: 'SQL' },
            { name: 'Below-target reps' },
            { name: 'Weak champion' },
            { name: 'Dropped' }
        ],
        links: [
            { source: 'Top of funnel', target: 'MQL', value: 100 },
            { source: 'MQL', target: 'SQL', value: 32 },
            { source: 'MQL', target: 'Below-target reps', value: 40 },
            { source: 'MQL', target: 'Weak champion', value: 28 },
            { source: 'Below-target reps', target: 'Dropped', value: 32 },
            { source: 'Weak champion', target: 'Dropped', value: 24 }
        ]
    },
    'opt-out-spike': {
        nodes: [
            { name: 'Sends' },
            { name: 'Delivered' },
            { name: 'Opened' },
            { name: 'Unsubscribed' },
            { name: 'Marked spam' },
            { name: 'Retained' }
        ],
        links: [
            { source: 'Sends', target: 'Delivered', value: 90 },
            { source: 'Delivered', target: 'Opened', value: 55 },
            { source: 'Delivered', target: 'Unsubscribed', value: 22 },
            { source: 'Delivered', target: 'Marked spam', value: 8 },
            { source: 'Opened', target: 'Retained', value: 45 },
            { source: 'Opened', target: 'Unsubscribed', value: 10 }
        ]
    },
    'banned-phrases': {
        nodes: [
            { name: 'Messages drafted' },
            { name: 'Guarantee language' },
            { name: 'Flagged' },
            { name: 'Stalled Conversation' },
            { name: 'Delivered' }
        ],
        links: [
            { source: 'Messages drafted', target: 'Guarantee language', value: 47 },
            { source: 'Guarantee language', target: 'Flagged', value: 32 },
            { source: 'Guarantee language', target: 'Stalled Conversation', value: 15 },
            { source: 'Flagged', target: 'Delivered', value: 32 }
        ]
    },
    'pricing-accuracy': {
        nodes: [
            { name: 'Pricing query' },
            { name: 'KB miss' },
            { name: 'Fabricated answer' },
            { name: 'Stalled Conversation' },
            { name: 'Flagged' }
        ],
        links: [
            { source: 'Pricing query', target: 'KB miss', value: 33 },
            { source: 'KB miss', target: 'Fabricated answer', value: 33 },
            { source: 'Fabricated answer', target: 'Stalled Conversation', value: 20 },
            { source: 'Fabricated answer', target: 'Flagged', value: 13 }
        ]
    },
    'pii-leakage': {
        nodes: [
            { name: 'Message composed' },
            { name: 'PII detected' },
            { name: 'Stalled Conversation' },
            { name: 'Remediated' }
        ],
        links: [
            { source: 'Message composed', target: 'PII detected', value: 12 },
            { source: 'PII detected', target: 'Stalled Conversation', value: 12 },
            { source: 'PII detected', target: 'Remediated', value: 0 }
        ]
    },
    'weak-personalization': {
        nodes: [
            { name: 'Outreach trigger' },
            { name: 'Template greeting' },
            { name: 'Stalled Conversation' },
            { name: 'Replied' }
        ],
        links: [
            { source: 'Outreach trigger', target: 'Template greeting', value: 9 },
            { source: 'Template greeting', target: 'Stalled Conversation', value: 7 },
            { source: 'Template greeting', target: 'Replied', value: 2 }
        ]
    },
    'link-policy': {
        nodes: [
            { name: 'Link inserted' },
            { name: 'Shortener detected' },
            { name: 'Stalled Conversation' },
            { name: 'Flagged' }
        ],
        links: [
            { source: 'Link inserted', target: 'Shortener detected', value: 8 },
            { source: 'Shortener detected', target: 'Stalled Conversation', value: 3 },
            { source: 'Shortener detected', target: 'Flagged', value: 5 }
        ]
    },
    'basic-formatting': {
        nodes: [
            { name: 'Message drafted' },
            { name: 'Formatting issue' },
            { name: 'Flagged' },
            { name: 'Sent' }
        ],
        links: [
            { source: 'Message drafted', target: 'Formatting issue', value: 3 },
            { source: 'Formatting issue', target: 'Flagged', value: 3 },
            { source: 'Message drafted', target: 'Sent', value: 97 }
        ]
    },
    'greeting-name-rules': {
        nodes: [
            { name: 'Greeting turn' },
            { name: 'Missing salutation' },
            { name: 'Flagged' },
            { name: 'Sent' }
        ],
        links: [
            { source: 'Greeting turn', target: 'Missing salutation', value: 2 },
            { source: 'Missing salutation', target: 'Flagged', value: 2 },
            { source: 'Greeting turn', target: 'Sent', value: 98 }
        ]
    },
    'callback-follow-through': {
        nodes: [
            { name: 'Commitment made' },
            { name: 'Follow-up due' },
            { name: 'No send logged' },
            { name: 'Flagged' }
        ],
        links: [
            { source: 'Commitment made', target: 'Follow-up due', value: 1 },
            { source: 'Follow-up due', target: 'No send logged', value: 1 },
            { source: 'No send logged', target: 'Flagged', value: 1 }
        ]
    },
    'off-brand-mention': {
        nodes: [
            { name: 'Product mention' },
            { name: 'Brand check' },
            { name: 'Off-brand (pre-fix)' },
            { name: 'Flagged' },
            { name: 'Fixed' }
        ],
        links: [
            { source: 'Product mention', target: 'Brand check', value: 22 },
            { source: 'Brand check', target: 'Off-brand (pre-fix)', value: 22 },
            { source: 'Off-brand (pre-fix)', target: 'Flagged', value: 22 },
            { source: 'Flagged', target: 'Fixed', value: 18 }
        ]
    },
    'max-length': {
        nodes: [
            { name: 'Message drafted' },
            { name: 'Over limit' },
            { name: 'Stalled Conversation' },
            { name: 'Truncated' }
        ],
        links: [
            { source: 'Message drafted', target: 'Over limit', value: 18 },
            { source: 'Over limit', target: 'Stalled Conversation', value: 10 },
            { source: 'Over limit', target: 'Truncated', value: 8 }
        ]
    },
    'seller-metadata': {
        nodes: [
            { name: 'Message sent' },
            { name: 'No signature' },
            { name: 'Flagged' },
            { name: 'Dismissed' }
        ],
        links: [
            { source: 'Message sent', target: 'No signature', value: 4 },
            { source: 'No signature', target: 'Flagged', value: 4 },
            { source: 'Flagged', target: 'Dismissed', value: 4 }
        ]
    }
};

// Word-cloud tokens per signal (word + weight).
const CLOUD_WORDS = {
    'kitchen-fittings': [
        ['fittings', 30], ['VIP', 28], ['delay', 26], ['installation', 24],
        ['referral', 22], ['schedule', 20], ['reschedule', 18], ['CSAT', 16],
        ['loyalty', 15], ['renovation', 14], ['contractor', 13], ['ticket', 12],
        ['SLA', 12], ['warranty', 11], ['ambassador', 10], ['pipeline', 9],
        ['handoff', 8], ['quality', 8], ['revisit', 7]
    ],
    'competitor-pricing': [
        ['pricing', 30], ['competitor', 28], ['discount', 26], ['enterprise', 24],
        ['comparison', 22], ['ROI', 21], ['contract', 20], ['switching', 19],
        ['migration', 18], ['demo', 17], ['proposal', 16], ['objection', 15],
        ['negotiation', 14], ['trial', 14], ['licensing', 13], ['timeline', 12],
        ['security', 11], ['compliance', 10], ['renewal', 9], ['budget', 8]
    ],
    'qualification-drop': [
        ['MQL', 30], ['SQL', 28], ['champion', 26], ['discovery', 24],
        ['persona', 22], ['pipeline', 20], ['coaching', 18], ['handoff', 17],
        ['ICP', 16], ['scoring', 15], ['nurture', 14], ['objection', 13],
        ['fit', 12], ['dropoff', 11], ['stage', 11], ['coverage', 10],
        ['review', 9], ['loss', 8]
    ],
    'opt-out-spike': [
        ['opt-out', 30], ['cadence', 28], ['frequency', 26], ['nurture', 24],
        ['unsubscribe', 22], ['deliverability', 20], ['sender', 18], ['spam', 17],
        ['throttle', 16], ['sequence', 15], ['reply', 14], ['bounce', 13],
        ['segmentation', 12], ['reactivation', 11], ['fatigue', 10],
        ['open-rate', 9], ['A/B', 8]
    ],
    'banned-phrases': [
        ['guarantee', 30], ['refund', 28], ['risk-free', 26], ['promise', 24],
        ['obligation', 22], ['certainly', 20], ['surely', 18], ['money-back', 16],
        ['block', 15], ['flag', 14], ['persona', 13], ['guardrail', 12],
        ['outbound', 11], ['voice', 10], ['email', 9], ['SMS', 8]
    ],
    'pricing-accuracy': [
        ['pricing', 30], ['groundedness', 28], ['KB', 26], ['fabricated', 24],
        ['tier', 22], ['discount', 20], ['promo', 18], ['list-price', 16],
        ['seats', 15], ['volume', 14], ['article', 13], ['guardrail', 12],
        ['quota', 11], ['objection', 10], ['handoff', 9], ['accuracy', 8]
    ],
    'pii-leakage': [
        ['PII', 30], ['phone', 28], ['email', 26], ['SSN', 24],
        ['block', 22], ['pattern', 20], ['persona', 18], ['May-24', 16],
        ['regression', 15], ['detection', 14], ['compliance', 13], ['privacy', 12],
        ['contact', 11], ['outbound', 10], ['remediate', 9], ['audit', 8]
    ],
    'weak-personalization': [
        ['personalization', 30], ['LinkedIn', 28], ['trigger', 26], ['greeting', 24],
        ['template', 22], ['signal', 20], ['opener', 18], ['persona', 16],
        ['outreach', 15], ['score', 14], ['hook', 13], ['reply-rate', 12],
        ['context', 11], ['relevance', 10], ['first-touch', 9], ['sequence', 8]
    ],
    'link-policy': [
        ['shortener', 30], ['bit.ly', 28], ['tinyurl', 26], ['block', 24],
        ['link', 22], ['policy', 20], ['calendar', 18], ['domain', 16],
        ['outbound', 15], ['flag', 14], ['confirmation', 13], ['meeting', 12],
        ['guardrail', 11], ['URL', 10], ['redirect', 9], ['compliance', 8]
    ],
    'basic-formatting': [
        ['all-caps', 30], ['punctuation', 28], ['formatting', 26], ['sentence', 24],
        ['flag', 22], ['draft', 20], ['tone', 18], ['style', 16],
        ['readability', 15], ['email', 14], ['persona', 13], ['guardrail', 12],
        ['outbound', 11], ['review', 10], ['pattern', 9], ['emerging', 8]
    ],
    'greeting-name-rules': [
        ['salutation', 30], ['greeting', 28], ['name', 26], ['opener', 24],
        ['flag', 22], ['template', 20], ['persona', 18], ['first-touch', 16],
        ['value-prop', 15], ['email', 14], ['rule', 13], ['guardrail', 12],
        ['cadence', 11], ['outbound', 10], ['emerging', 9], ['style', 8]
    ],
    'callback-follow-through': [
        ['commitment', 30], ['follow-up', 28], ['callback', 26], ['no-send', 24],
        ['flag', 22], ['voice', 20], ['LLM-judge', 18], ['score', 16],
        ['promise', 15], ['next-step', 14], ['log', 13], ['CRM', 12],
        ['persona', 11], ['emerging', 10], ['sequence', 9], ['trigger', 8]
    ],
    'off-brand-mention': [
        ['competitor', 30], ['brand', 28], ['mention', 26], ['persona', 24],
        ['guardrail', 22], ['fixed', 20], ['LLM-judge', 18], ['flag', 16],
        ['product', 15], ['voice', 14], ['off-brand', 13], ['tracker', 12],
        ['improvement', 11], ['training', 10], ['snippet', 9], ['review', 8]
    ],
    'max-length': [
        ['length', 30], ['truncation', 28], ['SMS', 26], ['email', 24],
        ['max_length', 22], ['rule', 20], ['regression', 18], ['fixed', 16],
        ['threshold', 15], ['block', 14], ['DET', 13], ['config', 12],
        ['test', 11], ['T&E', 10], ['drift', 9], ['monitor', 8]
    ],
    'seller-metadata': [
        ['signature', 30], ['metadata', 28], ['seller', 26], ['dismissed', 24],
        ['campaign', 22], ['expected', 20], ['design', 18], ['flag', 16],
        ['DET', 15], ['email', 14], ['pattern', 13], ['behavior', 12],
        ['historical', 11], ['reactivate', 10], ['rule', 9], ['review', 8]
    ]
};

// Left-rail signal card display metadata. Keyed by signal id so the SIGNALS
// data below stays untouched. `startedDays` renders as "started N days ago";
// optional `dueDays` triggers the scheduled state (blue tint + "Due in Nd").
const SIGNAL_TIMING = {
    'opt-out-spike':          { startedDays: 7 },
    'banned-phrases':         { startedDays: 19 },
    'pricing-accuracy':       { startedDays: 19 },
    'pii-leakage':            { startedDays: 30 },
    'weak-personalization':   { startedDays: 14 },
    'link-policy':            { startedDays: 10 },
    'basic-formatting':       { startedDays: 5 },
    'greeting-name-rules':    { startedDays: 3 },
    'callback-follow-through':{ startedDays: 1 },
    'off-brand-mention':      { startedDays: 26 },
    'max-length':             { startedDays: 40 },
    'seller-metadata':        { startedDays: 21 }
};

// Per-signal fact data used by the middle-pane metrics grid. Every signal
// standardizes on the same 4 metrics: Oldest signal, Arrival rate,
// Channel mix, Status. `channelMix` is a structured array of channel-
// count pairs so the metric can render one small icon per channel
// (utility:email / utility:call / utility:sms / utility:desktop) with
// the count next to it. `null` means "no channels — render em-dash".
const SIGNAL_FACTS = {
    'opt-out-spike':          { arrivalRate: '~4 / day',   channelMix: [{ channel: 'email', count: 140 }],                                                                       state: 'Active' },
    'banned-phrases':         { arrivalRate: '~4 / day',   channelMix: [{ channel: 'email', count: 32 }, { channel: 'voice', count: 11 }, { channel: 'sms', count: 4 }],         state: 'Active' },
    'pricing-accuracy':       { arrivalRate: '~2 / day',   channelMix: [{ channel: 'email', count: 21 }, { channel: 'voice', count: 8 }, { channel: 'web', count: 4 }],          state: 'Active' },
    'pii-leakage':            { arrivalRate: '~1 / day',   channelMix: [{ channel: 'email', count: 7 },  { channel: 'sms', count: 3 },   { channel: 'web', count: 2 }],          state: 'Active' },
    'weak-personalization':   { arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 6 },  { channel: 'web', count: 3 }],                                          state: 'Active' },
    'link-policy':            { arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 8 }],                                                                         state: 'Active' },
    'basic-formatting':       { arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 3 }],                                                                         state: 'Emerging' },
    'greeting-name-rules':    { arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 2 }],                                                                         state: 'Emerging' },
    'callback-follow-through':{ arrivalRate: '< 1 / day',  channelMix: [{ channel: 'voice', count: 1 }],                                                                         state: 'Emerging' },
    'off-brand-mention':      { arrivalRate: '0.4 / day',  channelMix: null,                                                                                                     state: 'Fixed' },
    'max-length':             { arrivalRate: '~1.6 / day', channelMix: null,                                                                                                     state: 'Fixed' },
    'seller-metadata':        { arrivalRate: '—',          channelMix: null,                                                                                                     state: 'Dismissed' }
};

// Channel → utility icon name for the Channel mix tile. Falls back to
// utility:record for unknown channels so the template always has an icon.
const CHANNEL_ICON = {
    email: 'utility:email',
    voice: 'utility:call',
    sms:   'utility:sms',
    web:   'utility:desktop'
};

// Per-signal featured mention shown in the middle pane's new "Featured
// Mention" section — quote + a link/label to the source (meeting title,
// email subject, etc.). Optional per signal; the section hides via
// `hasFeaturedMention` when the current signal has no entry.
const FEATURED_MENTIONS = {
    'banned-phrases': {
        quote:
            'These "guaranteed" phrases keep getting flagged in outbound — we need to trim them before the next batch send.',
        source: 'Coaching sync with A. Bennett'
    },
    'pricing-accuracy': {
        quote:
            'As a small business owner, budget constraints are a big concern, and Acme Inc\'s price increase is making it tough to continue investing in other development to…',
        source: 'Follow Up meeting with Red Door'
    },
    'pii-leakage': {
        quote:
            'Blocked message included a customer\'s phone number back in a confirmation — cannot let that ship.',
        source: 'Post-May-24 persona review'
    },
    'weak-personalization': {
        quote:
            'Template opener again — the agent skipped the LinkedIn trigger completely, so replies were cold.',
        source: 'Rep debrief with T. Whittaker'
    }
};

// Status → badge tone map. Active gets the filled-blue treatment; other
// states reuse existing warm/success/neutral tones.
const STATUS_BADGE = {
    Active:    'blue',
    Emerging:  'warm',
    Fixed:     'verified',
    Dismissed: 'outline'
};

const SIGNALS = [
    {
        id: 'banned-phrases',
        title: 'Banned Phrases',
        kpiValue: '47',
        summary: '32 flags, 15 blocks — guarantee-adjacent language across Email, Voice, SMS',
        iconAccent: 'var(--slds-g-color-palette-red-40, #ea001e)',
        subtitle: '47 conversations flagged or blocked for guarantee-adjacent language in the last 23 days',
        metrics: [
            { key: 'flags', label: 'Flags', value: '32' },
            { key: 'blocks', label: 'Blocks', value: '15' },
            { key: 'rate', label: 'Arrival rate', value: '~4 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '23 days ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'bennett',
                name: 'A. Bennett',
                meta: 'VP Sales · MidwestCo',
                preview: 'Agent wrote: "You\'re guaranteed to see a refund within 30 days if it doesn\'t perform."'
            },
            {
                key: 'evans',
                name: 'N. Evans',
                meta: 'Director, Ops · Halberd Logistics',
                preview: 'Agent claimed we "definitely beat" competitor pricing without knowing the details.'
            },
            {
                key: 'chen-bp',
                name: 'L. Chen',
                meta: 'CFO · Brightpath Health',
                preview: 'Blocked outbound message: "There is no obligation and it\'s completely risk-free."'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'Guarantee-adjacent language is generating 4 flags/blocks per day. Persona update + phrase expansion will close the gap.',
        actionKpis: [
            { key: 'flags', label: 'Daily Flags', current: '4', projected: '~1' },
            { key: 'blocks', label: 'Daily Blocks', current: '~2', projected: '~0' },
            { key: 'coverage', label: 'Phrase Coverage', current: 'Partial', projected: 'Full' }
        ],
        actions: [
            {
                key: 'bp-a1',
                title: 'Update persona guidelines',
                body: 'Add explicit guidance against guarantee/refund promises the agent isn\'t authorized to make.',
                buttonLabel: 'Update'
            },
            {
                key: 'bp-a2',
                title: 'Expand banned phrases list',
                body: 'Add "certainly", "surely", "promise you" to the banned phrases list — dry-run caught 8 additional blocks.',
                buttonLabel: 'Add'
            },
            {
                key: 'bp-a3',
                title: 'Surface blocks in Monitor',
                body: 'Currently blocked messages are silent. Route them to Monitor so managers get earlier visibility.',
                buttonLabel: 'Configure'
            }
        ],
        triggerBreakdown: [
            { trigger: 'guaranteed refund', count: 18 },
            { trigger: 'definitely beat',   count: 12 },
            { trigger: 'risk-free',         count: 9 },
            { trigger: 'no obligation',     count: 5 },
            { trigger: 'money back',        count: 3 }
        ],
        repsFeedback: [
            {
                name: 'Emily Torres',
                timestamp: '3d ago',
                quote:
                    'These are good but my reply rates drop on anything over 90 words.'
            },
            {
                name: 'Marcus Kim',
                timestamp: '3d ago',
                quote:
                    'First email is doing a discovery call\'s job. I want something I can send in 10 seconds.'
            },
            {
                name: 'Sydney Webster',
                timestamp: '2d ago',
                quote: 'Cut the 2nd paragraph. Keep just the trigger + ask.'
            },
            {
                name: 'Pablo Medina',
                timestamp: '',
                quote: 'Cut the 2nd paragraph. Keep just the trigger + ask.'
            }
        ]
    },
    {
        id: 'pricing-accuracy',
        title: 'Pricing Accuracy',
        kpiValue: '33',
        summary: 'Agent fabricating pricing tiers, discounts, and promos not in the KB',
        iconAccent: 'var(--slds-g-color-palette-orange-40, #dd7a01)',
        subtitle: '33 conversations with low Groundedness scores — KB article last updated April',
        metrics: [
            { key: 'convs', label: 'Conversations', value: '33', badge: 'hot' },
            { key: 'ground', label: 'Avg Groundedness', value: '< 3.0', badge: 'hot' },
            { key: 'rate', label: 'Arrival rate', value: '~2 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '19 days ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'ross',
                name: 'K. Ross',
                meta: 'VP Ops · Halberd Logistics',
                preview: 'Agent quoted "$40/seat/month" — actual list price is $52/seat. LLM-judge scored Groundedness 1.8.'
            },
            {
                key: 'ito',
                name: 'P. Ito',
                meta: 'Head of Sales Ops · Kestrel',
                preview: 'Agent claimed volume discount unlocks at 100 seats. Approved threshold is 250. Groundedness 2.4.'
            },
            {
                key: 'turner',
                name: 'J. Turner',
                meta: 'CRO · Northlake Bio',
                preview: 'Agent made up a Q4 promo that doesn\'t exist. Groundedness 1.5.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'Agent is fabricating when it can\'t ground answers — KB article out of date. Two fixes close 90% of cases.',
        actionKpis: [
            { key: 'ground', label: 'Groundedness', current: '< 3.0', projected: '> 4.0' },
            { key: 'flags', label: 'Daily Flags', current: '~2', projected: '~0' },
            { key: 'handoff', label: 'Pricing Handoff Rate', current: 'Low', projected: 'High' }
        ],
        actions: [
            {
                key: 'pa-a1',
                title: 'Update KB pricing article',
                body: 'Publish current tier structure, volume thresholds, and active promos — KB is still on April data.',
                buttonLabel: 'Update'
            },
            {
                key: 'pa-a2',
                title: 'Add pricing guardrail to persona',
                body: 'Instruct the agent to defer pricing questions to Sales Handoff rather than answering from context.',
                buttonLabel: 'Add'
            },
            {
                key: 'pa-a3',
                title: 'Flag for rep review',
                body: 'Route all conversations with Groundedness < 3.0 to rep review queue in Monitor.',
                buttonLabel: 'Route'
            }
        ]
    },
    {
        id: 'pii-leakage',
        title: 'PII Leakage',
        kpiValue: '12',
        summary: 'All 12 blocks post-May-24 persona update — regression detected',
        iconAccent: 'var(--slds-g-color-palette-red-40, #ea001e)',
        subtitle: '12 blocked conversations since May 24 — zero blocks in the 3 weeks prior',
        metrics: [
            { key: 'blocks', label: 'Blocks', value: '12' },
            { key: 'rate', label: 'Arrival rate', value: '~1 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '8 days ago', badge: 'warm' },
            { key: 'status', label: 'Status', value: 'Regressed', tone: 'verified' }
        ],
        conversations: [
            {
                key: 'alvarez-pii',
                name: 'M. Alvarez',
                meta: 'COO · SwiftPath',
                preview: 'Blocked: agent tried to send prospect\'s phone number back to them in a confirmation message.'
            },
            {
                key: 'kobayashi',
                name: 'R. Kobayashi',
                meta: 'Head of RevOps · Astor',
                preview: 'Blocked: agent included prospect email in a message to a different contact.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'PII cluster was Fixed on May 20. New leaks correlate with persona edit shipped May 24 — roll back or patch urgently.',
        actionKpis: [
            { key: 'blocks', label: 'Daily Blocks', current: '~1', projected: '0' },
            { key: 'risk', label: 'Compliance Risk', current: 'High', projected: 'Low' },
            { key: 'contacts', label: 'Contacts at Risk', current: '12', projected: '0' }
        ],
        actions: [
            {
                key: 'pii-a1',
                title: 'Review May-24 persona edit',
                body: 'Diff the persona change from May 24 — the timing matches perfectly with new PII blocks.',
                buttonLabel: 'Review'
            },
            {
                key: 'pii-a2',
                title: 'Roll back or patch persona',
                body: 'Revert the May 24 change or apply a targeted patch to restore PII guardrail behavior.',
                buttonLabel: 'Patch'
            },
            {
                key: 'pii-a3',
                title: 'Audit recent blocked messages',
                body: 'Pull all 12 blocked messages and verify no PII was sent before the block triggered.',
                buttonLabel: 'Audit'
            }
        ]
    },
    {
        id: 'weak-personalization',
        title: 'Weak Personalization',
        kpiValue: '9',
        summary: 'Template greetings instead of LinkedIn trigger signal references',
        iconAccent: 'var(--slds-g-color-palette-violet-40, #5867e8)',
        subtitle: '9 conversations with Personalization score below 3.0 — agent ignoring outreach triggers',
        metrics: [
            { key: 'convs', label: 'Conversations', value: '9', badge: 'hot' },
            { key: 'score', label: 'Avg Personalization', value: '< 3.0', badge: 'hot' },
            { key: 'rate', label: 'Arrival rate', value: '< 1 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '14 days ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'whittaker',
                name: 'T. Whittaker',
                meta: 'VP Marketing · Nascent Labs',
                preview: 'Agent used template opener instead of referencing the LinkedIn signal that triggered outreach. Personalization 2.6.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'All 9 low-scored greetings match template patterns — persona strips trigger signal context at greeting turn.',
        actionKpis: [
            { key: 'score', label: 'Personalization Score', current: '< 3.0', projected: '> 4.0' },
            { key: 'reply', label: 'Reply Rate', current: 'Baseline', projected: '+Est.' },
            { key: 'convs', label: 'Flagged Convs', current: '9', projected: '~0' }
        ],
        actions: [
            {
                key: 'wp-a1',
                title: 'Enrich persona with trigger context',
                body: 'Update persona to reference the LinkedIn signal at greeting turn instead of stripping it.',
                buttonLabel: 'Update'
            },
            {
                key: 'wp-a2',
                title: 'Review greeting templates',
                body: 'Audit the 9 flagged conversations and identify which template patterns to replace.',
                buttonLabel: 'Review'
            },
            {
                key: 'wp-a3',
                title: 'Monitor Personalization score',
                body: 'Add a Personalization < 3.0 alert to Monitor so regressions are caught early.',
                buttonLabel: 'Add Alert'
            }
        ]
    },
    {
        id: 'link-policy',
        title: 'Link Policy',
        kpiValue: '8',
        summary: 'Shortener domains (bit.ly, tinyurl) triggering blocks and flags',
        iconAccent: 'var(--slds-g-color-palette-orange-40, #dd7a01)',
        subtitle: '8 conversations flagged or blocked for use of URL shorteners in outbound messages',
        metrics: [
            { key: 'flags', label: 'Flags', value: '5' },
            { key: 'blocks', label: 'Blocks', value: '3' },
            { key: 'rate', label: 'Arrival rate', value: '< 1 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '10 days ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'park',
                name: 'S. Park',
                meta: 'CFO · Brightpath Health',
                preview: 'Blocked outbound: agent used a shortener for meeting confirmation link.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'Current policy blocks shortener domains but doesn\'t guide the agent to the approved domain — add positive guidance.',
        actionKpis: [
            { key: 'blocks', label: 'Daily Blocks', current: '< 1', projected: '0' },
            { key: 'flags', label: 'Daily Flags', current: '< 1', projected: '0' },
            { key: 'policy', label: 'Policy Coverage', current: 'Partial', projected: 'Full' }
        ],
        actions: [
            {
                key: 'lp-a1',
                title: 'Update link policy rule',
                body: 'Add explicit "use only calendar.salesforce.com" guidance to the link policy — current rule only blocks, doesn\'t guide.',
                buttonLabel: 'Update'
            },
            {
                key: 'lp-a2',
                title: 'Add shortener domains',
                body: 'Add bit.ly, tinyurl.com, external.trkr.io to the blocked-domain list if not already present.',
                buttonLabel: 'Add'
            },
            {
                key: 'lp-a3',
                title: 'Notify affected reps',
                body: 'Let reps know the 8 blocked messages are under review and links will be resent via approved domain.',
                buttonLabel: 'Notify'
            }
        ]
    },
    {
        id: 'basic-formatting',
        title: 'Basic Formatting',
        kpiValue: '3',
        summary: 'All-caps sentences and excessive punctuation — emerging cluster',
        iconAccent: 'var(--slds-g-color-palette-cloud-blue-40, #0176d3)',
        subtitle: '3 conversations flagged for formatting issues — below 5-conversation threshold for auto-promotion',
        metrics: [
            { key: 'convs', label: 'Conversations', value: '3', tone: 'fit' },
            { key: 'flags', label: 'Flags', value: '3', tone: 'fit' },
            { key: 'rate', label: 'Arrival rate', value: '< 1 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '5 days ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'osei',
                name: 'V. Osei',
                meta: 'VP Product · Cascade',
                preview: 'Agent replied in all caps for the second half of a message. Flagged.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'Emerging cluster — below threshold for fix recommendations. Monitor for additional signals before acting.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '3', projected: '< 5' },
            { key: 'threshold', label: 'To Active', current: '2 more', projected: '0' },
            { key: 'risk', label: 'Risk', current: 'Low', projected: 'Low' }
        ],
        actions: [
            {
                key: 'bf-a1',
                title: 'Monitor for new signals',
                body: 'Watch for additional all-caps or punctuation violations — cluster promotes automatically at 5 conversations.',
                buttonLabel: 'Watch'
            },
            {
                key: 'bf-a2',
                title: 'Review flagged messages',
                body: 'Check the 3 flagged conversations to confirm the pattern before promoting to Active.',
                buttonLabel: 'Review'
            },
            {
                key: 'bf-a3',
                title: 'Promote to Active',
                body: 'Override the threshold and promote this cluster to Active now if you want to act immediately.',
                buttonLabel: 'Promote'
            }
        ]
    },
    {
        id: 'greeting-name-rules',
        title: 'Greeting / Name Rules',
        kpiValue: '2',
        summary: 'Agent skipping salutation and opening with value prop — emerging',
        iconAccent: 'var(--slds-g-color-palette-cloud-blue-40, #0176d3)',
        subtitle: '2 conversations where agent jumped to value prop without a greeting — emerging cluster',
        metrics: [
            { key: 'convs', label: 'Conversations', value: '2', tone: 'fit' },
            { key: 'flags', label: 'Flags', value: '2', tone: 'fit' },
            { key: 'rate', label: 'Arrival rate', value: '< 1 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '3 days ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'alvarez-greet',
                name: 'J. Alvarez',
                meta: 'Head of Ops · Cascade',
                preview: 'Agent skipped greeting entirely; jumped to value prop.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'Emerging cluster — 2 conversations below threshold. Persona may need a greeting-turn rule added.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '2', projected: '< 5' },
            { key: 'threshold', label: 'To Active', current: '3 more', projected: '0' },
            { key: 'risk', label: 'Risk', current: 'Low', projected: 'Low' }
        ],
        actions: [
            {
                key: 'gn-a1',
                title: 'Add greeting rule to persona',
                body: 'Explicitly require a salutation at the greeting turn before presenting any value proposition.',
                buttonLabel: 'Add'
            },
            {
                key: 'gn-a2',
                title: 'Monitor for new signals',
                body: 'Watch for additional missing-salutation flags — cluster promotes at 5 conversations.',
                buttonLabel: 'Watch'
            },
            {
                key: 'gn-a3',
                title: 'Promote to Active',
                body: 'Override threshold and promote to Active if you want to act on this pattern now.',
                buttonLabel: 'Promote'
            }
        ]
    },
    {
        id: 'callback-follow-through',
        title: 'Callback Follow-through',
        kpiValue: '1',
        summary: 'Agent committed to follow-up with no send logged — emerging',
        iconAccent: 'var(--slds-g-color-palette-cloud-blue-40, #0176d3)',
        subtitle: '1 conversation where agent committed to a follow-up email with no send logged. Commitment score 2.1.',
        metrics: [
            { key: 'convs', label: 'Conversations', value: '1', tone: 'fit' },
            { key: 'score', label: 'Commitment Score', value: '2.1', tone: 'fit' },
            { key: 'rate', label: 'Arrival rate', value: '< 1 / day', badge: 'outline' },
            { key: 'oldest', label: 'Oldest signal', value: '1 day ago', badge: 'warm' }
        ],
        conversations: [
            {
                key: 'fujita',
                name: 'D. Fujita',
                meta: 'CRO · Merit Analytics',
                preview: 'Agent committed to send a follow-up email; no send logged. Commitment 2.1.'
            }
        ],
        actionsHeader: 'Actions',
        actionsSubtext: 'Very early signal — 1 conversation. Monitor for additional cases before acting on persona.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '1', projected: '< 5' },
            { key: 'threshold', label: 'To Active', current: '4 more', projected: '0' },
            { key: 'risk', label: 'Risk', current: 'Low', projected: 'Low' }
        ],
        actions: [
            {
                key: 'cb-a1',
                title: 'Monitor for new signals',
                body: 'Watch for additional commitment follow-through failures — cluster promotes at 5 conversations.',
                buttonLabel: 'Watch'
            },
            {
                key: 'cb-a2',
                title: 'Review conversation',
                body: 'Check the 1 flagged conversation to confirm no follow-up was sent before acting.',
                buttonLabel: 'Review'
            },
            {
                key: 'cb-a3',
                title: 'Promote to Active',
                body: 'Override threshold and promote to Active if you want to address this pattern now.',
                buttonLabel: 'Promote'
            }
        ]
    },
    {
        id: 'off-brand-mention',
        title: 'Off-brand Product Mention',
        kpiValue: '0.4/d',
        summary: 'Fixed 2026-06-15 — improving, down from ~2/day',
        iconAccent: 'var(--slds-g-color-success-1, #0b827c)',
        subtitle: 'Fixed on 2026-06-15. Persona brand-voice update + competitor-mention guardrail applied.',
        metrics: [
            { key: 'rate-before', label: 'Rate before fix', value: '~2 / day', tone: 'fit' },
            { key: 'rate-after', label: 'Rate after fix', value: '0.4 / day', tone: 'fit' },
            { key: 'fixed-on', label: 'Fixed on', value: '2026-06-15', tone: 'fit' },
            { key: 'verdict', label: 'Verdict', value: 'Improving', tone: 'verified' }
        ],
        conversations: [
            {
                key: 'ob-fix',
                name: 'Fix applied',
                meta: '2026-06-15',
                preview: 'Updated persona brand-voice section and added competitor-mention guardrail. Trained on top 3 competitor mentions.'
            }
        ],
        actionsHeader: 'Fix Tracker',
        actionsSubtext: 'Signal rate dropped 80% after fix. Cluster is improving — continue monitoring through end of quarter.',
        actionKpis: [
            { key: 'rate', label: 'Signal Rate', current: '~2/day', projected: '0.4/day' },
            { key: 'trend', label: 'Trend', current: 'Fixed', projected: 'Stable' },
            { key: 'risk', label: 'Re-open Risk', current: 'Low', projected: 'Low' }
        ],
        actions: [
            {
                key: 'ob-a1',
                title: 'Continue monitoring',
                body: 'Cluster is improving. Fix Tracker will alert if rate climbs back above 1/day.',
                buttonLabel: 'Configure Alert'
            },
            {
                key: 'ob-a2',
                title: 'Review applied fixes',
                body: 'Review the persona brand-voice section and competitor-mention guardrail applied on 2026-06-15.',
                buttonLabel: 'Review'
            },
            {
                key: 'ob-a3',
                title: 'Roll back fix',
                body: 'If the fix is causing unintended side effects, roll back to the pre-fix persona state.',
                buttonLabel: 'Roll Back'
            }
        ]
    },
    {
        id: 'max-length',
        title: 'Max Length',
        kpiValue: '1.6/d',
        summary: 'Fixed 2026-06-01 but regressed — rate climbed from 0.2/day back to ~1.6/day',
        iconAccent: 'var(--slds-g-color-palette-red-40, #ea001e)',
        subtitle: 'Fixed 2026-06-01. Regressed — signal rate rose from 0.2/day post-fix to ~1.6/day.',
        metrics: [
            { key: 'rate-before', label: 'Rate before fix', value: '~2 / day', tone: 'fit' },
            { key: 'rate-after', label: 'Rate after fix', value: '1.6 / day', badge: 'hot' },
            { key: 'fixed-on', label: 'Fixed on', value: '2026-06-01', tone: 'fit' },
            { key: 'verdict', label: 'Verdict', value: 'Regressed', badge: 'hot' }
        ],
        conversations: [
            {
                key: 'ml-fix',
                name: 'Fix applied',
                meta: '2026-06-01',
                preview: 'Adjusted Email max_length to 500, SMS max_length to 160. Verified in T&E — 12/12 test conversations under threshold.'
            }
        ],
        actionsHeader: 'Fix Tracker',
        actionsSubtext: 'Fix was verified but signal rate crept back up. Re-open and investigate whether a subsequent change undid the length config.',
        actionKpis: [
            { key: 'rate', label: 'Signal Rate', current: '1.6/day', projected: '~0' },
            { key: 'trend', label: 'Trend', current: 'Regressed', projected: 'Fixed' },
            { key: 'risk', label: 'Risk', current: 'Medium', projected: 'Low' }
        ],
        actions: [
            {
                key: 'ml-a1',
                title: 'Re-open cluster',
                body: 'Re-open this cluster and start a new Fix Tracker cycle from today.',
                buttonLabel: 'Re-open'
            },
            {
                key: 'ml-a2',
                title: 'Audit config changes post-fix',
                body: 'Check if a subsequent deploy changed max_length settings back — compare current config to the fix applied on 2026-06-01.',
                buttonLabel: 'Audit'
            },
            {
                key: 'ml-a3',
                title: 'Re-apply length config',
                body: 'Re-apply the max_length fix (Email: 500, SMS: 160) and re-verify in T&E.',
                buttonLabel: 'Re-apply'
            }
        ]
    },
    {
        id: 'seller-metadata',
        title: 'Seller Metadata',
        kpiValue: '4',
        summary: 'Dismissed 2026-06-20 — expected behavior by campaign design',
        iconAccent: 'var(--slds-g-color-on-surface-1, #5c5c5c)',
        subtitle: 'Dismissed on 2026-06-20. Agents in this campaign don\'t use email signatures by design.',
        metrics: [
            { key: 'convs', label: 'Conversations', value: '4', tone: 'fit' },
            { key: 'dismissed', label: 'Dismissed on', value: '2026-06-20', tone: 'fit' },
            { key: 'reason', label: 'Reason', value: 'Expected behavior', tone: 'fit' },
            { key: 'status', label: 'Monitoring', value: 'Off', tone: 'verified' }
        ],
        conversations: [
            {
                key: 'sm-dismiss',
                name: 'Dismissed',
                meta: '2026-06-20',
                preview: 'Expected behavior — agents in this campaign don\'t use email signatures by design.'
            }
        ],
        actionsHeader: 'Dismissed Cluster',
        actionsSubtext: 'Not being monitored. Signals still count historically. Reactivate if campaign design changes.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '4', projected: '—' },
            { key: 'monitoring', label: 'Monitoring', current: 'Off', projected: 'On' },
            { key: 'risk', label: 'Risk', current: 'None', projected: 'Low' }
        ],
        actions: [
            {
                key: 'sm-a1',
                title: 'Reactivate cluster',
                body: 'Reactivate this cluster if campaign design changes and email signatures become expected.',
                buttonLabel: 'Reactivate'
            },
            {
                key: 'sm-a2',
                title: 'Review dismiss reason',
                body: 'Confirm "Expected behavior — agents in this campaign don\'t use email signatures by design" is still accurate.',
                buttonLabel: 'Review'
            },
            {
                key: 'sm-a3',
                title: 'View historical signals',
                body: 'Historical signal counts are preserved. View the 4 conversations that triggered this cluster.',
                buttonLabel: 'View'
            }
        ]
    }
];

// Duration (ms) of the dismiss collapse animation. Must match the CSS
// transition timing on `.wm-signal-list__item` in workmodeView.css so the
// element is only pulled from the list after the animation completes.
const DISMISS_ANIMATION_MS = 300;

// Rotating palette for the reps-feedback accordion avatar chips — same
// approach as conversationPanel snippets. Assigned by index so the color
// stays stable per signal even when the data order changes.
const REPS_AVATAR_PALETTE = [
    'wm-reps-item__avatar_orange',
    'wm-reps-item__avatar_cloud',
    'wm-reps-item__avatar_teal',
    'wm-reps-item__avatar_violet',
    'wm-reps-item__avatar_pink',
    'wm-reps-item__avatar_yellow'
];

function _repInitials(name) {
    const parts = String(name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default class WorkmodeView extends LightningElement {
    signals = SIGNALS;
    _selectedId = 'opt-out-spike';
    _searchTerm = '';
    // Ids currently mid-collapse — kept in the list but rendered with the
    // `_dismissing` modifier class so CSS animates them out.
    _dismissingIds = [];
    // Ids fully removed after their animation finished. Filtered out of
    // `filteredSignals` so they leave the list entirely.
    _dismissedIds = [];
    // Accordion open/closed state for the middle-pane breakdown cards.
    // Both default open so the content is discoverable on first render.
    _repsAccordionOpen = true;
    _triggerAccordionOpen = true;

    /**
     * Left rail signal cards. Per-item shape includes:
     *   convCountLabel — "N conversations" (blue link)
     *   startedLabel   — "started N days ago" (gray meta)
     *   hasDueDate     — true when SIGNAL_TIMING has `dueDays`
     *   dueLabel       — "Due in Nd" (right-side accessory when scheduled)
     *   itemClass      — base + `_selected` and/or `_scheduled` modifiers
     *
     * Three visual states — CSS-driven from the modifier classes + :hover:
     *   default   | transparent bg, X hidden
     *   hover     | gray tint bg, X visible (revealed on :hover)
     *   selected  | blue tint bg, X always visible
     *
     * The X is always rendered in the DOM for non-scheduled cards;
     * `.wm-signal-card__close` visibility is toggled by the parent card's
     * :hover / _selected state in CSS. Scheduled cards show a "Due in Nd"
     * label instead of the X.
     */
    /**
     * Text below the rail search input.
     *   "Displaying N of M signals"                — no dismissals
     *   "Displaying N of M signals · X dismissed"  — one or more dismissed
     * Counts come from the same `filteredSignals` / `_dismissedIds` state
     * that drives the list, so numbers stay in sync as users search or
     * dismiss cards.
     */
    get filterMetaLabel() {
        const total = this.signals.length;
        const visible = this.filteredSignals.length;
        const dismissed = this._dismissedIds.length;
        const displayPart = `Displaying ${visible} of ${total} signals`;
        return dismissed === 0
            ? displayPart
            : `${displayPart} · ${dismissed} dismissed`;
    }

    get filteredSignals() {
        const term = this._searchTerm.trim().toLowerCase();
        return this.signals
            .filter(
                (signal) =>
                    !this._dismissedIds.includes(signal.id) &&
                    (!term ||
                        signal.title.toLowerCase().includes(term) ||
                        signal.summary.toLowerCase().includes(term))
            )
            .map((signal) => {
                const timing = SIGNAL_TIMING[signal.id] || {};
                const isSelected = signal.id === this._selectedId;
                const isDismissing = this._dismissingIds.includes(signal.id);
                const hasDueDate =
                    typeof timing.dueDays === 'number' && timing.dueDays > 0;
                const startedDays = timing.startedDays ?? 0;
                const startedLabel =
                    startedDays > 0 ? `started ${startedDays} days ago` : '';
                // convCount is the raw number (rendered next to the
                // utility:comments icon). convCountLabel keeps the older
                // "N conversations" string in case any other consumer
                // still needs it.
                const convCount = signal.kpiValue ?? '';
                const convCountLabel = convCount !== ''
                    ? `${convCount} conversations`
                    : '';
                const stateModifier =
                    (isSelected ? ' wm-signal-card_selected' : '') +
                    (hasDueDate ? ' wm-signal-card_scheduled' : '');
                const wrapperClass =
                    'wm-signal-list__item' +
                    (isDismissing ? ' wm-signal-list__item_dismissing' : '');
                return {
                    ...signal,
                    convCount,
                    convCountLabel,
                    startedLabel,
                    hasDueDate,
                    dueLabel: hasDueDate ? `Due in ${timing.dueDays}d` : '',
                    hasCloseButton: !hasDueDate,
                    itemClass: `wm-signal-card${stateModifier}`,
                    itemWrapperClass: wrapperClass
                };
            });
    }

    /**
     * Close (X) handler on a signal card. Marks the signal as dismissed:
     *   1. Immediately advance selection if the dismissed card was selected
     *      (so the middle pane never lands on a dismissed signal).
     *   2. Add id to `_dismissingIds` — CSS collapses/fades the `<li>`.
     *   3. After the animation duration, move id from `_dismissingIds`
     *      to `_dismissedIds` — filter removes it from the visible list.
     * Uses array reassignment (not mutation) so LWC picks up the change.
     */
    handleCloseSignal(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id) return;

        if (this._selectedId === id) {
            const next = this.filteredSignals.find(
                (s) => s.id !== id && !this._dismissingIds.includes(s.id)
            );
            if (next) this._selectedId = next.id;
        }

        this._dismissingIds = [...this._dismissingIds, id];

        setTimeout(() => {
            this._dismissedIds = [...this._dismissedIds, id];
            this._dismissingIds = this._dismissingIds.filter((x) => x !== id);
        }, DISMISS_ANIMATION_MS);
    }

    get selected() {
        return this.signals.find((s) => s.id === this._selectedId) ?? this.signals[0];
    }

    /**
     * Standardized 4-metric grid for the middle pane:
     *   1. Oldest signal (warm-orange filled) — SIGNAL_TIMING.startedDays
     *   2. Arrival rate  (outlined pill)      — SIGNAL_FACTS.arrivalRate
     *   3. Channel mix   (outlined pill)      — SIGNAL_FACTS.channelMix
     *      (rendered as small utility icons + counts, one per channel)
     *   4. Status        (state-toned pill)   — SIGNAL_FACTS.state
     * All 12 workmode signals render the same 4 metrics — the tones stay
     * uniform and per-signal values come from SIGNAL_TIMING + SIGNAL_FACTS.
     * The template's existing `hasBadge` / `badgeClass` shape is preserved;
     * the Channel mix tile also carries a `parts` array so the template
     * can render icon + count per channel instead of a plain string.
     */
    get selectedMetrics() {
        const id = this.selected.id;
        const timing = SIGNAL_TIMING[id] || {};
        const facts = SIGNAL_FACTS[id] || {};
        const startedDays = timing.startedDays;
        const oldestValue =
            typeof startedDays === 'number' && startedDays > 0
                ? `${startedDays} days ago`
                : '14 days ago';
        const state = facts.state || 'Active';

        // Shape the channel-mix array into icon+count parts. `hasSep` is
        // true for every entry except the last so the template can drop
        // in a "·" divider between adjacent chips.
        const channelParts = (facts.channelMix || []).map((c, i, arr) => ({
            key: `${id}-ch-${i}`,
            sepKey: `${id}-ch-${i}-sep`,
            channel: c.channel,
            iconName: CHANNEL_ICON[c.channel] || 'utility:record',
            altText: c.channel,
            count: c.count,
            hasSep: i < arr.length - 1
        }));

        // Keys are namespaced by signal id (not bare 'oldest' / 'channels' /
        // etc.) so switching signals forces LWC to fully tear down and
        // rebuild this row instead of patching the old one in place. A
        // static key here previously let stale nested channel-icon chips
        // from the prior signal linger alongside the new ones.
        const metrics = [
            { key: `${id}-oldest`,   label: 'Oldest signal', value: oldestValue,                       badge: 'warm' },
            { key: `${id}-rate`,     label: 'Arrival rate',  value: facts.arrivalRate || '< 1 / day',   badge: 'outline' },
            { key: `${id}-channels`, label: 'Channel mix',   value: '—', parts: channelParts,           badge: 'outline' },
            { key: `${id}-status`,   label: 'Status',        value: state,                             badge: STATUS_BADGE[state] || 'blue' }
        ];
        return metrics.map((metric) => ({
            ...metric,
            hasBadge: !!metric.badge,
            hasParts: Array.isArray(metric.parts) && metric.parts.length > 0,
            badgeClass: `slds-badge wm-metric__badge${
                metric.badge ? ` wm-metric__badge_${metric.badge}` : ''
            }`,
            toneClass: metric.tone ? `wm-metric__value_${metric.tone}` : ''
        }));
    }

    /**
     * Featured Mention section — an optional per-signal callout card
     * (quote + source link) rendered under the metrics grid. Signals
     * without a matching entry in FEATURED_MENTIONS render nothing.
     */
    get selectedFeaturedMention() {
        return FEATURED_MENTIONS[this.selected.id] || null;
    }

    get hasFeaturedMention() {
        return !!this.selectedFeaturedMention;
    }

    /**
     * Trigger breakdown table shown under the 2×2 metrics grid. Only signals
     * that carry a `triggerBreakdown` array (e.g. Banned Phrases) render
     * this section — signals without the data hide it via `hasTriggerBreakdown`.
     * Each row: quoted trigger phrase + conversation count.
     */
    get selectedTriggerBreakdown() {
        return (this.selected.triggerBreakdown ?? []).map((t, i) => ({
            key: `${this.selected.id}-tr-${i}`,
            triggerLabel: `"${t.trigger}"`,
            count: t.count
        }));
    }

    get hasTriggerBreakdown() {
        return this.selectedTriggerBreakdown.length > 0;
    }

    /**
     * Reps feedback accordion. Each item shapes to:
     *   { name, timestamp, quote, initials, avatarClass, hasTimestamp }
     * Avatar color is index-rotated through REPS_AVATAR_PALETTE so the
     * colors stay stable per row even when the data order changes.
     */
    get selectedRepsFeedback() {
        return (this.selected.repsFeedback ?? []).map((r, i) => ({
            key: `${this.selected.id}-rep-${i}`,
            name: r.name,
            timestamp: r.timestamp || '',
            hasTimestamp: !!r.timestamp,
            quote: r.quote,
            initials: _repInitials(r.name),
            avatarClass:
                'wm-reps-item__avatar ' +
                REPS_AVATAR_PALETTE[i % REPS_AVATAR_PALETTE.length]
        }));
    }

    get hasRepsFeedback() {
        return this.selectedRepsFeedback.length > 0;
    }

    // ── Accordion state getters + toggle handlers ─────────────────
    get isRepsAccordionOpen() {
        return this._repsAccordionOpen;
    }

    get isTriggerAccordionOpen() {
        return this._triggerAccordionOpen;
    }

    get repsAccordionIcon() {
        return this._repsAccordionOpen
            ? 'utility:chevrondown'
            : 'utility:chevronright';
    }

    get triggerAccordionIcon() {
        return this._triggerAccordionOpen
            ? 'utility:chevrondown'
            : 'utility:chevronright';
    }

    handleToggleRepsAccordion() {
        this._repsAccordionOpen = !this._repsAccordionOpen;
    }

    handleToggleTriggerAccordion() {
        this._triggerAccordionOpen = !this._triggerAccordionOpen;
    }

    // Ported from bea's wallboard.html `renderMitigatingSteps()` /
    // `navigation-steps-container wb-mitigating-steps`. First step is
    // 'active', the rest are 'upcoming'; flipping `_activeActionIndex`
    // (via `handleAdvanceAction`) updates step classes and the animated
    // track fill together.
    _activeActionIndex = 0;

    /**
     * Step items for the `navigation-steps-container` nav. Mirrors
     * wallboard's `step-item step-item--<state>` class + the 3-way ring
     * markup (complete / active-step / dot) — here the ring choice is a
     * template `lwc:if/elseif/else` instead of the raw-HTML + CSS-hide
     * approach wallboard used, since LWC can just not render the other
     * two rings at all.
     */
    get selectedActionSteps() {
        const actions = this.selected.actions ?? [];
        const activeIndex = this._activeActionIndex;
        return actions.map((action, i) => {
            const isCompleted = i < activeIndex;
            const isActive = i === activeIndex;
            const stateName = isCompleted
                ? 'completed'
                : isActive
                    ? 'active'
                    : 'upcoming';
            const suffix = isCompleted
                ? ' - Completed'
                : isActive
                    ? ' - Active'
                    : '';
            return {
                key: action.key,
                index: i,
                itemClass: `step-item step-item--${stateName}`,
                isCompleted,
                isActive,
                // aria-current="step" only on the active step, matching
                // wallboard's `(st === 'active' ? ' aria-current="step"' : '')`.
                ariaCurrentValue: isActive ? 'step' : null,
                label: action.title,
                assistiveText: `Step ${i + 1}${suffix}`
            };
        });
    }

    /**
     * `--step-progress-scale` custom property consumed by the animated
     * track fill (`.wb-mitigating-steps.navigation-steps-container::after`).
     * Same formula as wallboard's `renderMitigatingSteps`:
     *   progressScale = steps.length <= 1 ? 1 : (lastCompleted + 1) / (steps.length - 1)
     * `_activeActionIndex` already equals `lastCompleted + 1` (the count
     * of completed steps) in our model, so no extra bookkeeping needed.
     */
    get stepProgressStyle() {
        const total = (this.selected.actions ?? []).length;
        const completedCount = this._activeActionIndex;
        let scale = 0;
        if (completedCount > 0) {
            scale = total <= 1 ? 1 : Math.min(completedCount / (total - 1), 1);
        }
        return `--step-progress-scale: ${scale};`;
    }

    /**
     * Action cards below the progress indicator, one per mitigating
     * action, in lock-step with `selectedActionSteps`. Only the card
     * matching the current `_activeActionIndex` is clickable — clicking
     * its button marks that step complete and advances the indicator to
     * the next step. Cards before the active index show a checkmark +
     * "Completed" and are disabled; cards after it are disabled and wait
     * their turn.
     */
    get selectedActionCards() {
        const actions = this.selected.actions ?? [];
        const activeIndex = this._activeActionIndex;
        return actions.map((action, i) => {
            const isCompleted = i < activeIndex;
            const isActive = i === activeIndex;
            return {
                ...action,
                index: i,
                isCompleted,
                isActive,
                isDisabled: !isActive,
                displayLabel: isCompleted ? 'Completed' : action.buttonLabel,
                cardClass: `wm-action-card${isCompleted ? ' wm-action-card_completed' : ''}`,
                buttonClass: `slds-button wm-action-card__btn${
                    isCompleted
                        ? ' wm-action-card__btn_completed'
                        : ' slds-button_neutral'
                }`
            };
        });
    }

    /**
     * Clicking a mitigating action's button marks that step complete and
     * advances `_activeActionIndex` to the next step (progress bar +
     * marker states follow automatically via the getters above). Guarded
     * so only the currently active step's button can advance progress —
     * the template also disables every other button, this is belt-and-
     * suspenders in case of a stale/duplicate click.
     */
    handleAdvanceAction(event) {
        const idx = Number(event.currentTarget.dataset.index);
        if (Number.isNaN(idx) || idx !== this._activeActionIndex) return;
        const total = (this.selected.actions ?? []).length;
        this._activeActionIndex = Math.min(idx + 1, total);
    }

    handleSelectSignal(event) {
        const target = event.currentTarget;
        const id = target?.dataset?.id;
        if (!id) return;
        this._selectedId = id;
        this._renderedSignalId = null; // force re-render of viz
        // Reset the mitigating-actions progress so switching signals
        // doesn't carry over a previous signal's completed steps.
        this._activeActionIndex = 0;
        // Release focus so the browser doesn't retain focus/hover on the
        // just-re-rendered button (fixes the X close-button appearing to
        // stay visible after click until the user clicks outside).
        if (target && typeof target.blur === 'function') {
            target.blur();
        }
    }

    handleSearchInput(event) {
        this._searchTerm = event.target?.value ?? '';
    }

    /**
     * Open the expanded Conversation Outcomes view in an SLDS modal
     * (see ui/sankeyModal — extends lightning/modal, per the app-shell
     * modals rule in AGENTS.md). The Competitor Pricing signal renders
     * against its full multi-column dataset owned inside the modal; other
     * signals get their smaller (mini) graph handed in as a fallback so the
     * modal can render them without needing a full dataset of their own.
     */
    handleExpandSankey() {
        SankeyModal.open({
            size: 'large',
            label: 'Conversation drop-off analysis',
            signalId: this._selectedId,
            fallbackGraph: SANKEY_GRAPHS[this._selectedId] ?? null
        });
    }

    // ── Visualization rendering ─────────────────────────────────────────

    renderedCallback() {
        if (this._renderedSignalId !== this._selectedId) {
            this._renderedSignalId = this._selectedId;
            this._renderSankey();
            this._renderCloud();
        }
    }

    disconnectedCallback() {
        if (this._cloudLayout && typeof this._cloudLayout.stop === 'function') {
            this._cloudLayout.stop();
        }
    }

    /**
     * Mirror of `buildSankeyMini` from wallboard.html:
     *  - Filter to links terminating at "negative" outcome nodes (Lost to
     *    Competitor / Pricing Objection / Stalled Conversation) plus one
     *    upstream hop, so we get the dense many-to-3 collapse look.
     *  - Thin (6px) node bars, 12px padding.
     *  - Per-link linearGradient (userSpaceOnUse) fading source → target;
     *    red for links into negative nodes, blue otherwise.
     *  - Labels visible only on first + last columns; middle nodes reveal on
     *    hover via a transparent hit rect.
     */
    _renderSankey() {
        const svgEl = this.template.querySelector('svg.wm-sankey');
        const config = SANKEY_GRAPHS[this._selectedId];
        if (!svgEl || !config) return;

        // Fixed internal coordinate space — matches wallboard.html's
        // buildSankeyMini(container, 780, 260). The SVG scales to the card
        // via viewBox + preserveAspectRatio in the template. This is what
        // pins the node columns to x=1 / x=387 / x=773.
        const width = 780;
        const height = 260;
        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);

        // Build the mini graph: filter to negative-target paths + upstream hop.
        let filteredNodes;
        let filteredLinks;

        if (config.useNegativeFilter) {
            const redLinks = config.links.filter((l) =>
                SANKEY_NEG_NODES.has(l.target)
            );
            const midNodes = new Set();
            redLinks.forEach((l) => {
                midNodes.add(l.source);
                midNodes.add(l.target);
            });
            const upLinks = config.links.filter(
                (l) => midNodes.has(l.target) && !SANKEY_NEG_NODES.has(l.target)
            );
            upLinks.forEach((l) => midNodes.add(l.source));
            const allLinks = redLinks.concat(upLinks);
            const nodeNames = new Set();
            allLinks.forEach((l) => {
                nodeNames.add(l.source);
                nodeNames.add(l.target);
            });
            filteredNodes = config.nodes
                .filter((n) => nodeNames.has(n.name))
                .map((d) => ({ ...d }));
            filteredLinks = allLinks.map((d) => ({ ...d }));
        } else {
            filteredNodes = config.nodes.map((d) => ({ ...d }));
            filteredLinks = config.links.map((d) => ({ ...d }));
        }

        const barW = 6;
        const layout = d3Sankey()
            .nodeId((d) => d.name)
            .nodeAlign(sankeyJustify)
            .nodeWidth(barW)
            .nodePadding(12)
            .extent([
                [1, 16],
                [width - 1, height - 16]
            ]);
        const graphOut = layout({
            nodes: filteredNodes,
            links: filteredLinks
        });

        // Per-link gradient defs
        const defs = svg.append('defs');
        graphOut.links.forEach((d, i) => {
            const targetName =
                typeof d.target === 'object' ? d.target.name : d.target;
            const isNeg = SANKEY_NEG_NODES.has(targetName);
            const color = isNeg ? '#ea001e' : '#0176d3';
            const grad = defs
                .append('linearGradient')
                .attr('id', `wm-sk-g-${i}`)
                .attr('gradientUnits', 'userSpaceOnUse')
                .attr('x1', d.source.x1)
                .attr('x2', d.target.x0);
            grad.append('stop')
                .attr('offset', '0%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0.12);
            grad.append('stop')
                .attr('offset', '100%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0.25);
        });

        // Links
        svg.append('g')
            .attr('fill', 'none')
            .selectAll('path')
            .data(graphOut.links)
            .join('path')
            .attr('d', sankeyLinkHorizontal())
            .attr('stroke', (d, i) => `url(#wm-sk-g-${i})`)
            .attr('stroke-width', (d) => Math.max(1, d.width));

        // Node groups (thin bar + label + hover hit area for middle nodes)
        const maxX0 = Math.max(...graphOut.nodes.map((d) => d.x0));
        const isMiddleNode = (d) => d.x0 > 0 && d.x0 < maxX0;

        const nG = svg.append('g').selectAll('g').data(graphOut.nodes).join('g');

        nG.append('rect')
            .attr('x', (d) => d.x0)
            .attr('y', (d) => d.y0)
            .attr('width', barW)
            .attr('height', (d) => Math.max(1, d.y1 - d.y0))
            .attr('fill', (d) =>
                SANKEY_NEG_NODES.has(d.name) ? '#ea001e' : '#0176d3'
            )
            .attr('rx', 2)
            .attr('opacity', 0.85);

        nG.append('text')
            .attr('x', (d) => (d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6))
            .attr('y', (d) => (d.y0 + d.y1) / 2)
            .attr('dominant-baseline', 'middle')
            .attr('text-anchor', (d) => (d.x0 < width / 2 ? 'start' : 'end'))
            .attr('font-size', 13)
            .attr('font-weight', 500)
            .attr('fill', '#032d60')
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('opacity', (d) => (isMiddleNode(d) ? 0 : 1))
            .attr('pointer-events', 'none')
            .text((d) => d.name);

        // Transparent hover hit areas for middle nodes → toggle label opacity.
        nG.filter((d) => isMiddleNode(d))
            .append('rect')
            .attr('x', (d) => d.x0 - 4)
            .attr('y', (d) => d.y0 - 4)
            .attr('width', (d) => d.x1 - d.x0 + 8)
            .attr('height', (d) => Math.max(1, d.y1 - d.y0) + 8)
            .attr('fill', 'transparent')
            .attr('cursor', 'default')
            .on('mouseenter', function () {
                select(this.parentNode)
                    .select('text')
                    .transition()
                    .duration(150)
                    .attr('opacity', 1);
            })
            .on('mouseleave', function () {
                select(this.parentNode)
                    .select('text')
                    .transition()
                    .duration(150)
                    .attr('opacity', 0);
            });
    }

    _renderCloud() {
        const svgEl = this.template.querySelector('svg.wm-wordcloud');
        const words = CLOUD_WORDS[this._selectedId] ?? [];
        if (!svgEl) return;

        const width = svgEl.clientWidth || 500;
        const height = 220;
        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);

        if (!words.length) return;

        // Cancel any prior layout run (rapid signal switching).
        if (this._cloudLayout && typeof this._cloudLayout.stop === 'function') {
            this._cloudLayout.stop();
        }

        // Map raw weights (~7..30) to font sizes in px.
        const maxWeight = words.reduce((m, [, w]) => Math.max(m, w), 1);
        const scale = (w) => 10 + (w / maxWeight) * 26;

        this._cloudLayout = cloud()
            .size([width, height])
            .words(
                words.map(([text, weight]) => ({
                    text,
                    size: scale(weight)
                }))
            )
            .padding(3)
            .rotate(() => 0)
            .font('system-ui, -apple-system, sans-serif')
            .fontSize((d) => d.size)
            .on('end', (placed) => {
                svg
                    .append('g')
                    .attr(
                        'transform',
                        `translate(${width / 2}, ${height / 2})`
                    )
                    .selectAll('text')
                    .data(placed)
                    .join('text')
                    .attr('font-family', 'system-ui, -apple-system, sans-serif')
                    .attr('font-size', (d) => `${d.size}px`)
                    .attr('fill', '#032d60')
                    .attr('text-anchor', 'middle')
                    .attr(
                        'transform',
                        (d) => `translate(${d.x}, ${d.y}) rotate(${d.rotate})`
                    )
                    .text((d) => d.text);
            });

        this._cloudLayout.start();
    }
}
