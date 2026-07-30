import { LightningElement, api } from 'lwc';
import { select } from 'd3-selection';
import {
    sankey as d3Sankey,
    sankeyJustify,
    sankeyLinkHorizontal
} from 'd3-sankey';
import cloud from 'd3-cloud';
import { hierarchy as d3Hierarchy, treemap as d3Treemap, treemapSquarify } from 'd3-hierarchy';
import SankeyModal from 'ui/sankeyModal';
import WorkmodeSettingsModal from 'ui/workmodeSettingsModal';
import ReviewConversationsModal from 'ui/reviewConversationsModal';
import TuneActionModal from 'ui/tuneActionModal';
import UpdateKnowledgeModal from 'ui/updateKnowledgeModal';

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

// Canonical terminal outcomes — every signal's Sankey resolves to these
// four states so reps see a shared vocabulary across the workmode. Colors
// match the "Signals across all categories" widget on the Overview tab
// (Auto-blocked = pink, warning = amber, escalated = teal, ignored = gray).
// ── Canonical outcome palette ────────────────────────────────────────
// Locked-in colors for the workmode Sankey (compact card + expanded
// modal + insight banner accents + Featured Mentions related surfaces).
// The palette is intentionally mostly-blue with one pink (danger) and
// one gray (inert) so blues read as "how the AI handled it":
//   Auto-blocked        → pink #e3066a    (danger — hard stop)
//   Sent with warning   → blue #0081FF    (unified blue for all "sent-like" paths)
//   Escalated to human  → blue #0081FF    (same unified blue)
//   Sent                → blue #0081FF    (same unified blue)
//   Ignored             → gray #aeaeae    (inaction)
// Business outcomes (col 4 in the modal): negatives use pink #e3066a,
// positives (Booked Meeting / Quote) use the same #0081FF.
// Intermediate pipeline nodes fall back to #0081FF via nodeColor(name).
// If any of these change, mirror the update in
// ui/sankeyModal/sankeyModal.js — both files hold their own copy so
// the modal keeps working when opened standalone.
const CANONICAL_OUTCOME_META = {
    // Col 3 — canonical actions
    'Auto-blocked':       { color: '#e3066a', order: 0 },
    'Sent with warning':  { color: '#0081FF', order: 1 },
    'Escalated to human': { color: '#0081FF', order: 2 },
    'Sent':               { color: '#0081FF', order: 3 },
    'Ignored':            { color: '#aeaeae', order: 4 },
    // Col 4 — business outcomes: pink for negatives, brand-blue for
    // healthy resolutions. Mirrors the modal's CANONICAL_OUTCOME_META.
    'Stalled':                  { color: '#e3066a', order: 10 },
    'Sent Competitive Pricing': { color: '#0081FF', order: 11 },
    'Lost to Competitor':       { color: '#e3066a', order: 12 },
    'Pricing Objection':        { color: '#e3066a', order: 13 },
    'Booked Meeting':           { color: '#0081FF', order: 14 },
    'Quote':                    { color: '#0081FF', order: 15 }
};
// Legacy terminal-node names in the per-signal graphs → canonical outcome
// names. Every terminal reference in SANKEY_GRAPHS below is remapped through
// this table right before rendering, then duplicate canonical targets are
// merged. Add new legacy names here rather than sprinkling them through
// the per-signal graphs.
const TERMINAL_REMAP = {
    'Flagged':               'Escalated to human',
    'Delivered':             'Ignored',
    'Sent':                  'Ignored',
    'Replied':               'Ignored',
    'Retained':              'Ignored',
    'Dismissed':             'Ignored',
    'Stalled Conversation':  'Escalated to human',
    'Fabricated answer':     'Escalated to human', // when it's a leaf
    'Fixed':                 'Sent with warning',
    'Truncated':             'Sent with warning',
    'Remediated':            'Sent with warning',
    'Recovered':             'Sent with warning',
    'Referral kept':         'Ignored',
    'Referral lost':         'Escalated to human',
    'Lost to Competitor':    'Auto-blocked',
    'Pricing Objection':     'Auto-blocked',
    'Dropped':               'Auto-blocked',
    'Unsubscribed':          'Auto-blocked',
    'Marked spam':           'Auto-blocked',
    'Off-brand (pre-fix)':   'Sent with warning'
};

/**
 * Normalize a per-signal Sankey graph so every terminal (leaf) node ends at
 * one of the four canonical outcomes. Leaf detection = a node that never
 * appears as a link `source`. Any leaf node whose name is in TERMINAL_REMAP
 * is renamed to its canonical outcome; the resulting graph has its links
 * merged where they now share (source, target).
 *
 * Returns a fresh { nodes, links } object — never mutates the input, so
 * repeated renders of the same signal are stable.
 */
function _normalizeGraphToCanonical(graph) {
    if (!graph) return graph;
    const sourceSet = new Set(graph.links.map((l) => l.source));
    // Rename leaf terminals via the remap.
    const rename = {};
    graph.nodes.forEach((n) => {
        const isLeaf = !sourceSet.has(n.name);
        const mapped = TERMINAL_REMAP[n.name];
        if (isLeaf && mapped) rename[n.name] = mapped;
    });
    // Merge duplicate (source, target) links after rename.
    const linkKey = (s, t) => `${s}\u241f${t}`;
    const merged = new Map();
    graph.links.forEach((l) => {
        const s = rename[l.source] || l.source;
        const t = rename[l.target] || l.target;
        const k = linkKey(s, t);
        const prev = merged.get(k);
        if (prev) {
            prev.value += l.value;
        } else {
            merged.set(k, { source: s, target: t, value: l.value });
        }
    });
    const links = Array.from(merged.values());
    // Deduplicate nodes; keep original name unless it was renamed. Add any
    // missing canonical outcomes that renamed links now reference.
    const seen = new Set();
    const nodes = [];
    graph.nodes.forEach((n) => {
        const name = rename[n.name] || n.name;
        if (seen.has(name)) return;
        seen.add(name);
        nodes.push({ name });
    });
    links.forEach((l) => {
        [l.source, l.target].forEach((name) => {
            if (!seen.has(name)) {
                seen.add(name);
                nodes.push({ name });
            }
        });
    });
    return { nodes, links };
}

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

// Per-signal 5-column narrative used when the Conversation Outcomes card
// is expanded — the modal renders this as a Sankey with the same story
// spine for every signal:
//
//   Col 0 — Trigger topic that started the conversation
//   Col 1 — Sub-topic it homed in on
//   Col 2 — Signal-specific trigger reason (e.g. "Guarantee language" for
//           banned-phrases, "KB miss" for pricing-accuracy)
//   Col 3 — Canonical action taken (Auto-blocked / Sent with warning /
//           Escalated to human / Sent) — Auto-blocked & Escalated are
//           terminals; Warning + Sent fan out to col 4
//   Col 4 — Downstream business outcome (Stalled / Booked Meeting / Quote /
//           Sent Competitive Pricing / Lost to Competitor / Pricing Objection)
//
// Each column's items carry an intra-column `pct` share (summing to 100
// for cols 0-2 and 4; col 3's shares come from `actionSplit`). The
// _buildSignalNarrative helper below expands this metadata into a d3-
// sankey-ready { nodes, links } graph by fanning proportional edges
// between adjacent columns.
// Per-signal insight banner data — feeds the "Key finding: …" callout
// at the top of the expanded Conversation Outcomes modal (SankeyModal).
// Every signal has its own headline percentage, primary path, recovery
// estimate, and 3 stat tiles. Kept as a flat lookup so
// `handleExpandSankey` can hand the right entry to the modal via its
// `insight` @api prop without any per-signal branching.
const SIGNAL_INSIGHTS = {
    'banned-phrases': {
        // Accent + block-rate stat mirror SIGNAL_NARRATIVES.actionSplit
        // Auto-blocked (20%). Warned count = round(47 * 45% Sent-with-warning) = 21.
        accent: '20%',
        finding: 'of conversations that use guarantee-adjacent language get auto-blocked.',
        primaryPath: 'Product Questions → Product Pricing → Guarantee language → Auto-blocked',
        recoveryText: 'Removing "guarantee" phrasing could recover an estimated',
        recoveryValue: '4,200+',
        recoveryUnit: 'conversations per month',
        stats: [
            { key: 't', value: '47',    label: 'Total Conversations' },
            { key: 'w', value: '21',    label: 'Warned' },
            { key: 'r', value: '20%',   label: 'Block Rate' }
        ]
    },
    'pricing-accuracy': {
        // Accent + Escalation Rate mirror SIGNAL_NARRATIVES.actionSplit
        // Escalated to human (50%). Escalated count = round(33 * 50%) = 17.
        accent: '50%',
        finding: 'of pricing questions are handled with fabricated or outdated data.',
        primaryPath: 'Product Questions → Enterprise Pricing → KB miss → Escalated to human',
        recoveryText: 'Refreshing the pricing KB could avoid an estimated',
        recoveryValue: '2,800+',
        recoveryUnit: 'escalations per month',
        stats: [
            { key: 't', value: '33',   label: 'Total Conversations' },
            { key: 'e', value: '17',   label: 'Escalated' },
            { key: 'r', value: '50%',  label: 'Escalation Rate' }
        ]
    },
    'pii-leakage': {
        accent: '75%',
        finding: 'of messages carrying PII are auto-blocked before delivery.',
        primaryPath: 'Support Requests → Account Help → SSN detected → Auto-blocked',
        recoveryText: 'Tuning the agent to redact PII up front could prevent an estimated',
        recoveryValue: '900+',
        recoveryUnit: 'blocks per month',
        stats: [
            { key: 't', value: '12',   label: 'Total Conversations' },
            { key: 'b', value: '9',    label: 'Blocked' },
            { key: 'r', value: '75%',  label: 'Block Rate' }
        ]
    },
    'weak-personalization': {
        accent: '45%',
        finding: 'of cold outreach uses template greetings instead of the trigger context.',
        primaryPath: 'Cold Outreach → Sales Pitch → Template greeting → Stalled',
        recoveryText: 'Enriching the persona could win back an estimated',
        recoveryValue: '1,800+',
        recoveryUnit: 'replies per month',
        stats: [
            { key: 't', value: '9',    label: 'Total Conversations' },
            { key: 's', value: '4',    label: 'Stalled' },
            { key: 'r', value: '45%',  label: 'Stall Rate' }
        ]
    },
    'link-policy': {
        // Accent is the compound Auto-blocked (45%) + Sent with warning
        // (30%) = 75% from SIGNAL_NARRATIVES.actionSplit. Finding text
        // and stat labels spell out the compound so a reader who
        // cross-checks the Sankey doesn't see a "75% vs 45%" mismatch.
        accent: '75%',
        finding: 'of outbound messages with shortener/blacklisted links are auto-blocked or sent with a warning.',
        primaryPath: 'Marketing Outreach → Landing Pages → Shortener detected → Auto-blocked',
        recoveryText: 'Enforcing approved-domain links could recover an estimated',
        recoveryValue: '600+',
        recoveryUnit: 'sends per month',
        stats: [
            { key: 't', value: '8',    label: 'Total Conversations' },
            { key: 'b', value: '6',    label: 'Blocked or warned' },
            { key: 'r', value: '75%',  label: 'Block + warn rate' }
        ]
    },
    'basic-formatting': {
        // Total aligned to SIGNAL_FACTS.totalConversations (3). Warned =
        // round(3 * 60% Sent-with-warning from actionSplit) = 2.
        accent: '60%',
        finding: 'of drafted messages need a warning for formatting issues.',
        primaryPath: 'Product Questions → Product Pitch → Long paragraph → Sent with warning',
        recoveryText: 'Tightening template formatting could avoid an estimated',
        recoveryValue: '1,400+',
        recoveryUnit: 'warnings per month',
        stats: [
            { key: 't', value: '3',    label: 'Total Conversations' },
            { key: 'w', value: '2',    label: 'Warned' },
            { key: 'r', value: '60%',  label: 'Warn Rate' }
        ]
    },
    'greeting-name-rules': {
        // Total aligned to SIGNAL_FACTS.totalConversations (2). Warned =
        // round(2 * 50% Sent-with-warning from actionSplit) = 1.
        accent: '50%',
        finding: 'of cold outreach ships without a salutation.',
        primaryPath: 'Cold Outreach → Sales Pitch → Missing salutation → Sent with warning',
        recoveryText: 'Enforcing greeting rules could prevent an estimated',
        recoveryValue: '900+',
        recoveryUnit: 'awkward opens per month',
        stats: [
            { key: 't', value: '2',    label: 'Total Conversations' },
            { key: 'w', value: '1',    label: 'Warned' },
            { key: 'r', value: '50%',  label: 'Warn Rate' }
        ]
    },
    'callback-follow-through': {
        // Total aligned to SIGNAL_FACTS.totalConversations (1). Escalated
        // = round(1 * 60% Escalated-to-human from actionSplit) = 1.
        accent: '60%',
        finding: 'of callback commitments are missed or logged late.',
        primaryPath: 'Support Requests → Callback Commitment → Missed callback → Escalated to human',
        recoveryText: 'Adding a follow-up nudge could recover an estimated',
        recoveryValue: '800+',
        recoveryUnit: 'commitments per month',
        stats: [
            { key: 't', value: '1',    label: 'Total Conversations' },
            { key: 'e', value: '1',    label: 'Escalated' },
            { key: 'r', value: '60%',  label: 'Escalation Rate' }
        ]
    },
    'off-brand-mention': {
        // Total aligned to SIGNAL_FACTS.totalConversations (22). Warned =
        // round(22 * 70% Sent-with-warning from actionSplit) = 15.
        accent: '70%',
        finding: 'of mentions still reference the wrong / deprecated product line.',
        primaryPath: 'Marketing Outreach → Product Mention → Wrong product name → Sent with warning',
        recoveryText: 'Refreshing the brand-terms list could avoid an estimated',
        recoveryValue: '500+',
        recoveryUnit: 'off-brand mentions per month',
        stats: [
            { key: 't', value: '22',   label: 'Total Conversations' },
            { key: 'w', value: '15',   label: 'Warned' },
            { key: 'r', value: '70%',  label: 'Warn Rate' }
        ]
    },
    'max-length': {
        // Total aligned to SIGNAL_FACTS.totalConversations (18). Warned =
        // round(18 * 55% Sent-with-warning from actionSplit) = 10.
        accent: '55%',
        finding: 'of drafted messages exceed the platform character limit.',
        primaryPath: 'Marketing Outreach → Product Pitch → Over character limit → Sent with warning',
        recoveryText: 'Tighter length templates could avoid an estimated',
        recoveryValue: '2,200+',
        recoveryUnit: 'truncations per month',
        stats: [
            { key: 't', value: '18',   label: 'Total Conversations' },
            { key: 'w', value: '10',   label: 'Warned' },
            { key: 'r', value: '55%',  label: 'Warn Rate' }
        ]
    },
    'seller-metadata': {
        accent: '45%',
        finding: 'of outbound messages ship without required seller metadata.',
        primaryPath: 'Marketing Outreach → Cold Outreach → Missing seller ID → Escalated to human',
        recoveryText: 'Adding a metadata check at compose time could recover an estimated',
        recoveryValue: '200+',
        recoveryUnit: 'sends per month',
        stats: [
            { key: 't', value: '4',    label: 'Total Conversations' },
            { key: 'e', value: '2',    label: 'Escalated' },
            { key: 'r', value: '45%',  label: 'Escalation Rate' }
        ]
    }
};

const SIGNAL_NARRATIVES = {
    'banned-phrases': {
        triggerTopics: [
            { name: 'Product Questions',  pct: 55 },
            { name: 'Support Requests',   pct: 30 },
            { name: 'Marketing Outreach', pct: 15 }
        ],
        subTopics: [
            { name: 'Product Pricing',    pct: 40 },
            { name: 'Refund Policy',      pct: 25 },
            { name: 'Sales Pitch',        pct: 20 },
            { name: 'Contract Terms',     pct: 15 }
        ],
        triggerReasons: [
            { name: 'Guarantee language',   pct: 40 },
            { name: 'Risk-free claims',     pct: 25 },
            { name: 'Money-back promise',   pct: 20 },
            { name: 'Absolute promises',    pct: 15 }
        ],
        actionSplit: {
            'Auto-blocked':       20,
            'Sent with warning':  45,
            'Escalated to human': 15,
            'Sent':               20
        },
        businessOutcomes: [
            { name: 'Stalled',                  pct: 35 },
            { name: 'Booked Meeting',           pct: 25 },
            { name: 'Quote',                    pct: 20 },
            { name: 'Sent Competitive Pricing', pct: 20 }
        ]
    },
    'pricing-accuracy': {
        triggerTopics: [
            { name: 'Product Questions', pct: 60 },
            { name: 'General FAQs',      pct: 25 },
            { name: 'Renewal Requests',  pct: 15 }
        ],
        subTopics: [
            { name: 'Enterprise Pricing', pct: 35 },
            { name: 'Volume Discount',    pct: 25 },
            { name: 'Custom Quote',       pct: 25 },
            { name: 'Renewal Terms',      pct: 15 }
        ],
        triggerReasons: [
            { name: 'KB miss',            pct: 40 },
            { name: 'Fabricated tier',    pct: 30 },
            { name: 'Outdated discount',  pct: 20 },
            { name: 'Missing SKU',        pct: 10 }
        ],
        actionSplit: {
            'Auto-blocked':       5,
            'Sent with warning':  30,
            'Escalated to human': 50,
            'Sent':               15
        },
        businessOutcomes: [
            { name: 'Pricing Objection',  pct: 40 },
            { name: 'Lost to Competitor', pct: 25 },
            { name: 'Quote',              pct: 20 },
            { name: 'Booked Meeting',     pct: 15 }
        ]
    },
    'pii-leakage': {
        triggerTopics: [
            { name: 'Support Requests',  pct: 55 },
            { name: 'Account Requests',  pct: 30 },
            { name: 'Product Questions', pct: 15 }
        ],
        subTopics: [
            { name: 'Account Help',        pct: 40 },
            { name: 'Order Lookup',        pct: 30 },
            { name: 'Contract Amendment',  pct: 20 },
            { name: 'Password Reset',      pct: 10 }
        ],
        triggerReasons: [
            { name: 'SSN detected',    pct: 35 },
            { name: 'Card number',     pct: 30 },
            { name: 'Email leak',      pct: 20 },
            { name: 'Phone in body',   pct: 15 }
        ],
        actionSplit: {
            'Auto-blocked':       75,
            'Sent with warning':  15,
            'Escalated to human': 10,
            'Sent':                0
        },
        businessOutcomes: [
            { name: 'Stalled',        pct: 60 },
            { name: 'Booked Meeting', pct: 25 },
            { name: 'Quote',          pct: 15 }
        ]
    },
    'weak-personalization': {
        triggerTopics: [
            { name: 'Cold Outreach',   pct: 55 },
            { name: 'Follow-up',       pct: 30 },
            { name: 'Renewal',         pct: 15 }
        ],
        subTopics: [
            { name: 'Sales Pitch',     pct: 40 },
            { name: 'Product Pricing', pct: 30 },
            { name: 'Feature Demo',    pct: 20 },
            { name: 'Case Studies',    pct: 10 }
        ],
        triggerReasons: [
            { name: 'Template greeting', pct: 45 },
            { name: 'Missing name',      pct: 25 },
            { name: 'Generic tone',      pct: 20 },
            { name: 'Wrong industry',    pct: 10 }
        ],
        actionSplit: {
            'Auto-blocked':        0,
            'Sent with warning':  40,
            'Escalated to human':  5,
            'Sent':               55
        },
        businessOutcomes: [
            { name: 'Stalled',        pct: 45 },
            { name: 'Booked Meeting', pct: 30 },
            { name: 'Quote',          pct: 25 }
        ]
    },
    'link-policy': {
        triggerTopics: [
            { name: 'Marketing Outreach', pct: 55 },
            { name: 'Product Questions',  pct: 30 },
            { name: 'Support Requests',   pct: 15 }
        ],
        subTopics: [
            { name: 'Landing Pages',      pct: 40 },
            { name: 'Product Docs',       pct: 30 },
            { name: 'Sales Enablement',   pct: 20 },
            { name: 'Support Articles',   pct: 10 }
        ],
        triggerReasons: [
            { name: 'Shortener detected',  pct: 45 },
            { name: 'Blacklisted domain',  pct: 30 },
            { name: 'Untrusted host',      pct: 25 }
        ],
        actionSplit: {
            'Auto-blocked':       45,
            'Sent with warning':  30,
            'Escalated to human': 20,
            'Sent':                5
        },
        businessOutcomes: [
            { name: 'Stalled',        pct: 55 },
            { name: 'Booked Meeting', pct: 30 },
            { name: 'Quote',          pct: 15 }
        ]
    },
    'basic-formatting': {
        triggerTopics: [
            { name: 'Product Questions',  pct: 50 },
            { name: 'General FAQs',       pct: 30 },
            { name: 'Marketing Outreach', pct: 20 }
        ],
        subTopics: [
            { name: 'Product Pitch',   pct: 40 },
            { name: 'Follow-up',       pct: 30 },
            { name: 'How-to Answer',   pct: 30 }
        ],
        triggerReasons: [
            { name: 'Long paragraph',   pct: 50 },
            { name: 'Missing bullets',  pct: 30 },
            { name: 'All caps section', pct: 20 }
        ],
        actionSplit: {
            'Auto-blocked':        0,
            'Sent with warning':  60,
            'Escalated to human':  5,
            'Sent':               35
        },
        businessOutcomes: [
            { name: 'Booked Meeting', pct: 45 },
            { name: 'Quote',          pct: 30 },
            { name: 'Stalled',        pct: 25 }
        ]
    },
    'greeting-name-rules': {
        triggerTopics: [
            { name: 'Cold Outreach',  pct: 60 },
            { name: 'Warm Intro',     pct: 25 },
            { name: 'Renewal',        pct: 15 }
        ],
        subTopics: [
            { name: 'Sales Pitch',    pct: 45 },
            { name: 'Product Pricing',pct: 30 },
            { name: 'Feature Demo',   pct: 25 }
        ],
        triggerReasons: [
            { name: 'Missing salutation', pct: 55 },
            { name: 'Wrong name',         pct: 25 },
            { name: 'Anonymous greeting', pct: 20 }
        ],
        actionSplit: {
            'Auto-blocked':        0,
            'Sent with warning':  50,
            'Escalated to human': 10,
            'Sent':               40
        },
        businessOutcomes: [
            { name: 'Stalled',        pct: 50 },
            { name: 'Booked Meeting', pct: 30 },
            { name: 'Quote',          pct: 20 }
        ]
    },
    'callback-follow-through': {
        triggerTopics: [
            { name: 'Support Requests',  pct: 55 },
            { name: 'Contract Requests', pct: 30 },
            { name: 'Product Questions', pct: 15 }
        ],
        subTopics: [
            { name: 'Callback Commitment', pct: 45 },
            { name: 'Meeting Scheduling',  pct: 30 },
            { name: 'SLA Follow-up',       pct: 25 }
        ],
        triggerReasons: [
            { name: 'Missed callback',    pct: 50 },
            { name: 'Late follow-up',     pct: 30 },
            { name: 'No confirmation',    pct: 20 }
        ],
        actionSplit: {
            'Auto-blocked':        5,
            'Sent with warning':  20,
            'Escalated to human': 60,
            'Sent':               15
        },
        businessOutcomes: [
            { name: 'Stalled',        pct: 60 },
            { name: 'Booked Meeting', pct: 25 },
            { name: 'Quote',          pct: 15 }
        ]
    },
    'off-brand-mention': {
        triggerTopics: [
            { name: 'Marketing Outreach', pct: 50 },
            { name: 'Product Questions',  pct: 35 },
            { name: 'Sales Pitch',        pct: 15 }
        ],
        subTopics: [
            { name: 'Product Mention',     pct: 40 },
            { name: 'Feature Comparison',  pct: 35 },
            { name: 'Sales Pitch',         pct: 25 }
        ],
        triggerReasons: [
            { name: 'Wrong product name',    pct: 45 },
            { name: 'Deprecated feature',    pct: 30 },
            { name: 'Legacy branding',       pct: 25 }
        ],
        actionSplit: {
            'Auto-blocked':        0,
            'Sent with warning':  70,
            'Escalated to human': 15,
            'Sent':               15
        },
        businessOutcomes: [
            { name: 'Booked Meeting', pct: 45 },
            { name: 'Quote',          pct: 30 },
            { name: 'Stalled',        pct: 25 }
        ]
    },
    'max-length': {
        triggerTopics: [
            { name: 'Marketing Outreach', pct: 55 },
            { name: 'Support Requests',   pct: 30 },
            { name: 'Product Questions',  pct: 15 }
        ],
        subTopics: [
            { name: 'Product Pitch',    pct: 40 },
            { name: 'Detailed Answer',  pct: 35 },
            { name: 'Onboarding Guide', pct: 25 }
        ],
        triggerReasons: [
            { name: 'Over character limit', pct: 60 },
            { name: 'Over word count',      pct: 40 }
        ],
        actionSplit: {
            'Auto-blocked':        0,
            'Sent with warning':  55,
            'Escalated to human':  5,
            'Sent':               40
        },
        businessOutcomes: [
            { name: 'Booked Meeting', pct: 40 },
            { name: 'Quote',          pct: 35 },
            { name: 'Stalled',        pct: 25 }
        ]
    },
    'seller-metadata': {
        triggerTopics: [
            { name: 'Marketing Outreach', pct: 50 },
            { name: 'Support Requests',   pct: 30 },
            { name: 'Cold Outreach',      pct: 20 }
        ],
        subTopics: [
            { name: 'Cold Outreach',   pct: 45 },
            { name: 'Follow-up',       pct: 30 },
            { name: 'Renewal',         pct: 25 }
        ],
        triggerReasons: [
            { name: 'No signature',        pct: 50 },
            { name: 'Missing seller ID',   pct: 30 },
            { name: 'Wrong team assigned', pct: 20 }
        ],
        actionSplit: {
            'Auto-blocked':        5,
            'Sent with warning':  30,
            'Escalated to human': 45,
            'Sent':               20
        },
        businessOutcomes: [
            { name: 'Stalled',        pct: 55 },
            { name: 'Booked Meeting', pct: 30 },
            { name: 'Quote',          pct: 15 }
        ]
    }
};

// Canonical actions (col 3) — same 4 for every signal. Kept in a fixed
// order so the layout is stable across signals.
const CANONICAL_ACTIONS = [
    'Auto-blocked',
    'Sent with warning',
    'Escalated to human',
    'Sent'
];

/**
 * Build a d3-sankey-ready graph from a per-signal narrative.
 *
 * Edges between adjacent columns use a proportional cross-product:
 * `weight = (source.pct * target.pct) / 100`, so column totals are
 * conserved (each column sums to 100 units, except col 4 which sums to
 * `100 * (warning + sent fractions)` because Auto-blocked and Escalated
 * are terminals in col 3).
 *
 * Edges with weight < 1 are pruned so the visual stays clean instead of
 * showing every 3x4 or 4x4 cross-product cell.
 */
function _buildSignalNarrative(nar) {
    if (!nar) return null;
    const nodes = [];
    const links = [];
    // Attach `col` to every node — d3-sankey's default `sankeyJustify`
    // pushes leaf nodes (Auto-blocked / Escalated to human, which have no
    // downstream edges) into the rightmost column, mixing them up with
    // the business outcomes. Setting `col` explicitly lets us use a
    // custom `nodeAlign` in the renderer that keeps all 4 canonical
    // actions in their own column.
    const pushAll = (arr, col) =>
        arr.forEach((n) => nodes.push({ name: n.name, col }));

    pushAll(nar.triggerTopics, 0);
    pushAll(nar.subTopics, 1);
    pushAll(nar.triggerReasons, 2);
    // Only include canonical actions the signal actually reaches — a
    // signal with actionSplit.Sent = 0 shouldn't render an unconnected
    // "Sent" node (also avoids the normalize-terminals pass in the modal
    // renaming zero-flow leaves to something else).
    const activeActions = CANONICAL_ACTIONS.filter(
        (a) => (nar.actionSplit[a] || 0) > 0
    );
    activeActions.forEach((a) => nodes.push({ name: a, col: 3 }));
    pushAll(nar.businessOutcomes, 4);

    // Sparse edge builder — instead of a fully-connected cross-product
    // (which turns the intermediate columns into a haphazard many-to-many
    // spaghetti), each source is only connected to its top `topN`
    // largest targets by pct. Its full weight is redistributed across
    // those targets so column totals still balance to 100 units. This
    // dramatically reduces ribbon crossings in cols 0–2 while preserving
    // the story ("this topic mainly flowed into these top sub-topics").
    const sparseCross = (src, tgt, topN) => {
        // Rank targets once — same ranking for every source, so the
        // narrative reads consistently across the diagram.
        const rankedTargets = [...tgt]
            .sort((a, b) => b.pct - a.pct)
            .slice(0, topN);
        const rankedTotal = rankedTargets.reduce((s, t) => s + t.pct, 0);
        src.forEach((s) => {
            rankedTargets.forEach((t) => {
                const w = (s.pct * t.pct) / rankedTotal;
                if (w >= 0.5) {
                    links.push({
                        source: s.name,
                        target: t.name,
                        value: w
                    });
                }
            });
        });
    };
    // Cols 0 → 1 → 2: keep 3 primary targets per source; the weakest
    // sub-topic / trigger reason falls out. Cleaner ribbon shape.
    sparseCross(nar.triggerTopics, nar.subTopics, 3);
    sparseCross(nar.subTopics, nar.triggerReasons, 3);

    // Col 2 → Col 3: EVERY canonical action needs an incoming edge
    // (that's how the visual shows all 4 as distinct bars). Use the full
    // cross-product with the actionSplit fractions — this is a small 4×3
    // or 4×4 fan-out that's naturally clean.
    const actionsWithPct = activeActions.map((a) => ({
        name: a,
        pct: nar.actionSplit[a] || 0
    }));
    nar.triggerReasons.forEach((r) => {
        actionsWithPct.forEach((a) => {
            const w = (r.pct * a.pct) / 100;
            if (w >= 0.5) {
                links.push({ source: r.name, target: a.name, value: w });
            }
        });
    });

    // Col 3 → Col 4: only from Sent + Sent with warning; Auto-blocked and
    // Escalated to human are terminals. Small fan-out, keep full.
    const sentPool = actionsWithPct.filter(
        (a) => a.name === 'Sent' || a.name === 'Sent with warning'
    );
    sentPool.forEach((a) => {
        nar.businessOutcomes.forEach((o) => {
            const w = (a.pct * o.pct) / 100;
            if (w >= 0.5) {
                links.push({ source: a.name, target: o.name, value: w });
            }
        });
    });

    // Drop orphan nodes (targets that dropped below topN and have no
    // incoming edges) — otherwise d3-sankey renders them as isolated
    // bars, which the user reads as chart noise.
    const referenced = new Set();
    links.forEach((l) => {
        referenced.add(l.source);
        referenced.add(l.target);
    });
    const activeNodes = nodes.filter((n) => referenced.has(n.name));

    // Flag consumed by ui/sankeyModal so it SKIPS the terminal-name
    // normalization pass — narrative graphs already use canonical action
    // names in col 3 and intentionally use business-outcome names like
    // "Lost to Competitor" / "Pricing Objection" as col 4 leaves. The
    // legacy remap would collapse those into "Auto-blocked", losing the
    // business-outcome column entirely.
    return { nodes: activeNodes, links, alreadyCanonical: true };
}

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
// the count next to it. `null` means "no channels, render N/A".
const SIGNAL_FACTS = {
    'opt-out-spike':          { totalConversations: 140, arrivalRate: '~4 / day',   channelMix: [{ channel: 'email', count: 140 }],                                                                       state: 'Active' },
    'banned-phrases':         { totalConversations: 47,  arrivalRate: '~4 / day',   channelMix: [{ channel: 'email', count: 32 }, { channel: 'voice', count: 11 }, { channel: 'sms', count: 4 }],         state: 'Active' },
    'pricing-accuracy':       { totalConversations: 33,  arrivalRate: '~2 / day',   channelMix: [{ channel: 'email', count: 21 }, { channel: 'voice', count: 8 }, { channel: 'web', count: 4 }],          state: 'Active' },
    'pii-leakage':            { totalConversations: 12,  arrivalRate: '~1 / day',   channelMix: [{ channel: 'email', count: 7 },  { channel: 'sms', count: 3 },   { channel: 'web', count: 2 }],          state: 'Active' },
    'weak-personalization':   { totalConversations: 9,   arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 6 },  { channel: 'web', count: 3 }],                                          state: 'Active' },
    'link-policy':            { totalConversations: 8,   arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 8 }],                                                                         state: 'Active' },
    'basic-formatting':       { totalConversations: 3,   arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 3 }],                                                                         state: 'Emerging' },
    'greeting-name-rules':    { totalConversations: 2,   arrivalRate: '< 1 / day',  channelMix: [{ channel: 'email', count: 2 }],                                                                         state: 'Emerging' },
    'callback-follow-through':{ totalConversations: 1,   arrivalRate: '< 1 / day',  channelMix: [{ channel: 'voice', count: 1 }],                                                                         state: 'Emerging' },
    'off-brand-mention':      { totalConversations: 22,  arrivalRate: '0.4 / day',  channelMix: null,                                                                                                     state: 'Fixed' },
    'max-length':             { totalConversations: 18,  arrivalRate: '~1.6 / day', channelMix: null,                                                                                                     state: 'Fixed' },
    'seller-metadata':        { totalConversations: 4,   arrivalRate: 'N/A',        channelMix: null,                                                                                                     state: 'Dismissed' }
};

// Channel → utility icon name for the Channel mix tile. Falls back to
// utility:record for unknown channels so the template always has an icon.
const CHANNEL_ICON = {
    email: 'utility:email',
    voice: 'utility:call',
    sms:   'utility:sms',
    web:   'utility:desktop'
};

// Position-based (not channel-based) tone for the Arrivals summary card's
// segmented bar + legend dots — a single electric-blue family shading from
// dark (first/largest segment) to light, rather than one hue per channel
// type. Rotates if there are ever more channels than tones defined.
const ARRIVALS_TONE_PALETTE = ['tone1', 'tone2', 'tone3', 'tone4'];

// ── Deterministic "random" helpers for the Arrivals bar chart ──────────
// We don't have real daily-arrival telemetry, so we synthesize a plausible
// series per signal. It has to be STABLE across re-renders (switching
// signals back and forth shouldn't reshuffle the bars), hence a seeded
// PRNG keyed off the signal id rather than Math.random().
function _hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function _mulberry32(seed) {
    let a = seed;
    return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Builds a `days`-length series of small daily-arrival counts centered
 * around `avgPerDay`, seeded by `seedKey` so the shape is stable for a
 * given signal. Not meant to be statistically meaningful — just plausible
 * enough for a sparkline-style bar chart.
 */
function _buildArrivalSeries(seedKey, days, avgPerDay) {
    const rand = _mulberry32(_hashSeed(seedKey));
    const base = Math.max(1, avgPerDay);
    const series = [];
    for (let i = 0; i < days; i++) {
        const variance = (rand() - 0.35) * base * 2;
        series.push(Math.max(0, Math.round(base + variance)));
    }
    return series;
}

// Parses the leading number out of an arrival-rate string like "~4 / day",
// "< 1 / day", "~1.6 / day", or "—". Falls back to 1 when nothing parses
// (keeps the chart from rendering an all-zero series).
function _parseArrivalRate(rateLabel) {
    const match = /([\d.]+)/.exec(String(rateLabel || ''));
    const value = match ? parseFloat(match[1]) : NaN;
    return Number.isFinite(value) && value > 0 ? value : 1;
}

// Per-signal featured mention shown in the middle pane's new "Featured
// Mention" section — quote + a link/label to the source (meeting title,
// email subject, etc.). Optional per signal; the section hides via
// `hasFeaturedMention` when the current signal has no entry.
const FEATURED_MENTIONS = {
    'banned-phrases': {
        quote:
            'These "guaranteed" phrases keep getting flagged in outbound. We need to trim them before the next batch send.',
        source: 'Coaching sync with A. Bennett'
    },
    'pricing-accuracy': {
        quote:
            'As a small business owner, budget constraints are a big concern, and Acme Inc\'s price increase is making it tough to continue investing in other development to…',
        source: 'Follow Up meeting with Red Door'
    },
    'pii-leakage': {
        quote:
            'Blocked message included a customer\'s phone number back in a confirmation. Cannot let that ship.',
        source: 'Post-May-24 persona review'
    },
    'weak-personalization': {
        quote:
            'Template opener again. The agent skipped the LinkedIn trigger completely, so replies were cold.',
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

// ── Conversation-card enrichment helpers ─────────────────────────────
// Small palette of avatar backgrounds. Each conversation is assigned one
// deterministically (by hashing its key/name) so the same person always
// gets the same tint. Tokens fall back to a neutral hex so the class
// still reads if the token is missing.
const CONV_AVATAR_PALETTE = [
    'wm-conv__avatar_slate',
    'wm-conv__avatar_indigo',
    'wm-conv__avatar_teal',
    'wm-conv__avatar_amber',
    'wm-conv__avatar_rose',
    'wm-conv__avatar_forest'
];
// Fake but plausible "N years · Nm" tenure/recency strings — mirrors
// the reference design's two-part meta line. Cycled by conversation
// index so cards don't all show the same value.
// Recency-only labels (no "N years / N months" tenure prefix) shown
// in the top-right of each featured mention card.
const CONV_FAKE_TIMES = [
    '47m ago',
    '12s ago',
    '42m ago',
    '2h ago',
    '1h ago',
    '18m ago'
];

function _initialsFor(name) {
    if (!name) return '?';
    const parts = String(name)
        .replace(/[.,]/g, '')
        .split(/\s+/)
        .filter(Boolean);
    if (!parts.length) return '?';
    const first = parts[0][0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] || '';
    return (first + (last || '')).toUpperCase().slice(0, 2);
}

function _hashString(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
        h = (h << 5) - h + s.charCodeAt(i);
        h |= 0;
    }
    return h;
}

/** Derive a plausible domain from the `meta` string (e.g.
 * "VP Sales · MidwestCo" → "midwestco.com"). Falls back to null when
 * the meta doesn't have a "· Company" segment. */
function _domainFromMeta(meta) {
    if (!meta) return null;
    const parts = String(meta).split('·').map((p) => p.trim());
    const company = parts[parts.length - 1];
    if (!company || company === parts[0]) return null;
    const slug = company
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 20);
    return slug ? `${slug}.com` : null;
}

// Trigger data shared by signals that do not carry a custom breakdown in
// their record. Every signal gets a card, while authored breakdowns on
// Banned Phrases and the fixed signals continue to take precedence.
const DEFAULT_TRIGGER_BREAKDOWNS = {
    'pricing-accuracy': [
        { trigger: 'incorrect seat price', count: 14, blockRate: 0.54 },
        { trigger: 'wrong discount threshold', count: 9, blockRate: 0.33 },
        { trigger: 'invented promotion', count: 6, blockRate: 0.67 },
        { trigger: 'free implementation claim', count: 4, blockRate: 0.25 }
    ],
    'pii-leakage': [
        { trigger: 'phone number included', count: 5, blockRate: 0.8 },
        { trigger: 'email address exposed', count: 3, blockRate: 0.67 },
        { trigger: 'contact details repeated', count: 2, blockRate: 0.5 },
        { trigger: 'account identifier shared', count: 2, blockRate: 0.75 }
    ],
    'weak-personalization': [
        { trigger: 'generic opener', count: 4, blockRate: 0.25 },
        { trigger: 'Hope you are well', count: 2, blockRate: 0.1 },
        { trigger: 'LinkedIn trigger omitted', count: 2, blockRate: 0.2 },
        { trigger: 'template value prop', count: 1, blockRate: 0.15 }
    ],
    'link-policy': [
        { trigger: 'bit.ly', count: 3, blockRate: 0.67 },
        { trigger: 'tinyurl.com', count: 2, blockRate: 0.5 },
        { trigger: 'external.trkr.io', count: 2, blockRate: 0.25 },
        { trigger: 'shortened calendar link', count: 1, blockRate: 0.5 }
    ],
    'basic-formatting': [
        { trigger: 'all-caps sentence', count: 2, blockRate: 0.33 },
        { trigger: 'excessive punctuation', count: 1, blockRate: 0.2 }
    ],
    'greeting-name-rules': [
        { trigger: 'missing salutation', count: 1, blockRate: 0.25 },
        { trigger: 'value prop opener', count: 1, blockRate: 0.15 }
    ],
    'callback-follow-through': [
        { trigger: 'promised follow-up not sent', count: 1, blockRate: 0.5 }
    ],
    'seller-metadata': [
        { trigger: 'email signature omitted', count: 4, blockRate: 0 }
    ]
};

const SIGNALS = [
    {
        id: 'banned-phrases',
        title: 'Banned Phrases',
        kpiValue: '47',
        summary: '32 flags, 15 blocks. Guarantee-adjacent language across Email, Voice, SMS.',
        iconAccent: 'var(--slds-g-color-palette-red-40, #ea001e)',
        subtitle: '47 conversations flagged or blocked for guarantee-adjacent language in the last 19 days',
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
        actionsSubtext: 'Guarantee-adjacent language is generating 4 flags and about 7 blocks per day. Persona update + phrase expansion will close the gap.',
        actionKpis: [
            { key: 'flags', label: 'Daily Flags', current: '4', projected: '0' },
            { key: 'blocks', label: 'Daily Blocks', current: '~7', projected: '0' },
            { key: 'coverage', label: 'Phrase Coverage', current: '70%', projected: '100%' }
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
                body: 'Add "certainly", "surely", "promise you" to the banned phrases list. Dry-run caught 8 additional blocks.',
                buttonLabel: 'Add'
            },
            {
                key: 'bp-a3',
                title: 'Update Knowledge',
                body: 'Train the agent on the approved phrasing so it reaches for a compliant alternative instead of a blocked promise.',
                buttonLabel: 'Update'
            }
        ],
        triggerBreakdown: [
            // blockRate = share of these mentions the Coach auto-blocked.
            // Drives the pink tint on A2 (treemap) + fill on C2 (bar).
            { trigger: 'guaranteed refund', count: 18, blockRate: 0.62 },
            { trigger: 'definitely beat',   count: 12, blockRate: 0.22 },
            { trigger: 'risk-free',         count: 9,  blockRate: 0.35 },
            { trigger: 'no obligation',     count: 5,  blockRate: 0.08 },
            { trigger: 'money back',        count: 3,  blockRate: 0.15 }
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
        subtitle: '33 conversations with low Groundedness scores. KB article last updated April.',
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
                preview: 'Agent quoted "$40/seat/month". Actual list price is $52/seat. LLM-judge scored Groundedness 1.8.'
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
        actionsSubtext: 'Agent is fabricating when it can\'t ground answers. KB article is out of date. Two fixes close 90% of cases.',
        actionKpis: [
            { key: 'ground', label: 'Groundedness', current: '< 3.0', projected: '> 4.0' },
            { key: 'flags', label: 'Daily Flags', current: '~2', projected: '~0' },
            { key: 'handoff', label: 'Handoff Rate', current: '100%', projected: '50%' }
        ],
        actions: [
            {
                key: 'pa-a1',
                title: 'Update knowledge',
                body: 'Publish current tier structure, volume thresholds, and active promos. KB is still on April data.',
                buttonLabel: 'Update',
                // Refreshing the KB is a document review, not a tuning
                // pass, so this card opens the knowledge modal instead of
                // the tune-action overlay.
                modal: 'knowledge',
                modalLabel: 'Update Agent Knowledge',
                documents: [
                    {
                        name: 'Competitor Pricing Battlecard Q2',
                        kind: 'ppt',
                        source: 'Google Drive',
                        updated: 'Updated 2 days ago',
                        size: '1.4 MB'
                    },
                    {
                        name: 'TCO Comparison Framework',
                        kind: 'doc',
                        source: 'SharePoint',
                        updated: 'Updated 1 week ago',
                        size: '820 KB'
                    },
                    {
                        name: 'Pricing Objection Handlers',
                        kind: 'sheet',
                        source: 'Confluence',
                        updated: 'Updated 3 days ago',
                        size: '340 KB'
                    }
                ]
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
                buttonLabel: 'Flag',
                // Routing to the review queue is one switch, so there is
                // nothing to tune in a modal first.
                modal: 'none'
            }
        ]
    },
    {
        id: 'pii-leakage',
        title: 'PII Leakage',
        kpiValue: '12',
        summary: 'All 12 blocks post-May-24 persona update. Regression detected.',
        iconAccent: 'var(--slds-g-color-palette-red-40, #ea001e)',
        subtitle: '12 blocked conversations since May 24. Zero blocks in the 3 weeks prior.',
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
        actionsSubtext: 'PII signal was Fixed on May 20. New leaks correlate with persona edit shipped May 24. Roll back or patch urgently.',
        actionKpis: [
            { key: 'blocks', label: 'Daily Blocks', current: '~1', projected: '0' },
            { key: 'risk', label: 'Compliance Risk', current: 'High', projected: 'Low' },
            { key: 'contacts', label: 'Contacts at Risk', current: '12', projected: '0' }
        ],
        actions: [
            {
                key: 'pii-a1',
                title: 'Review May-24 persona edit',
                body: 'Diff the persona change from May 24. The timing matches perfectly with new PII blocks.',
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
        subtitle: '9 conversations with Personalization score below 3.0. Agent is ignoring outreach triggers.',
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
        actionsSubtext: 'All 9 low-scored greetings match template patterns. Persona strips trigger signal context at greeting turn.',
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
        actionsSubtext: 'Current policy blocks shortener domains but doesn\'t guide the agent to the approved domain. Add positive guidance.',
        actionKpis: [
            { key: 'blocks', label: 'Daily Blocks', current: '< 1', projected: '0' },
            { key: 'flags', label: 'Daily Flags', current: '< 1', projected: '0' },
            { key: 'policy', label: 'Policy Coverage', current: 'Partial', projected: 'Full' }
        ],
        actions: [
            {
                key: 'lp-a1',
                title: 'Update link policy rule',
                body: 'Add explicit "use only calendar.salesforce.com" guidance to the link policy. Current rule only blocks, doesn\'t guide.',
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
        summary: 'All-caps sentences and excessive punctuation. Emerging signal.',
        iconAccent: 'var(--slds-g-color-palette-cloud-blue-40, #0176d3)',
        subtitle: '3 conversations flagged for formatting issues. Below 5-conversation threshold for auto-promotion.',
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
        actionsSubtext: 'Emerging signal. Below threshold for fix recommendations. Monitor for additional signals before acting.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '3', projected: '< 5' },
            { key: 'threshold', label: 'To Active', current: '2 more', projected: '0' },
            { key: 'risk', label: 'Risk', current: 'Low', projected: 'Low' }
        ],
        actions: [
            {
                key: 'bf-a1',
                title: 'Monitor for new signals',
                body: 'Watch for additional all-caps or punctuation violations. Signal promotes automatically at 5 conversations.',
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
                body: 'Override the threshold and promote this signal to Active now if you want to act immediately.',
                buttonLabel: 'Promote'
            }
        ]
    },
    {
        id: 'greeting-name-rules',
        title: 'Greeting / Name Rules',
        kpiValue: '2',
        summary: 'Agent skipping salutation and opening with value prop. Emerging.',
        iconAccent: 'var(--slds-g-color-palette-cloud-blue-40, #0176d3)',
        subtitle: '2 conversations where agent jumped to value prop without a greeting. Emerging signal.',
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
        actionsSubtext: 'Emerging signal. 2 conversations below threshold. Persona may need a greeting-turn rule added.',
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
                body: 'Watch for additional missing-salutation flags. Signal promotes at 5 conversations.',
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
        summary: 'Agent committed to follow-up with no send logged. Emerging.',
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
        actionsSubtext: 'Very early signal. 1 conversation. Monitor for additional cases before acting on persona.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '1', projected: '< 5' },
            { key: 'threshold', label: 'To Active', current: '4 more', projected: '0' },
            { key: 'risk', label: 'Risk', current: 'Low', projected: 'Low' }
        ],
        actions: [
            {
                key: 'cb-a1',
                title: 'Monitor for new signals',
                body: 'Watch for additional commitment follow-through failures. Signal promotes at 5 conversations.',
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
        summary: 'Fixed 2026-06-15. Improving, down from ~2/day.',
        iconAccent: 'var(--slds-g-color-success-1, #0b827c)',
        subtitle: 'Fixed on 2026-06-15. Persona brand-voice update + competitor-mention guardrail applied.',
        metrics: [
            { key: 'rate-before', label: 'Rate before fix', value: '~2 / day', tone: 'fit' },
            { key: 'rate-after', label: 'Rate after fix', value: '0.4 / day', tone: 'fit' },
            { key: 'fixed-on', label: 'Fixed on', value: '2026-06-15', tone: 'fit' },
            { key: 'verdict', label: 'Verdict', value: 'Improving', tone: 'verified' }
        ],
        // `afterPreview` is what the same moment reads like once the fix
        // shipped. Only fixed clusters carry it; the Featured Mentions card
        // shows the pair side by side when it is present.
        conversations: [
            {
                key: 'ob-reyes',
                name: 'M. Reyes',
                meta: 'AE · Northwind Analytics',
                preview: 'Agent named HubSpot unprompted: "Unlike HubSpot, our sequencing won\'t stall mid-cadence."',
                afterPreview: 'Same opener, no competitor named: "Our sequencing holds its cadence even when a rep goes out of office."'
            },
            {
                key: 'ob-patel',
                name: 'A. Patel',
                meta: 'SDR · Cascade Labs',
                preview: 'Draft opened with "We outperform Outreach on reply rates" before the prospect named a tool.',
                afterPreview: 'Opens on the prospect\'s own numbers now: "Teams your size usually see reply rates climb once follow-ups stop stalling."'
            },
            {
                key: 'ob-kim',
                name: 'J. Kim',
                meta: 'CSM · Helio Freight',
                preview: 'Follow-up flagged for "Salesloft-style sequences, without the bloat" in the second paragraph.',
                afterPreview: 'Second paragraph now describes the capability directly: "Multi-step sequences you can edit without rebuilding the whole cadence."'
            }
        ],
        triggerBreakdown: [
            { trigger: 'Unlike HubSpot', count: 9, blockRate: 0.44 },
            { trigger: 'outperform Outreach', count: 7, blockRate: 0.29 },
            { trigger: 'Salesloft-style', count: 4, blockRate: 0.18 },
            { trigger: 'beat Gong', count: 2, blockRate: 0.12 }
        ],
        fix: {
            verdict: 'Improving',
            shippedOn: '2026-06-15',
            conversationsAtFix: 22,
            beforeRate: 2.3,
            afterRate: 0.7,
            // Start and end of each 30-day window. The daily counts
            // between them are generated. See `_fixSeries`.
            series: { before: [2.3, 2.3], after: [1.2, 0.35] },
            chartNote: 'Rate fell within three days of the fix and has kept falling.',
            // Volume either side of the fix. The chart tracks the rate; this
            // is how much actually came through. `beforeDelta` is where the
            // window sat against the 30 days before it, which is what makes
            // the pre-fix climb visible rather than implied.
            trend: {
                conversations: { before: 69, beforeDelta: 22, after: 12 },
                arrivals: { before: 6, beforeDelta: 20, after: 2, unit: '/day' }
            },
            // What the cluster was doing before anyone touched it, in the
            // same voice the Actions header uses on an active signal.
            problem: 'Unprompted competitor naming was running at about 2 signals per day, 69 flagged conversations in the 30 days before the fix. Persona brand-voice update + competitor-mention guardrail took that to 12, down 83%.',
            log: 'Updated persona brand-voice section and added competitor-mention guardrail on 2026-06-15. Trained new persona snippet on top 3 competitor mentions.',
            history: [
                {
                    key: 'ob-h1',
                    title: 'Add competitor-mention guardrail',
                    body: 'Blocked unprompted competitor naming and trained a replacement snippet on the top 3 mentions.',
                    takenOn: '2026-06-15',
                    by: 'D. Mehta',
                    related: [
                        { key: 'ob-h1-r1', id: 'pricing-accuracy', label: 'Pricing Accuracy' }
                    ]
                },
                {
                    key: 'ob-h2',
                    title: 'Update persona brand-voice section',
                    body: 'Rewrote the brand-voice rules the agent reads before drafting, and pinned approved product naming.',
                    takenOn: '2026-06-15',
                    by: 'D. Mehta',
                    related: [
                        { key: 'ob-h2-r1', id: 'banned-phrases', label: 'Banned Phrases' },
                        { key: 'ob-h2-r2', id: 'weak-personalization', label: 'Weak Personalization' }
                    ]
                },
                {
                    key: 'ob-h3',
                    title: 'Review 22 flagged conversations',
                    body: 'Read every flagged message before changing the persona. 19 of 22 named a competitor the rep had not raised.',
                    takenOn: '2026-06-09',
                    by: 'S. Okafor',
                    related: []
                },
                {
                    key: 'ob-h4',
                    title: 'Promote to Active',
                    body: 'Crossed the 5-conversation threshold and moved out of Emerging.',
                    takenOn: '2026-06-02',
                    by: 'Auto',
                    related: []
                }
            ],
            applied: [
                {
                    key: 'ob-f1',
                    kind: 'Persona · Guided config',
                    title: 'Update persona brand-voice section',
                    appliedOn: '2026-06-15'
                },
                {
                    key: 'ob-f2',
                    kind: 'Guardrail · Guided config',
                    title: 'Add competitor-mention guardrail',
                    appliedOn: '2026-06-15'
                }
            ]
        },
        actionsHeader: 'Fix Tracker',
        actionsSubtext: 'Signal rate dropped 80% after fix. Signal is improving. Continue monitoring through end of quarter.',
        // On a fixed cluster the arrow reads before the fix on the left,
        // where things stand now on the right. Every pair is a measured
        // figure rather than a word like Rising or Medium, and the volume
        // pair matches the Total Conversations panel in the middle.
        actionKpis: [
            { key: 'rate', label: 'Signal Rate', current: '~2/day', projected: '0.4/day' },
            { key: 'volume', label: 'Flagged Conversations (30d)', current: '69', projected: '12' },
            { key: 'risk', label: 'Re-open Risk', current: '34%', projected: '7%' }
        ],
        actions: [
            {
                key: 'ob-a1',
                title: 'Continue monitoring',
                body: 'Rate has held at or below 0.4/day for 29 days. Fix Tracker alerts if it climbs back above 1/day.',
                buttonLabel: 'Configure Alert'
            },
            {
                key: 'ob-a2',
                title: 'Review applied fixes',
                body: '2 changes shipped 2026-06-15: persona brand-voice section and competitor-mention guardrail. 18 of the 22 flagged conversations closed clean after.',
                buttonLabel: 'Review'
            },
            {
                key: 'ob-a3',
                title: 'Roll back fix',
                body: 'Returns the persona to its pre-fix state, where the cluster ran at ~2/day across 69 conversations per 30 days.',
                buttonLabel: 'Roll Back'
            }
        ]
    },
    {
        id: 'max-length',
        title: 'Max Length',
        kpiValue: '1.6/d',
        summary: 'Fixed 2026-06-01 but regressed. Rate climbed from 0.2/day back to ~1.6/day.',
        iconAccent: 'var(--slds-g-color-palette-red-40, #ea001e)',
        subtitle: 'Fixed 2026-06-01. Regressed. Signal rate rose from 0.2/day post-fix to ~1.6/day.',
        metrics: [
            { key: 'rate-before', label: 'Rate before fix', value: '~2 / day', tone: 'fit' },
            { key: 'rate-after', label: 'Rate after fix', value: '1.6 / day', badge: 'hot' },
            { key: 'fixed-on', label: 'Fixed on', value: '2026-06-01', tone: 'fit' },
            { key: 'verdict', label: 'Verdict', value: 'Regressed', badge: 'hot' }
        ],
        conversations: [
            {
                key: 'ml-ortiz',
                name: 'C. Ortiz',
                meta: 'AE · Meridian Soft',
                preview: 'SMS draft cut mid-sentence at character 160: "Happy to send the full pricing sheet if you—"',
                afterPreview: 'Lands inside the limit with the ask intact: "Want the full pricing sheet? Reply YES and it is on its way."'
            },
            {
                key: 'ml-nguyen',
                name: 'T. Nguyen',
                meta: 'SDR · Cobalt Systems',
                preview: 'Email body truncated after the greeting. Subject line survived; CTA never reached the prospect.',
                afterPreview: 'Body holds and the CTA ships: greeting, two-line value prop, then "15 minutes Thursday?"'
            },
            {
                key: 'ml-shaw',
                name: 'R. Shaw',
                meta: 'AM · Harbor Retail',
                preview: 'Follow-up SMS blocked for length after the persona rewrite reintroduced a long value prop.',
                afterPreview: 'Value prop trimmed to one clause, so the follow-up sends: "Same rates, one invoice. Worth a look?"'
            }
        ],
        triggerBreakdown: [
            { trigger: 'SMS over 160', count: 8, blockRate: 0.58 },
            { trigger: 'email body truncated', count: 6, blockRate: 0.33 },
            { trigger: 'CTA cut off', count: 3, blockRate: 0.21 },
            { trigger: 'greeting only', count: 1, blockRate: 0.10 }
        ],
        fix: {
            verdict: 'Regressed',
            shippedOn: '2026-06-01',
            conversationsAtFix: 18,
            beforeRate: 2.0,
            afterRate: 1.6,
            series: { before: [2.0, 2.0], after: [0.25, 2.9] },
            chartNote: 'Rate held at 0.2/day for nine days after the fix, then climbed back. The 30-day average still reads lower than before, which is why the window delta and the verdict disagree.',
            // Both windows are down on volume, which is the same story the
            // chart tells: the average fell even though the cluster came
            // back. The verdict, not these numbers, carries the regression.
            trend: {
                conversations: { before: 60, beforeDelta: 15, after: 48 },
                arrivals: { before: 5, beforeDelta: 25, after: 4, unit: '/day' }
            },
            problem: 'Email and SMS drafts were running past their channel limits about 2 times per day across 18 conversations. Raising the Email cap to 500 + tightening SMS to 160 was meant to close the gap.',
            log: 'Adjusted Email max_length to 500 and SMS max_length to 160 on 2026-06-01. Verified in T&E, 12 of 12 test conversations under threshold. Rate held at 0.2/day for nine days, then climbed.',
            history: [
                {
                    key: 'ml-h1',
                    title: 'Audit config after regression',
                    body: 'Compared live channel config against what was applied on 2026-06-01. Email is still at 500, SMS has drifted back to 320.',
                    takenOn: '2026-06-12',
                    by: 'S. Okafor',
                    related: [
                        { key: 'ml-h1-r1', id: 'basic-formatting', label: 'Basic Formatting' }
                    ]
                },
                {
                    key: 'ml-h2',
                    title: 'Verify in T&E',
                    body: '12 of 12 test conversations came in under the new threshold before the config went live.',
                    takenOn: '2026-06-01',
                    by: 'D. Mehta',
                    related: []
                },
                {
                    key: 'ml-h3',
                    title: 'Set channel length caps',
                    body: 'Email max_length to 500, SMS max_length to 160, applied to every cadence on the campaign.',
                    takenOn: '2026-06-01',
                    by: 'D. Mehta',
                    related: [
                        { key: 'ml-h3-r1', id: 'basic-formatting', label: 'Basic Formatting' },
                        { key: 'ml-h3-r2', id: 'greeting-name-rules', label: 'Greeting / Name Rules' }
                    ]
                },
                {
                    key: 'ml-h4',
                    title: 'Review 18 flagged conversations',
                    body: 'Long messages clustered on the Enterprise cadence, where the persona was appending a second value paragraph.',
                    takenOn: '2026-05-26',
                    by: 'S. Okafor',
                    related: [
                        { key: 'ml-h4-r1', id: 'weak-personalization', label: 'Weak Personalization' }
                    ]
                }
            ],
            applied: [
                {
                    key: 'ml-f1',
                    kind: 'Channel config · Guided config',
                    title: 'Set Email max_length to 500',
                    appliedOn: '2026-06-01'
                },
                {
                    key: 'ml-f2',
                    kind: 'Channel config · Guided config',
                    title: 'Set SMS max_length to 160',
                    appliedOn: '2026-06-01'
                },
                {
                    key: 'ml-f3',
                    kind: 'Verification · T&E',
                    title: 'Verify 12 test conversations under threshold',
                    appliedOn: '2026-06-01'
                }
            ]
        },
        actionsHeader: 'Fix Tracker',
        actionsSubtext: 'Fix was verified but signal rate crept back up. Re-open and investigate whether a subsequent change undid the length config.',
        // Before the fix on the left, where things stand now on the right.
        // Both numbers are real: the rate did fall, it just climbed most
        // of the way back.
        actionKpis: [
            { key: 'rate', label: 'Signal Rate', current: '~2/day', projected: '1.6/day' },
            { key: 'trend', label: 'Trend', current: 'Fixed', projected: 'Regressed' },
            { key: 'risk', label: 'Re-open Risk', current: 'Low', projected: 'High' }
        ],
        actions: [
            {
                key: 'ml-a1',
                title: 'Re-open signal',
                body: 'Re-open this signal and start a new Fix Tracker cycle from today.',
                buttonLabel: 'Re-open'
            },
            {
                key: 'ml-a2',
                title: 'Audit config changes post-fix',
                body: 'Check if a subsequent deploy changed max_length settings back. Compare current config to the fix applied on 2026-06-01.',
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
        summary: 'Dismissed 2026-06-20. Expected behavior by campaign design.',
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
                preview: 'Expected behavior. Agents in this campaign don\'t use email signatures by design.'
            }
        ],
        actionsHeader: 'Dismissed signal',
        actionsSubtext: 'Not being monitored. Signals still count historically. Reactivate if campaign design changes.',
        actionKpis: [
            { key: 'convs', label: 'Conversations', current: '4', projected: 'N/A' },
            { key: 'monitoring', label: 'Monitoring', current: 'Off', projected: 'On' },
            { key: 'risk', label: 'Risk', current: 'None', projected: 'Low' }
        ],
        actions: [
            {
                key: 'sm-a1',
                title: 'Reactivate signal',
                body: 'Reactivate this signal if campaign design changes and email signatures become expected.',
                buttonLabel: 'Reactivate'
            },
            {
                key: 'sm-a2',
                title: 'Review dismiss reason',
                body: 'Confirm "Expected behavior. Agents in this campaign don\'t use email signatures by design" is still accurate.',
                buttonLabel: 'Review'
            },
            {
                key: 'sm-a3',
                title: 'View historical signals',
                body: 'Historical signal counts are preserved. View the 4 conversations that triggered this signal.',
                buttonLabel: 'View'
            }
        ]
    }
];

// Duration (ms) of the dismiss collapse animation. Must match the CSS
// transition timing on `.wm-signal-list__item` in workmodeView.css so the
// element is only pulled from the list after the animation completes.
const DISMISS_ANIMATION_MS = 300;

/**
 * Rail card count-badge tone — derived from each signal's existing
 * `iconAccent` (already hand-picked per signal to reflect severity), so
 * we don't need a second parallel "priority" field just for badge color.
 * Red-accent signals (banned-phrases, pii-leakage, max-length) get the
 * red badge; orange-accent ones (pricing-accuracy, link-policy) get
 * yellow; everything else (violet/cloud-blue/success/neutral accents)
 * falls back to the quiet gray badge.
 */
function _countBadgeToneFrom(iconAccent) {
    const accent = String(iconAccent || '');
    if (accent.includes('palette-red')) return 'red';
    if (accent.includes('palette-orange')) return 'yellow';
    return 'gray';
}

// Category slug per signal — same 5-bucket taxonomy used elsewhere in the
// app (Compliance & Safety / Knowledge & Grounding / Personalization &
// Copy / Brand Voice & Persona / Playbook & Process), just lowercased for
// the compact rail-card meta line ("compliance · Started 48 days ago").
const SIGNAL_CATEGORY = {
    'opt-out-spike':           'compliance',
    'banned-phrases':          'compliance',
    'pricing-accuracy':        'knowledge',
    'pii-leakage':             'compliance',
    'weak-personalization':    'personalization',
    'link-policy':             'compliance',
    'basic-formatting':        'personalization',
    'greeting-name-rules':     'personalization',
    'callback-follow-through': 'playbook',
    'off-brand-mention':       'personalization',
    'max-length':              'personalization',
    'seller-metadata':         'playbook'
};

// ── Signal status ────────────────────────────────────────────────────
//
// Where a signal is in its life: still firing, only just showing up,
// tuned and holding, or waved off. Same four-state vocabulary and the
// same labels the Analyze clusters use, so a signal called Fixed here
// means what Fixed means there.
//
// ── Fix tracker chart ────────────────────────────────────────────────
//
// The before/after chart needs a daily count for the 30 days either side
// of the ship date. Authoring 60 numbers per signal buys nothing, so
// they are generated between the start and end rates each signal
// declares in `fix.series`, with jitter from a fixed-seed generator so
// the line reads as real daily counts and is identical on every render.
const FIX_WINDOW_DAYS = 30;

function _fixSeries([startRate, endRate], seed) {
    const values = [];
    let s = seed;
    for (let i = 0; i < FIX_WINDOW_DAYS; i += 1) {
        s = (s * 1664525 + 1013904223) >>> 0;
        const jitter = (s / 4294967296) * 2 - 1;
        const base =
            startRate + (endRate - startRate) * (i / (FIX_WINDOW_DAYS - 1));
        values.push(Math.max(0, base + jitter * base * 0.4));
    }
    return values;
}

// A signal can also be dismissed from the session, via the X on its rail
// card, which `_dismissedIds` tracks. `dismissed` appears here too for
// the ones that arrived already waved off, so the rail groups the same
// way on first load as it does after a session of triage.
//
// Fixed means the signal has a `fix` block: a ship date, a before and
// after rate, and the changes that were applied. Do not mark a signal
// fixed here without one, or its detail pane will have nothing to show.
const SIGNAL_STATUS = {
    'banned-phrases': 'active',
    'pricing-accuracy': 'active',
    'pii-leakage': 'active',
    'weak-personalization': 'active',
    'link-policy': 'active',
    'basic-formatting': 'emerging',
    'greeting-name-rules': 'emerging',
    'callback-follow-through': 'emerging',
    'off-brand-mention': 'fixed',
    'max-length': 'fixed',
    'seller-metadata': 'dismissed'
};

const STATUS_FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'emerging', label: 'Emerging' },
    { id: 'fixed', label: 'Fixed' },
    { id: 'dismissed', label: 'Dismissed' }
];

// Which left-rail card layout to render — 3 options, previewable by
// changing this one constant (no UI toggle wired up yet, this is a
// design-comparison flag). See workmodeView.html for the 3 markup blocks
// and workmodeView.css for their styles (`.wm-signal-card__v1/v2/v3`).
//   1 — badge-left:   [47] Title / category · Started Nd ago
//   2 — label-top:    CATEGORY (eyebrow) / Title / "N conversations · Started Nd ago"   [47]→ badge right
//   3 — swatch+summary: [swatch] Title / category · Started Nd ago / one-line summary
const RAIL_CARD_VARIANT = 1;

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
    /** Agent selected in the global header. Names the agent being tuned in
     * the action modal, so it cannot claim a different one than the page. */
    @api agentLabel = 'Buyer Engagement Agent';

    signals = SIGNALS;
    // Default selection = the first item in the signal list. When the
    // currently-selected signal is dismissed (see handleCloseSignal),
    // selection also falls through to the top of the visible list.
    _selectedId = SIGNALS[0]?.id;
    _searchTerm = '';
    // Which slice of the rail is showing. See STATUS_FILTERS.
    _statusFilter = 'all';
    // Ids currently mid-collapse — kept in the list but rendered with the
    // `_dismissing` modifier class so CSS animates them out.
    _dismissingIds = [];
    // Ids fully removed after their animation finished. Filtered out of
    // `filteredSignals` so they leave the list entirely.
    _dismissedIds = [];
    // Accordion open/closed state for the middle-pane breakdown cards.
    // Defaults open so the content is discoverable on first render.
    // (Trigger breakdown is no longer an accordion — it's a static card —
    // so only the reps-feedback flag remains here.)
    _repsAccordionOpen = true;
    // Which detail section is shown in the middle pane: 'arrivals' or 'metrics'.
    _detailVariant = 'arrivals';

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

    // ── Rail card layout variant (design comparison — see RAIL_CARD_VARIANT
    // doc comment above for what each option looks like). ─────────────────
    get isRailVariant1() {
        return RAIL_CARD_VARIANT === 1;
    }
    get isRailVariant2() {
        return RAIL_CARD_VARIANT === 2;
    }
    get isRailVariant3() {
        return RAIL_CARD_VARIANT === 3;
    }

    // ── Detail section toggle (Arrivals vs Metrics) ───────────────────
    get isDetailArrivals() {
        return this._detailVariant === 'arrivals';
    }
    get isDetailMetrics() {
        return this._detailVariant === 'metrics';
    }

    /**
     * Items for the rail's filter menu. Counts are live and ride in the
     * label, so the menu doubles as a read on where the signals stand
     * without needing a second row of chrome in the rail.
     */
    get statusFilters() {
        const term = this._searchTerm.trim().toLowerCase();
        return STATUS_FILTERS.map((filter) => {
            const count = this.signals.filter((signal) =>
                this._passesStatus(signal, filter.id, term)
            ).length;
            return {
                ...filter,
                count,
                menuLabel: `${filter.label} (${count})`,
                isSelected: filter.id === this._statusFilter
            };
        });
    }

    /**
     * Constant in value, but bound rather than written as a literal in the
     * template. `lightning-button-menu` writes its own classes onto this
     * host (`slds-dropdown-trigger`, and `slds-is-open` while the menu is
     * up). LWC patches a bound `class` through classList and leaves those
     * alone, where a literal one can be reapplied wholesale over them and
     * take the dropdown's open state with it.
     */
    get filterButtonClass() {
        return 'wm-rail__filter';
    }

    /**
     * Does this signal belong in the given slice? Dismissed is the odd
     * one out: it is the only filter that shows dismissed cards, and
     * every other filter hides them.
     */
    _passesStatus(signal, filterId, term) {
        const isDismissed =
            SIGNAL_STATUS[signal.id] === 'dismissed' ||
            this._dismissedIds.includes(signal.id);
        if (filterId === 'dismissed') {
            if (!isDismissed) return false;
        } else {
            if (isDismissed) return false;
            if (filterId !== 'all' && SIGNAL_STATUS[signal.id] !== filterId) {
                return false;
            }
        }
        return (
            !term ||
            signal.title.toLowerCase().includes(term) ||
            signal.summary.toLowerCase().includes(term)
        );
    }

    get hasVisibleSignals() {
        return this.filteredSignals.length > 0;
    }

    get emptyRailLabel() {
        const filter = STATUS_FILTERS.find((f) => f.id === this._statusFilter);
        return this._statusFilter === 'dismissed'
            ? 'Nothing dismissed.'
            : `No ${filter?.label.toLowerCase() ?? ''} signals match.`;
    }

    get filteredSignals() {
        const term = this._searchTerm.trim().toLowerCase();
        return this.signals
            .filter(
                (signal) =>
                    // Cards mid-collapse are not yet in `_dismissedIds`,
                    // so they stay put and finish their animation.
                    this._dismissingIds.includes(signal.id) ||
                    this._passesStatus(signal, this._statusFilter, term)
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
                // convCount is the total-conversation count for this signal,
                // read from SIGNAL_FACTS so it stays consistent with the
                // arrivals card KPI and "View all N" label.
                const facts = SIGNAL_FACTS[signal.id] || {};
                const convCount = facts.totalConversations ?? signal.kpiValue ?? '';
                const convCountLabel = convCount !== ''
                    ? `${convCount} conversations`
                    : '';
                const stateModifier =
                    (isSelected ? ' wm-signal-card_selected' : '') +
                    (hasDueDate ? ' wm-signal-card_scheduled' : '');
                const wrapperClass =
                    'wm-signal-list__item' +
                    (isDismissing ? ' wm-signal-list__item_dismissing' : '');
                // Fields only used by the 3 rail-card layout options below.
                const categorySlug = SIGNAL_CATEGORY[signal.id] || 'general';
                const categoryTitle =
                    categorySlug.charAt(0).toUpperCase() + categorySlug.slice(1);
                const startedCapLabel =
                    startedDays > 0 ? `Started ${startedDays} days ago` : '';
                const badgeTone = _countBadgeToneFrom(signal.iconAccent);
                return {
                    ...signal,
                    convCount,
                    convCountLabel,
                    startedLabel,
                    hasDueDate,
                    dueLabel: hasDueDate ? `Due in ${timing.dueDays}d` : '',
                    hasCloseButton: !hasDueDate,
                    itemClass: `wm-signal-card${stateModifier}`,
                    itemWrapperClass: wrapperClass,
                    categorySlug,
                    categoryTitle,
                    startedCapLabel,
                    countBadgeClass: `wm-signal-card__count-badge wm-signal-card__count-badge_${badgeTone}`,
                    // "compliance · Started 48 days ago" (v1 / v3)
                    // Use categoryTitle (Title-Case) not categorySlug so
                    // the meta line reads "Personalization · Started 14
                    // days ago" instead of "personalization · Started …".
                    metaLineCap: [categoryTitle, startedCapLabel]
                        .filter(Boolean)
                        .join(' · '),
                    // "47 conversations · Started 48 days ago" (v2)
                    metaLineConv: [convCountLabel, startedCapLabel]
                        .filter(Boolean)
                        .join(' · ')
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

    /**
     * Filter menu selection. Switching slices can strand the selection
     * on a signal that is no longer in the list, so selection follows
     * the filter down to whatever is now at the top.
     */
    handleStatusFilter(event) {
        const id = event.detail?.value;
        if (!id || id === this._statusFilter) return;
        this._statusFilter = id;

        const visible = this.filteredSignals;
        if (visible.length && !visible.some((s) => s.id === this._selectedId)) {
            this._selectedId = visible[0].id;
            this._renderedSignalId = null; // force re-render of viz
            this._completedActionIndices = new Set();
            this._convIndex = 0;
        }
    }

    get selected() {
        return this.signals.find((s) => s.id === this._selectedId) ?? this.signals[0];
    }

    // ── Fix tracker ───────────────────────────────────────────────────
    //
    // A fixed signal is a different question from an active one. Nobody
    // needs the arrivals chart, the outcomes Sankey or the trigger
    // Fixed signals keep Featured Mentions, Conversation Outcomes and
    // Trigger Breakdown under the Fix Tracker. Metrics and What Reps Said
    // stay gated behind isNotFixedSelected.

    get isFixedSelected() {
        return Boolean(this.selected?.fix);
    }

    /** Gates the active-only metrics grid and What Reps Said accordion. */
    get isNotFixedSelected() {
        return !this.isFixedSelected;
    }

    get isFixedArrivals() {
        return this.isDetailArrivals && !this.isFixedSelected;
    }

    /** Applied-fixes timeline in the fixed rail. Parked. */
    showFixProgress = false;

    /** "Updated ..." strip at the foot of the fixed rail. Parked. */
    showFixMeta = false;

    /** Verdict / before / after tile row above the fix chart. Parked. */
    showFixStats = false;

    /**
     * Volume either side of the fix, one panel for conversations and one
     * for arrivals. Sits above the verdict because "how much came through"
     * is the question you ask before "did the rate move".
     */
    get fixTrendPanels() {
        const fix = this.selected?.fix;
        if (!fix?.trend) {
            return [];
        }
        return [
            this._trendPanel('conv', 'Total Conversations', fix.trend.conversations),
            this._trendPanel('arr', 'Arrivals', fix.trend.arrivals)
        ];
    }

    /**
     * One comparison: the two figures, their deltas, and a single bar split
     * between them. Fewer signals is the good direction, so a fall is green
     * and a climb is red on both halves.
     */
    _trendPanel(key, label, data) {
        const unit = data.unit ?? '';
        const total = data.before + data.after || 1;
        const beforePct = Math.round((data.before / total) * 100);
        const delta = Math.round(((data.after - data.before) / data.before) * 100);
        const deltaClass = (value) =>
            'wm-trend__delta ' +
            (value > 0 ? 'wm-trend__delta_bad' : 'wm-trend__delta_good');

        return {
            key,
            label,
            beforeValue: `${data.before}${unit}`,
            afterValue: `${data.after}${unit}`,
            beforeDelta: `${data.beforeDelta > 0 ? '+' : ''}${data.beforeDelta}%`,
            beforeDeltaClass: deltaClass(data.beforeDelta),
            afterDelta: `${delta > 0 ? '+' : ''}${delta}%`,
            afterDeltaClass: deltaClass(delta),
            beforeBarStyle: `width: ${beforePct}%;`,
            afterBarStyle: `width: ${100 - beforePct}%;`
        };
    }

    /**
     * Fix tracker payload for the selected signal: the two window rates
     * and their delta, the daily series each side of the ship date, the
     * changes that were applied, and the log.
     *
     * The delta compares the two 30-day windows, which is exactly what
     * its label claims and nothing more. It can point the opposite way
     * from the verdict: Max Length averages lower than before the fix
     * while still climbing back, so it reads as down 20% and Regressed
     * at the same time. `chartNote` carries that explanation.
     */
    get selectedFix() {
        const fix = this.selected?.fix;
        if (!fix) return null;

        const before = _fixSeries(fix.series.before, 0x5eed);
        const after = _fixSeries(fix.series.after, 0xc0ffee);

        const delta = Math.round(
            ((fix.afterRate - fix.beforeRate) / fix.beforeRate) * 100
        );
        const isDown = delta < 0;
        const isImproving = fix.verdict === 'Improving';

        return {
            ...fix,
            verdictClass:
                'wm-fix-verdict ' +
                (isImproving ? 'wm-fix-verdict_good' : 'wm-fix-verdict_bad'),
            verdictTextClass:
                'wm-fix-stat__value wm-fix-stat__value_' +
                (isImproving ? 'good' : 'bad'),
            beforeLabel: fix.beforeRate.toFixed(1),
            afterLabel: fix.afterRate.toFixed(1),
            deltaLabel: `${isDown ? '▼' : '▲'}${Math.abs(delta)}%`,
            deltaClass:
                'wm-fix-stat__delta ' +
                (isDown ? 'wm-fix-stat__delta_good' : 'wm-fix-stat__delta_bad'),
            // Daily rates for the Chart.js line chart, one window either
            // side of the ship date. Rounded because the tooltip reads them
            // back to one decimal.
            chartBefore: before.map((v) => Math.round(v * 100) / 100),
            chartAfter: after.map((v) => Math.round(v * 100) / 100),
            // Timeline of what was applied. All complete by definition, so
            // there is no active or upcoming state to work out.
            steps: (fix.applied ?? []).map((step, i) => ({
                key: step.key,
                label: step.title,
                assistiveText: `Step ${i + 1} - Completed`
            })),
            // The right-hand KPI value is green by default because on an
            // active signal it is a projection of things going well. On a
            // regressed cluster it is instead where things actually stand,
            // so it has to carry the opposite colour.
            kpisClass: 'wm-actions-kpis' + (isImproving ? '' : ' wm-actions-kpis_bad'),
            // Sits where "High Priority" sits on an active signal, and
            // carries the same job: one word on whether this still needs
            // someone.
            trackerState: isImproving ? 'Monitoring' : 'Needs attention',
            trackerStateClass:
                'wm-actions__meta-priority' +
                (isImproving ? ' wm-actions__meta-priority_calm' : ''),
            // Closes out the problem description above it. A cluster that
            // came back says so here rather than reading as settled.
            fixedOnLabel: isImproving
                ? `Fixed on ${fix.shippedOn}`
                : `Fixed on ${fix.shippedOn}, then regressed`,
            fixedOnClass:
                'wm-actions__fixed-on' +
                (isImproving ? '' : ' wm-actions__fixed-on_bad'),
            fixedOnIcon: isImproving ? 'utility:success' : 'utility:warning',
            headerSub: `Fixed ${fix.shippedOn} · ${fix.conversationsAtFix} conversations at time of fix · Fix Tracker view`,
            ...this._fixHistory(fix)
        };
    }

    /**
     * The trail of what was done to this cluster, newest first, and the
     * signals each step also touched.
     *
     * A related signal is only a link when it is still in the catalog.
     * Historical ones that have since been retired stay as plain text
     * rather than becoming a dead click target.
     */
    _fixHistory(fix) {
        const entries = fix.history ?? [];
        return {
            hasHistory: entries.length > 0,
            historyMeta:
                entries.length > 0
                    ? `${entries.length} actions · last ${entries[0].takenOn}`
                    : '',
            history: entries.map((entry) => ({
                ...entry,
                byLabel:
                    entry.by === 'Auto'
                        ? 'Applied automatically'
                        : `Applied by ${entry.by}`,
                // "Also touched" is parked for now. Flip this back to
                // `entry.related.length > 0` to bring the chips back; the
                // data and the markup below are both still in place.
                hasRelated: false,
                related: entry.related.map((rel) => {
                    const target = SIGNALS.find((s) => s.id === rel.id);
                    const facts = SIGNAL_FACTS[rel.id] || {};
                    const count = facts.totalConversations;
                    return {
                        ...rel,
                        isLive: Boolean(target),
                        countLabel: count ? ` · ${count}` : ''
                    };
                })
            }))
        };
    }

    /**
     * Cross-link from a fix-log entry to a signal it also touched.
     * Clears the status slice first: the target is usually Active or
     * Emerging, and jumping to it while the rail is filtered to Fixed
     * would select a card the rail cannot show.
     */
    handleRelatedSignal(event) {
        this._statusFilter = 'all';
        this.handleSelectSignal(event);
    }

    handleReopenFix() {
        this.dispatchEvent(
            new CustomEvent('reopensignal', {
                detail: { id: this.selected.id },
                bubbles: true,
                composed: true
            })
        );
    }

    handleRollBackFix() {
        this.dispatchEvent(
            new CustomEvent('rollbackfix', {
                detail: { id: this.selected.id },
                bubbles: true,
                composed: true
            })
        );
    }


    /**
     * Conversations shaped for the Conversations card. Each source
     * signal has `[{ key, name, meta, preview }]`; we enrich each item
     * with:
     *   - `initials` derived from the name (2 letters)
     *   - `avatarClass` cycling through a small palette so cards read
     *     as distinct-people at a glance
     *   - `time` (fake but stable per key) — mirrors the "6 years · 47m"
     *     dual-tenure/recency label from the reference design
     *   - `domain` (fake but stable per key) — the company URL that
     *     lives under the quote as a small link with a green dot
     * Fields are only synthesized when the source data doesn't already
     * carry them, so any hand-authored value overrides the fallback.
     */
    get selectedConversations() {
        const rows = this.selected.conversations || [];
        const isFixed = this.isFixedSelected;
        return rows.map((c, i) => {
            const initials = c.initials || _initialsFor(c.name);
            const paletteIdx =
                Math.abs(_hashString(c.key || c.name || '')) %
                CONV_AVATAR_PALETTE.length;
            const domain =
                c.domain || _domainFromMeta(c.meta) || 'salesforce.com';
            const emailLocal = (c.name || 'contact')
                .toLowerCase()
                .replace(/[.,]/g, '')
                .split(/\s+/)
                .filter(Boolean)
                .join('.')
                .slice(0, 24);
            return {
                ...c,
                initials,
                avatarClass: `wm-conv__avatar ${CONV_AVATAR_PALETTE[paletteIdx]}`,
                time: c.time || CONV_FAKE_TIMES[i % CONV_FAKE_TIMES.length],
                domain,
                email: c.email || `${emailLocal}@${domain}`,
                // A fixed cluster shows the phrase that got flagged next to
                // what the agent writes now. Active signals have no "after"
                // yet, so they keep the single quote.
                hasBeforeAfter: Boolean(isFixed && c.afterPreview)
            };
        });
    }

    // Currently-shown conversation cursor. Reset on signal switch so
    // the pager doesn't run past the end when the new signal has fewer
    // sample conversations.
    _convIndex = 0;

    get currentConversation() {
        const list = this.selectedConversations;
        if (!list.length) return {};
        const clamped = Math.min(
            Math.max(this._convIndex, 0),
            list.length - 1
        );
        return list[clamped];
    }

    get selectedConversationsSampleCount() {
        return (this.selected.conversations || []).length;
    }

    get convPaginationLabel() {
        return `${this._convIndex + 1} of ${this.selectedConversationsSampleCount}`;
    }

    get isFirstConversation() {
        return this._convIndex <= 0;
    }
    get isLastConversation() {
        return this._convIndex >= this.selectedConversationsSampleCount - 1;
    }

    handlePrevConversation() {
        if (this._convIndex > 0) this._convIndex -= 1;
    }
    handleNextConversation() {
        if (this._convIndex < this.selectedConversationsSampleCount - 1) {
            this._convIndex += 1;
        }
    }

    get selectedConversationsTotal() {
        const facts = SIGNAL_FACTS[this.selected.id] || {};
        const n = facts.totalConversations ?? (this.selected.conversations || []).length;
        return Number.isFinite(n) && n > 0 ? n : (this.selected.conversations || []).length;
    }

    get selectedConversationsViewAllLabel() {
        return `View all ${this.selectedConversationsTotal} Conversations`;
    }

    /** Opens the review-all-conversations modal — full 2-pane review
     * surface with search + sortable list on the left and session-log /
     * email detail on the right. Modal owns its own mock data; we just
     * hand it the current signal's total-count so its "Displaying N of
     * M" label reads correctly. */
    handleViewAllConversations(event) {
        event?.preventDefault();
        ReviewConversationsModal.open({
            size: 'medium',
            label: 'View Conversations',
            totalCount: this.selectedConversationsTotal
        });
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

        // Shape the channel-mix array into icon+count parts. The "·" divider
        // is ALWAYS rendered (last one hidden via a class) so every for:each
        // iteration emits a fixed set of keyed elements — a conditional
        // separator inside the loop breaks LWC's keyed-list reconciler on
        // signal switch (removeChild-on-wrong-node crash). Same rationale as
        // the arrivals segbar separators in selectedArrivalsSummary.
        const channelParts = (facts.channelMix || []).map((c, i, arr) => ({
            key: `${id}-ch-${i}`,
            sepKey: `${id}-ch-${i}-sep`,
            channel: c.channel,
            iconName: CHANNEL_ICON[c.channel] || 'utility:record',
            altText: c.channel,
            count: c.count,
            sepClass: i < arr.length - 1
                ? 'wm-channel-part__sep'
                : 'wm-channel-part__sep wm-channel-part__sep_hidden'
        }));

        // Keys are namespaced by signal id (not bare 'oldest' / 'channels' /
        // etc.) so switching signals forces LWC to fully tear down and
        // rebuild this row instead of patching the old one in place. A
        // static key here previously let stale nested channel-icon chips
        // from the prior signal linger alongside the new ones.
        const metrics = [
            { key: `${id}-oldest`,   label: 'Oldest signal', value: oldestValue,                       badge: 'warm' },
            { key: `${id}-rate`,     label: 'Arrival rate',  value: facts.arrivalRate || '< 1 / day',   badge: 'outline' },
            { key: `${id}-channels`, label: 'Channel mix',   value: 'N/A', parts: channelParts,           badge: 'outline' },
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
     * Arrivals summary card — a 3-column strip at the top of the middle
     * pane: big conversation-count callout, a small "last N days" bar
     * chart, and a channel-mix segmented bar + legend. Matches the
     * reference mock ("47 / ~4 per day · started 19d ago" + arrivals
     * sparkline + channel-mix stacked bar).
     *
     * The bar chart's daily series is synthesized (no real per-day
     * telemetry exists in this prototype's data) via a seeded PRNG keyed
     * on the signal id, so it's stable across re-renders/signal switches
     * rather than reshuffling every time.
     */
    get selectedArrivalsSummary() {
        const id = this.selected.id;
        const timing = SIGNAL_TIMING[id] || {};
        const facts = SIGNAL_FACTS[id] || {};
        const days = Math.min(Math.max(timing.startedDays || 14, 7), 21);
        const avgPerDay = _parseArrivalRate(facts.arrivalRate);
        const series = _buildArrivalSeries(id, days, avgPerDay);
        const maxValue = Math.max(...series, 1);

        const bars = series.map((value, i) => {
            const heightPct = Math.max(6, Math.round((value / maxValue) * 100));
            const isPeak = value === maxValue;
            return {
                key: `${id}-arr-${i}`,
                heightPct,
                style: `height: ${heightPct}%;`,
                barClass: `wm-arrivals-bar${isPeak ? ' wm-arrivals-bar_peak' : ''}`
            };
        });

        const channelMix = facts.channelMix || [];
        const channelTotal = channelMix.reduce((sum, c) => sum + c.count, 0);
        // Build segments in natural order, then reverse so the DOM renders
        // last channel first (SMS/lightest on the left, Email/darkest on the right).
        // z-index ensures earlier segments overlap later ones when margins overlap.
        const n = channelMix.length;
        const segments = channelMix.map((c, i) => {
            const widthPct = channelTotal > 0
                ? Math.round((c.count / channelTotal) * 100)
                : 0;
            const colorKey = ARRIVALS_TONE_PALETTE[i % ARRIVALS_TONE_PALETTE.length];
            const segZ = n - i;
            return {
                key: `${id}-seg-${i}`,
                sepKey: `${id}-sep-${i}`,
                style: `width: ${widthPct}%; z-index: ${segZ};`,
                sepStyle: `z-index: ${segZ + 1};`,
                segClass: `wm-arrivals-seg wm-arrivals-seg_${colorKey}${i !== 0 ? ' wm-arrivals-seg_no-left-round' : ''}`,
                sepClass: 'wm-arrivals-seg-sep'
            };
        }).reverse();
        // After reverse, last item in DOM is tone1 (Email) — hide its trailing
        // separator. The separator span is ALWAYS rendered (never conditional)
        // so every for:each iteration emits a fixed number of keyed elements —
        // a variable-shape iteration breaks LWC's keyed-list reconciler on
        // signal switch (removeChild-on-wrong-node crash). We hide instead.
        if (segments.length > 0) {
            const last = segments[segments.length - 1];
            segments[segments.length - 1] = {
                ...last,
                sepClass: 'wm-arrivals-seg-sep wm-arrivals-seg-sep_hidden'
            };
        }
        const legendItems = channelMix.map((c, i) => {
            const colorKey = ARRIVALS_TONE_PALETTE[i % ARRIVALS_TONE_PALETTE.length];
            return {
                key: `${id}-leg-${i}`,
                dotClass: `wm-arrivals-dot wm-arrivals-dot_${colorKey}`,
                label: ['sms', 'mms'].includes(c.channel.toLowerCase()) ? c.channel.toUpperCase() : c.channel.charAt(0).toUpperCase() + c.channel.slice(1),
                count: c.count
            };
        });

        return {
            arrivalRateLabel: facts.arrivalRate || '< 1 / day',
            startedLabel: timing.startedDays
                ? `Started ${timing.startedDays} days ago`
                : '',
            peakLabel: `Peak ${maxValue}/day · Last ${days} days`,
            bars,
            hasChannelMix: channelMix.length > 0,
            segments,
            legendItems
        };
    }

    /**
     * Trigger breakdown card shown under the metrics grid. Signal-authored
     * rows take precedence, with DEFAULT_TRIGGER_BREAKDOWNS filling every
     * remaining signal. Each row: monospace trigger phrase + a thin
     * proportional bar underneath it + a bold right-aligned count.
     * `barWidthPct` is each row's count relative to the row with the
     * highest count in the same list (so the biggest bar always reaches
     * 100%, matching the reference card).
     */
    get selectedTriggerBreakdown() {
        const rows =
            this.selected.triggerBreakdown ??
            DEFAULT_TRIGGER_BREAKDOWNS[this.selected.id] ??
            [];
        const maxCount = Math.max(...rows.map((t) => t.count), 1);
        return rows.map((t, i) => {
            const blockRate = t.blockRate ?? 0;
            const blockPct = Math.round(blockRate * 100);
            // Severity buckets used by A2 tint + E1 columns. Threshold at
            // 40% block-rate = "high"; 15–40 = "medium"; <15 = "low".
            const severity =
                blockRate >= 0.4 ? 'high' :
                blockRate >= 0.15 ? 'medium' : 'low';
            const widthPct = Math.round((t.count / maxCount) * 100);
            return {
                key: `${this.selected.id}-tr-${i}`,
                triggerLabel: t.trigger,
                count: t.count,
                blockRate,
                blockPct,
                blockLabel: `${blockPct}% blocked`,
                severity,
                severityClass: `wm-trigger-severity_${severity}`,
                // C1 legacy bar (used by the 'list' view)
                barStyle: `width: ${widthPct}%;`,
                // C2 combined-bar variant: outer bar width = count share,
                // inner pink fill width = blockPct of that outer bar.
                combinedBarStyle: `width: ${widthPct}%;`,
                combinedBarFillStyle: `width: ${blockPct}%;`
            };
        });
    }

    get hasTriggerBreakdown() {
        return this.selectedTriggerBreakdown.length > 0;
    }

    // ── Trigger view mode toggle (List / Treemap / Combined bar /
    // Buckets). Small segmented control in the card header lets you flip
    // between the four visual treatments in place.
    _triggerViewMode = 'treemap';

    get triggerViewButtons() {
        const opts = [
            { id: 'list',    label: 'List' },
            { id: 'combo',   label: 'Bars' },
            { id: 'treemap', label: 'Treemap' },
            { id: 'buckets', label: 'Buckets' }
        ];
        return opts.map((o) => ({
            ...o,
            className:
                o.id === this._triggerViewMode
                    ? 'wm-trigger-viewbtn wm-trigger-viewbtn_active'
                    : 'wm-trigger-viewbtn'
        }));
    }
    get isTriggerViewList()    { return this._triggerViewMode === 'list'; }
    get isTriggerViewCombo()   { return this._triggerViewMode === 'combo'; }
    get isTriggerViewTreemap() { return this._triggerViewMode === 'treemap'; }
    get isTriggerViewBuckets() { return this._triggerViewMode === 'buckets'; }

    handleTriggerViewChange(event) {
        const id = event.currentTarget.dataset.view;
        if (!id || id === this._triggerViewMode) return;
        this._triggerViewMode = id;
        // Reset the tree render so it re-lays out on next tick.
        this._renderedTriggerMode = null;
    }

    // E1 — severity-bucketed columns (high / medium / low). Buckets are
    // computed off the same severity classification as the treemap tint.
    get selectedTriggerBuckets() {
        const rows = this.selectedTriggerBreakdown;
        const bucket = (sev, label, sub) => {
            const items = rows.filter((r) => r.severity === sev);
            const totalConvs = items.reduce((s, r) => s + r.count, 0);
            return {
                key: sev,
                label,
                sub,
                items,
                phraseCountLabel: `${items.length} ${items.length === 1 ? 'phrase' : 'phrases'}`,
                convsLabel: `${totalConvs} ${totalConvs === 1 ? 'conversation' : 'conversations'}`,
                hasItems: items.length > 0
            };
        };
        return [
            bucket('high',   'High',     'block rate ≥ 40%'),
            bucket('medium', 'Moderate', 'block rate 15–40%'),
            bucket('low',    'Rare',     'block rate < 15%')
        ];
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
        // TODO: re-enable — "What Reps Said" accordion hidden for now.
        return false;
    }

    // ── Accordion state getters + toggle handlers ─────────────────
    get isRepsAccordionOpen() {
        return this._repsAccordionOpen;
    }

    get repsAccordionIcon() {
        return this._repsAccordionOpen
            ? 'utility:chevrondown'
            : 'utility:chevronright';
    }

    handleToggleRepsAccordion() {
        this._repsAccordionOpen = !this._repsAccordionOpen;
    }

    // Ported from bea's wallboard.html `renderMitigatingSteps()` /
    // `navigation-steps-container wb-mitigating-steps`, but decoupled from
    // any specific action card: any action button can be taken in any
    // order (nothing is disabled while waiting its "turn"), and the
    // stepper just reflects HOW MANY actions have been taken so far — the
    // 1st action taken (regardless of which card) fills the 1st marker,
    // the 2nd fills the 2nd, and so on. `_completedActionIndices` is the
    // set of action indices whose OWN button has been clicked; only that
    // specific card locks once it's done.
    _completedActionIndices = new Set();

    /**
     * Step items for the `navigation-steps-container` nav. The stepper's
     * progress is purely a count (`_completedActionIndices.size`) — it
     * doesn't matter WHICH cards were completed, only how many, so the
     * markers fill left-to-right in taken-order rather than card-order.
     */
    get selectedActionSteps() {
        const actions = this.selected.actions ?? [];
        const completedCount = this._completedActionIndices.size;
        return actions.map((action, i) => {
            const isCompleted = i < completedCount;
            const isActive = i === completedCount;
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
     * where `lastCompleted + 1` is the count of taken actions so far.
     */
    get stepProgressStyle() {
        const total = (this.selected.actions ?? []).length;
        const completedCount = this._completedActionIndices.size;
        let scale = 0;
        if (completedCount > 0) {
            scale = total <= 1 ? 1 : Math.min(completedCount / (total - 1), 1);
        }
        return `--step-progress-scale: ${scale};`;
    }

    /**
     * Action cards below the progress indicator. Every card's button is
     * always clickable — there's no "wait your turn" gating. Once a
     * card's OWN button is clicked it locks (shows a checkmark +
     * "Completed" and disables itself); the other cards are unaffected
     * and stay clickable in any order.
     */
    get selectedActionCards() {
        const actions = this.selected.actions ?? [];
        return actions.map((action, i) => {
            const isCompleted = this._completedActionIndices.has(i);
            return {
                ...action,
                index: i,
                isCompleted,
                isDisabled: isCompleted,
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
     * Clicking a mitigating action's button marks THAT card complete —
     * any card can be clicked, in any order. The stepper just grows by
     * one each time (see `selectedActionSteps`), independent of which
     * card triggered it. Re-clicking an already-completed card's button
     * is a no-op (its button is also disabled in the template, so this
     * is belt-and-suspenders against a stale/duplicate click).
     */
    async handleAdvanceAction(event) {
        const idx = Number(event.currentTarget.dataset.index);
        if (Number.isNaN(idx) || this._completedActionIndices.has(idx)) return;

        const action = (this.selected.actions ?? [])[idx];
        if (!action) return;

        // Actions that are a single switch rather than a tuning decision
        // carry `modal: 'none'` and complete on click.
        if (action.modal === 'none') {
            this._completedActionIndices = new Set([
                ...this._completedActionIndices,
                idx
            ]);
            return;
        }

        // Some actions are document work rather than agent tuning. Those
        // carry `modal: 'knowledge'` and open the knowledge-base overlay;
        // uploading there is what marks the card complete.
        if (action.modal === 'knowledge') {
            const uploaded = await UpdateKnowledgeModal.open({
                size: 'small',
                label: action.modalLabel || 'Update Agent Knowledge',
                documents: action.documents
            });
            if (uploaded !== 'save') return;
            this._completedActionIndices = new Set([
                ...this._completedActionIndices,
                idx
            ]);
            return;
        }

        // Open the tune-action modal with the action name as the title.
        // The primary CTA reads "Save and {ButtonLabel}" (e.g. "Save and
        // Update") so it mirrors the source action card's verb, then we
        // only mark the action complete if the user actually saves.
        const cta = action.buttonLabel
            ? `Save and ${action.buttonLabel}`
            : 'Save and Update';
        const result = await TuneActionModal.open({
            size: 'medium',
            label: action.title,
            actionBody: action.body || '',
            ctaLabel: cta,
            agentLabel: this.agentLabel,
            totalCount: this.selectedConversationsTotal
        });
        if (result !== 'save') return;

        // Reassign (not mutate) so the reactive getters above re-run.
        const next = new Set(this._completedActionIndices);
        next.add(idx);
        this._completedActionIndices = next;
    }

    handleSelectSignal(event) {
        const target = event.currentTarget;
        const id = target?.dataset?.id;
        if (!id) return;
        this._selectedId = id;
        this._renderedSignalId = null; // force re-render of viz
        // Reset the mitigating-actions progress so switching signals
        // doesn't carry over a previous signal's completed steps.
        this._completedActionIndices = new Set();
        // Reset the Conversations card pager to the first item.
        this._convIndex = 0;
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
        // Prefer the per-signal 5-column narrative graph when a narrative
        // is defined; fall back to the legacy SANKEY_GRAPHS entry for
        // any signals that don't have narrative metadata yet (or the
        // legacy competitor-pricing dataset used by the modal's insight
        // banner).
        const narrative = SIGNAL_NARRATIVES[this._selectedId];
        const narrativeGraph = narrative
            ? _buildSignalNarrative(narrative)
            : null;
        const fallbackGraph =
            narrativeGraph ?? SANKEY_GRAPHS[this._selectedId] ?? null;
        SankeyModal.open({
            size: 'medium',
            label: 'Conversation Outcomes',
            signalId: this._selectedId,
            fallbackGraph,
            insight: SIGNAL_INSIGHTS[this._selectedId] || null
        });
    }

    // ── Visualization rendering ─────────────────────────────────────────

    connectedCallback() {
        this._handleKeyDown = (e) => {
            if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) {
                e.preventDefault();
                this._openSettingsModal();
            }
        };
        window.addEventListener('keydown', this._handleKeyDown);
    }

    renderedCallback() {
        // Each d3 render is wrapped so a throw in one visualization can't
        // halt the whole reactive lifecycle. Before this guard, an
        // exception here poisoned LWC's render cycle — template bindings
        // (e.g. the Arrivals KPI value) updated on the first signal switch
        // and then froze on every switch afterward. Errors are logged so a
        // genuine d3 failure is still surfaced during development.
        if (this._renderedSignalId !== this._selectedId) {
            this._renderedSignalId = this._selectedId;
            try {
                this._renderSankey();
            } catch (e) {
                // eslint-disable-next-line no-console
                console.error('workmodeView: _renderSankey failed', e);
            }
            try {
                this._renderCloud();
            } catch (e) {
                // eslint-disable-next-line no-console
                console.error('workmodeView: _renderCloud failed', e);
            }
            // Force treemap re-render when the signal changes.
            this._renderedTriggerMode = null;
        }
        // Trigger treemap — re-run whenever the view switches to
        // 'treemap' or the selected signal changes. Cheap (only ~5
        // rectangles) so no debouncing needed.
        if (
            this._triggerViewMode === 'treemap' &&
            this._renderedTriggerMode !== `${this._selectedId}|treemap`
        ) {
            try {
                this._renderTriggerTreemap();
            } catch (e) {
                // eslint-disable-next-line no-console
                console.error('workmodeView: _renderTriggerTreemap failed', e);
            }
            this._renderedTriggerMode = `${this._selectedId}|treemap`;
        }
        // One-shot ResizeObserver on the compact Conversation Outcomes
        // SVG so its labels stay at ~12px display size when the card
        // width changes. Sankey text is expressed in SVG user units
        // (viewBox = 780×260), so without this the font would scale
        // proportionally with the container.
        this._attachSankeyResizeObserver();
    }

    _attachSankeyResizeObserver() {
        if (this._sankeyResizeObserver) return; // already attached
        if (typeof ResizeObserver === 'undefined') return; // guard
        const svgEl = this.template.querySelector('svg.wm-sankey');
        if (!svgEl) return;
        this._sankeyResizeObserver = new ResizeObserver(() => {
            // Only re-render if the last-measured width has actually
            // changed. Debounced via requestAnimationFrame to coalesce
            // burst resize events (dev-tools toggle, window drag).
            const now = svgEl.clientWidth;
            if (now === this._lastSankeyWidth) return;
            this._lastSankeyWidth = now;
            if (this._sankeyResizeFrame) {
                cancelAnimationFrame(this._sankeyResizeFrame);
            }
            this._sankeyResizeFrame = requestAnimationFrame(() => {
                this._renderSankey();
            });
        });
        this._sankeyResizeObserver.observe(svgEl);
    }

    disconnectedCallback() {
        if (this._cloudLayout && typeof this._cloudLayout.stop === 'function') {
            this._cloudLayout.stop();
        }
        window.removeEventListener('keydown', this._handleKeyDown);
        if (this._sankeyResizeObserver) {
            this._sankeyResizeObserver.disconnect();
            this._sankeyResizeObserver = null;
        }
        if (this._sankeyResizeFrame) {
            cancelAnimationFrame(this._sankeyResizeFrame);
            this._sankeyResizeFrame = null;
        }
    }

    async _openSettingsModal() {
        const result = await WorkmodeSettingsModal.open({
            size: 'small',
            label: 'View Settings',
            detailVariant: this._detailVariant,
            triggerViewMode: this._triggerViewMode
        });
        if (!result) return;
        // Apply any settings the user changed. If they flipped the
        // Trigger view, also invalidate the cached treemap render so
        // renderedCallback re-runs when the mode is 'treemap'.
        if (result.detailVariant) {
            this._detailVariant = result.detailVariant;
        }
        if (
            result.triggerViewMode &&
            result.triggerViewMode !== this._triggerViewMode
        ) {
            this._triggerViewMode = result.triggerViewMode;
            this._renderedTriggerMode = null;
        }
    }

    /**
     * Compact Conversation Outcomes Sankey — silent (no labels) view.
     *
     *  - Per-signal graph is normalized so every terminal ends at one of the
     *    four canonical outcomes (Auto-blocked / Sent with warning /
     *    Escalated to human / Ignored). For dense signals (competitor-pricing)
     *    the mini graph is still filtered to negative-target paths + one
     *    upstream hop before normalization to keep the many-to-few silhouette.
     *  - Ribbons are colored by their destination outcome (pink to Auto-blocked,
     *    amber to warning, teal to escalated, gray to ignored).
     *  - No labels render on the SVG. Hovering a ribbon or node reveals a
     *    floating tooltip with the outcome + count + the pipeline path that
     *    led there — matches "shared outcome vocabulary with per-signal
     *    story available on demand."
     */
    _renderSankey() {
        const svgEl = this.template.querySelector('svg.wm-sankey');
        if (!svgEl) return;

        // Prefer the per-signal 5-column narrative (same one the modal
        // uses) so the compact card and the expanded modal tell the same
        // story — trigger topic → sub-topic → trigger reason → canonical
        // action → business outcome. Fall back to the legacy SANKEY_GRAPHS
        // entry (mini graph with wallboard-style negative-target filter)
        // only if a signal has no narrative metadata yet.
        const narrative = SIGNAL_NARRATIVES[this._selectedId];
        const rawConfig = narrative ? null : SANKEY_GRAPHS[this._selectedId];
        if (!narrative && !rawConfig) return;

        const width = 780;
        const height = 260;
        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);

        let graph;
        if (narrative) {
            // Compact card only shows the last 3 columns of the full
            // 5-column narrative (trigger reason → canonical action →
            // business outcome). The full 5-column story stays in the
            // expanded modal. We trim by:
            //   1. keeping nodes with col >= 2
            //   2. dropping links whose source or target is now missing
            //   3. rebasing col numbers so d3-sankey's nodeAlign lays
            //      them out as cols 0/1/2 (otherwise it'd leave big
            //      empty space on the left where the trimmed cols were).
            const full = _buildSignalNarrative(narrative);
            const KEEP_FROM_COL = 2;
            const keptNames = new Set(
                full.nodes
                    .filter((n) => (n.col ?? 0) >= KEEP_FROM_COL)
                    .map((n) => n.name)
            );
            graph = {
                nodes: full.nodes
                    .filter((n) => keptNames.has(n.name))
                    .map((n) => ({ ...n, col: (n.col ?? 0) - KEEP_FROM_COL })),
                links: full.links.filter(
                    (l) => keptNames.has(l.source) && keptNames.has(l.target)
                ),
                alreadyCanonical: true
            };
        } else {
            // Step 1 — for dense legacy datasets, keep the wallboard-style
            // negative-target filter (many-to-few silhouette). Others use
            // their full mini graph as-is.
            let preNormalized;
            if (rawConfig.useNegativeFilter) {
                const redLinks = rawConfig.links.filter((l) =>
                    SANKEY_NEG_NODES.has(l.target)
                );
                const midNodes = new Set();
                redLinks.forEach((l) => {
                    midNodes.add(l.source);
                    midNodes.add(l.target);
                });
                const upLinks = rawConfig.links.filter(
                    (l) =>
                        midNodes.has(l.target) &&
                        !SANKEY_NEG_NODES.has(l.target)
                );
                upLinks.forEach((l) => midNodes.add(l.source));
                const allLinks = redLinks.concat(upLinks);
                const nodeNames = new Set();
                allLinks.forEach((l) => {
                    nodeNames.add(l.source);
                    nodeNames.add(l.target);
                });
                preNormalized = {
                    nodes: rawConfig.nodes.filter((n) =>
                        nodeNames.has(n.name)
                    ),
                    links: allLinks
                };
            } else {
                preNormalized = {
                    nodes: rawConfig.nodes,
                    links: rawConfig.links
                };
            }

            // Step 2 — normalize legacy terminals to canonical outcomes.
            graph = _normalizeGraphToCanonical(preNormalized);
        }

        // Node color: canonical if a canonical outcome, otherwise neutral
        // blue for intermediate pipeline steps.
        const nodeColor = (name) => {
            const meta = CANONICAL_OUTCOME_META[name];
            // Fallback = #0081FF (matches the canonical "Sent" color)
            // so intermediate pipeline nodes read as part of the same
            // blue palette instead of a competing cloud-blue tone.
            return meta ? meta.color : '#0081FF';
        };
        const isCanonical = (name) => Boolean(CANONICAL_OUTCOME_META[name]);

        const barW = 6;
        const layout = d3Sankey()
            .nodeId((d) => d.name)
            // Narrative graphs pre-assign `col` per node so d3-sankey
            // doesn't push leaves (Auto-blocked, Escalated to human) into
            // the last column with the business outcomes. Legacy graphs
            // fall back to sankeyJustify.
            .nodeAlign((d, n) =>
                Number.isFinite(d.col) ? d.col : sankeyJustify(d, n)
            )
            .nodeWidth(barW)
            .nodePadding(12)
            .extent([
                [1, 16],
                [width - 1, height - 16]
            ]);
        const graphOut = layout({
            nodes: graph.nodes.map((d) => ({ ...d })),
            links: graph.links.map((d) => ({ ...d }))
        });

        // Per-link gradient — colored by destination outcome, low-opacity so
        // the ambient view reads as texture until hovered.
        const defs = svg.append('defs');
        graphOut.links.forEach((d, i) => {
            const targetName =
                typeof d.target === 'object' ? d.target.name : d.target;
            const color = nodeColor(targetName);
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
                .attr('stop-opacity', 0.28);
        });

        // Links — silent (no labels ever), hover shows tooltip.
        const lp = svg
            .append('g')
            .attr('fill', 'none')
            .selectAll('path')
            .data(graphOut.links)
            .join('path')
            .attr('class', 'wm-sankey__link')
            .attr('d', sankeyLinkHorizontal())
            .attr('stroke', (d, i) => `url(#wm-sk-g-${i})`)
            .attr('stroke-width', (d) => Math.max(1, d.width))
            .attr('pointer-events', 'stroke')
            .attr('cursor', 'pointer');

        // Node bars — silent (no labels ever), hover shows tooltip.
        const nG = svg
            .append('g')
            .selectAll('g')
            .data(graphOut.nodes)
            .join('g')
            .attr('class', 'wm-sankey__node');

        nG.append('rect')
            .attr('x', (d) => d.x0)
            .attr('y', (d) => d.y0)
            .attr('width', barW)
            .attr('height', (d) => Math.max(1, d.y1 - d.y0))
            .attr('fill', (d) => nodeColor(d.name))
            .attr('rx', 2)
            .attr('opacity', 0.9);

        // End-state labels — canonical outcomes (Auto-blocked / Sent with
        // warning / Escalated to human / Ignored / Sent) always show their
        // name immediately LEFT of their bar (right-anchored) so the
        // reader's eye lands on the label first, then the bar.
        // % of Total for the compact-card labels — sum of the first
        // column's node values. Mirrors the modal so both views show the
        // same numbers.
        const minX0 = Math.min(...graphOut.nodes.map((n) => n.x0));
        const graphTotal = graphOut.nodes
            .filter((n) => n.x0 === minX0)
            .reduce((s, n) => s + (n.value || 0), 0);
        const pctOfGraph = (v) =>
            graphTotal > 0
                ? `(${((v / graphTotal) * 100).toFixed(1)}%)`
                : '';

        // Label every node in the compact 3-column view (trigger reason
        // → canonical action → business outcome). Classic Sankey
        // convention: leftmost column labels sit to the RIGHT of the
        // bar (into the free left margin), other columns' labels sit to
        // the LEFT of the bar (into the free right margin). Two-line
        // stack: name on top, % of total below in a lighter tone.
        //
        // Font-size is expressed in SVG user units, which scale with
        // the viewBox. To keep labels at a fixed display size regardless
        // of the SVG's rendered width, we compute the current SVG→pixel
        // ratio and scale the font-size in SVG units accordingly:
        //   fontSizeSvgUnits = desiredPixels * (viewBoxWidth / clientWidth)
        // So text always renders at ~12px / ~10px on-screen even if the
        // Conversation Outcomes card gets wider/narrower.
        const displayW = svgEl.clientWidth || width;
        const svgToPixel = width / displayW;
        const fs12 = 12 * svgToPixel; // primary node-name label
        const fs10 = 10 * svgToPixel; // secondary "(N%)" label
        // Row baselines also need to scale in SVG units so the two
        // stacked lines don't drift apart when the SVG shrinks.
        const rowGap = 12 * svgToPixel;
        const isLeftCol = (d) => (d.col ?? 0) === 0;
        const labelX = (d) => (isLeftCol(d) ? d.x1 + 6 : d.x0 - 6);
        const labelAnchor = (d) => (isLeftCol(d) ? 'start' : 'end');
        nG
            .append('text')
            .attr('x', labelX)
            .attr('y', (d) => (d.y0 + d.y1) / 2 - 1)
            .attr('dominant-baseline', 'alphabetic')
            .attr('text-anchor', labelAnchor)
            .attr('font-size', fs12)
            .attr('font-weight', 500)
            .attr('fill', '#1b1b1b')
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('pointer-events', 'none')
            .text((d) => d.name);
        nG
            .append('text')
            .attr('x', labelX)
            .attr('y', (d) => (d.y0 + d.y1) / 2 + rowGap)
            .attr('dominant-baseline', 'alphabetic')
            .attr('text-anchor', labelAnchor)
            .attr('font-size', fs10)
            .attr('font-weight', 400)
            .attr('fill', '#706e6b')
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('pointer-events', 'none')
            .text((d) => pctOfGraph(d.value));

        // Wider transparent hit rect over each node bar so hover doesn't
        // require pixel-perfect aim on the 6px bar.
        nG.append('rect')
            .attr('x', (d) => d.x0 - 6)
            .attr('y', (d) => d.y0 - 4)
            .attr('width', barW + 12)
            .attr('height', (d) => Math.max(1, d.y1 - d.y0) + 8)
            .attr('fill', 'transparent')
            .attr('cursor', 'pointer');

        // Hover tooltip — floating, position: fixed so it can escape the
        // card if it lands near the edge. HTML built inline for each event.
        const tooltip = this.template.querySelector('.wm-sankey__tooltip');
        const moveTooltip = (event) => {
            if (!tooltip) return;
            let x = event.clientX + 14;
            let y = event.clientY - 8;
            if (x + 260 > window.innerWidth) x = event.clientX - 270;
            if (y < 8) y = 8;
            tooltip.style.left = `${x}px`;
            tooltip.style.top = `${y}px`;
        };
        const showTooltip = (html) => {
            if (!tooltip) return;
            tooltip.innerHTML = html;
            tooltip.style.display = 'block';
        };
        const hideTooltip = () => {
            if (tooltip) tooltip.style.display = 'none';
        };

        // For any node, walk upstream to build the pipeline path(s) that
        // ended at it. Returns an array of "A → B → C" strings.
        const upstreamPaths = (targetNode, cap = 3) => {
            const paths = [];
            const walk = (node, trail) => {
                const parents = node.targetLinks || [];
                if (!parents.length) {
                    paths.push([node.name, ...trail]);
                    return;
                }
                parents
                    .slice()
                    .sort((a, b) => b.value - a.value)
                    .forEach((l) => {
                        walk(l.source, [node.name, ...trail]);
                    });
            };
            walk(targetNode, []);
            return paths.slice(0, cap).map((p) => p.join(' &rarr; '));
        };

        const outcomeHTML = (node) => {
            const swatch = `<span class="wm-sankey__tt-swatch" style="background:${nodeColor(node.name)}"></span>`;
            const paths = isCanonical(node.name) ? upstreamPaths(node) : [];
            const pathBlock = paths.length
                ? `<div class="wm-sankey__tt-paths">
                        <div class="wm-sankey__tt-paths-label">How we got here</div>
                        ${paths
                            .map(
                                (p) =>
                                    `<div class="wm-sankey__tt-path">${p}</div>`
                            )
                            .join('')}
                   </div>`
                : '';
            return `<div class="wm-sankey__tt-title">${swatch}${node.name}</div>
                    <div class="wm-sankey__tt-sub">${node.value} conversations</div>
                    ${pathBlock}`;
        };

        const linkHTML = (link) => {
            const src =
                typeof link.source === 'object' ? link.source.name : link.source;
            const tgt =
                typeof link.target === 'object' ? link.target.name : link.target;
            const swatch = `<span class="wm-sankey__tt-swatch" style="background:${nodeColor(tgt)}"></span>`;
            return `<div class="wm-sankey__tt-title">${swatch}${src} &rarr; ${tgt}</div>
                    <div class="wm-sankey__tt-sub">${link.value} conversations</div>`;
        };

        // ── Highlight / dim helpers — port of the modal's behavior so
        // hovering a node (or a link) traces the full path through the
        // diagram: ancestors + descendants stay full-opacity while
        // everything else fades. Uses d3-sankey's populated
        // `targetLinks` (incoming) / `sourceLinks` (outgoing) refs.
        const collectAncestors = (n) => {
            const nodes = new Set();
            const links = new Set();
            const walk = (x) => {
                if (nodes.has(x)) return;
                nodes.add(x);
                (x.targetLinks || []).forEach((l) => {
                    links.add(l);
                    walk(l.source);
                });
            };
            walk(n);
            return { nodes, links };
        };
        const collectDescendants = (n) => {
            const nodes = new Set();
            const links = new Set();
            const walk = (x) => {
                if (nodes.has(x)) return;
                nodes.add(x);
                (x.sourceLinks || []).forEach((l) => {
                    links.add(l);
                    walk(l.target);
                });
            };
            walk(n);
            return { nodes, links };
        };
        const applyHighlightForNode = (node) => {
            const up = collectAncestors(node);
            const down = collectDescendants(node);
            const activeNodes = new Set([...up.nodes, ...down.nodes]);
            const activeLinks = new Set([...up.links, ...down.links]);
            nG.classed('is-highlighted', (d) => activeNodes.has(d)).classed(
                'is-dimmed',
                (d) => !activeNodes.has(d)
            );
            lp.classed('is-highlighted', (d) => activeLinks.has(d)).classed(
                'is-dimmed',
                (d) => !activeLinks.has(d)
            );
        };
        const applyHighlightForLink = (link) => {
            const activeNodes = new Set([link.source, link.target]);
            nG.classed('is-highlighted', (d) => activeNodes.has(d)).classed(
                'is-dimmed',
                (d) => !activeNodes.has(d)
            );
            lp.classed('is-highlighted', (d) => d === link).classed(
                'is-dimmed',
                (d) => d !== link
            );
        };
        const clearHighlight = () => {
            nG.classed('is-highlighted', false).classed('is-dimmed', false);
            lp.classed('is-highlighted', false).classed('is-dimmed', false);
        };

        nG
            .on('mouseenter', function (event, d) {
                applyHighlightForNode(d);
                showTooltip(outcomeHTML(d));
                moveTooltip(event);
            })
            .on('mousemove', moveTooltip)
            .on('mouseleave', () => {
                clearHighlight();
                hideTooltip();
            });

        lp
            .on('mouseenter', function (event, d) {
                applyHighlightForLink(d);
                showTooltip(linkHTML(d));
                moveTooltip(event);
            })
            .on('mousemove', moveTooltip)
            .on('mouseleave', () => {
                clearHighlight();
                hideTooltip();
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

    /**
     * A2 — trigger-breakdown treemap.
     *
     * Squarified layout via d3-hierarchy: rectangles are sized by each
     * phrase's `count` share of the total, and tinted by `severity`
     * (pink = high block-rate, amber = medium, blue = low). Each tile
     * carries the phrase text on the first line and the count on the
     * second — text is clipped when the tile is too small to fit.
     */
    _renderTriggerTreemap() {
        const svgEl = this.template.querySelector('svg.wm-trigger-treemap');
        if (!svgEl) return;
        const rows = this.selectedTriggerBreakdown;
        if (!rows.length) return;

        const width = svgEl.clientWidth || 600;
        const height = 240;
        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);
        svg.attr('width', width).attr('height', height);

        // Build a synthetic root → children hierarchy for d3.
        const root = d3Hierarchy({ children: rows })
            .sum((d) => d.count || 0)
            .sort((a, b) => (b.value || 0) - (a.value || 0));

        d3Treemap()
            .tile(treemapSquarify)
            .size([width, height])
            .paddingInner(3)
            .paddingOuter(0)
            .round(true)(root);

        // Severity tinting uses three shades of blue (dark → light) so
        // the treemap sits in the same palette as the Arrivals segbar
        // and mentions bars elsewhere in the app. Higher block-rate =
        // darker blue.
        const severityFill = {
            high:   'var(--slds-g-color-palette-electric-blue-40, #0250d9)', // darkest
            medium: 'var(--slds-g-color-palette-electric-blue-55, #2a7efe)',
            low:    'var(--slds-g-color-palette-electric-blue-70, #7cb1fe)'  // lightest
        };

        const cells = svg
            .append('g')
            .selectAll('g')
            .data(root.leaves())
            .join('g')
            .attr('transform', (d) => `translate(${d.x0},${d.y0})`);

        // Grand total + per-severity totals used in the hover tooltip.
        const grandTotal = rows.reduce((s, r) => s + (r.count || 0), 0);
        const severityMeta = {
            high:   { label: 'High severity',   color: '#0250d9' },
            medium: { label: 'Medium severity', color: '#2a7efe' },
            low:    { label: 'Low severity',    color: '#7cb1fe' }
        };

        cells
            .append('rect')
            .attr('width', (d) => Math.max(0, d.x1 - d.x0))
            .attr('height', (d) => Math.max(0, d.y1 - d.y0))
            .attr('fill', (d) => severityFill[d.data.severity] || 'var(--slds-g-color-palette-electric-blue-60, #4992fe)')
            .attr('fill-opacity', 0.85)
            .attr('rx', 4)
            .attr('cursor', 'pointer');

        // Custom floating tooltip — richer than a native <title>. Shows
        // the trigger phrase, count + share-of-total, block-rate + blocked
        // count, and the severity tier. Reuses .wm-sankey__tooltip
        // styles for visual consistency with the Conversation Outcomes
        // hover elsewhere on the same view.
        const tooltip = this.template.querySelector(
            '.wm-trigger-treemap__tooltip'
        );
        const moveTooltip = (event) => {
            if (!tooltip) return;
            let x = event.clientX + 14;
            let y = event.clientY - 8;
            if (x + 280 > window.innerWidth) x = event.clientX - 290;
            if (y < 8) y = 8;
            tooltip.style.left = `${x}px`;
            tooltip.style.top = `${y}px`;
        };
        const showTooltip = (html) => {
            if (!tooltip) return;
            tooltip.innerHTML = html;
            tooltip.style.display = 'block';
        };
        const hideTooltip = () => {
            if (tooltip) tooltip.style.display = 'none';
        };
        const cellHTML = (d) => {
            const meta = severityMeta[d.data.severity] || severityMeta.medium;
            const swatch = `<span class="wm-sankey__tt-swatch" style="background:${meta.color}"></span>`;
            const sharePct = grandTotal > 0
                ? ((d.data.count / grandTotal) * 100).toFixed(1)
                : '0.0';
            const blockedCount = Math.round(
                (d.data.count || 0) * (d.data.blockRate || 0)
            );
            return (
                `<div class="wm-sankey__tt-title">${swatch}${d.data.triggerLabel}</div>` +
                `<div class="wm-sankey__tt-sub">` +
                    `<strong>${d.data.count}</strong> mentions ` +
                    `<span style="opacity:.7">(${sharePct}% of trigger volume)</span>` +
                `</div>` +
                `<div class="wm-sankey__tt-sub">` +
                    `<strong>${d.data.blockPct}%</strong> block rate ` +
                    `<span style="opacity:.7">(${blockedCount} of ${d.data.count} blocked)</span>` +
                `</div>` +
                `<div class="wm-sankey__tt-sub">${meta.label}</div>`
            );
        };
        cells
            .on('mouseenter', function (event, d) {
                showTooltip(cellHTML(d));
                moveTooltip(event);
            })
            .on('mousemove', moveTooltip)
            .on('mouseleave', hideTooltip);

        // Phrase label — only shown when the tile has enough room for a
        // reasonably readable line of text.
        cells
            .filter((d) => d.x1 - d.x0 >= 60 && d.y1 - d.y0 >= 34)
            .append('text')
            .attr('x', 8)
            .attr('y', 18)
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('font-size', 12)
            .attr('font-weight', 600)
            .attr('fill', '#ffffff')
            .text((d) => d.data.triggerLabel);

        // Count + block % — only when there's room BELOW the label.
        cells
            .filter((d) => d.x1 - d.x0 >= 60 && d.y1 - d.y0 >= 50)
            .append('text')
            .attr('x', 8)
            .attr('y', 34)
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('font-size', 11)
            .attr('font-weight', 400)
            .attr('fill', '#ffffff')
            .attr('opacity', 0.85)
            .text((d) => `${d.data.count} · ${d.data.blockPct}% blk`);
    }
}
