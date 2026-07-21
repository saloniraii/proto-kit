import LightningModal from 'lightning/modal';

/**
 * category-signal-sankey-modal — the expanded 5-column drilldown Sankey
 * opened from `ui-category-signal-sankey`'s header expand button.
 *
 * Extends `lightning/modal` per the AGENTS.md rule (same pattern as
 * `ui/sankeyModal`); does not build modal chrome from raw `slds-modal`
 * markup.
 *
 * Opened imperatively:
 *   CategorySignalSankeyModal.open({ size: 'large', label: '…' });
 *
 * Diagram: 5 columns (bucket → sub-bucket → topic → sub-topic → outcome).
 * Node labels and percentages are hand-authored to match the reference
 * design exactly; ribbons carry a "negative flow" pink tint when their
 * terminal outcome is negative (Lost to Competitor / Pricing Objection /
 * Stalled Conversation / Sent Competitive Pricing) and stay blue otherwise
 * — same pink-for-bad / blue-for-benign convention as the smaller widget.
 */

// Unified with the workmode Sankey palette (sankeyModal.js
// CANONICAL_OUTCOME_META): non-negative flows/nodes share brand blue
// #0081FF; negatives share pink #e3066a. Keeps the Overview drilldown
// telling the same color story as work mode.
const RIBBON_COLOR_BLUE = '#0081FF';
const RIBBON_COLOR_PINK = '#e3066a';
const RIBBON_OPACITY = 0.35;

const NODE_COLOR_BLUE = '#0081FF';
const NODE_COLOR_PINK = '#e3066a';

// SVG geometry. Fixed viewBox — the modal is `size="large"` so there's
// plenty of horizontal room; SVG scales via preserveAspectRatio.
const VIEW_W = 1200;
const VIEW_H = 560;
const NODE_W = 8;
const PAD_TOP = 20;
const PAD_BOTTOM = 20;
const NODE_GAP = 6;

// Column X positions — evenly spread across the viewBox, leaving room
// for labels next to each node bar.
const COL_COUNT = 5;
const COL_MARGIN_LEFT = 120;
const COL_MARGIN_RIGHT = 200;
const COL_STEP =
    (VIEW_W - COL_MARGIN_LEFT - COL_MARGIN_RIGHT) / (COL_COUNT - 1);
function colX(col) {
    return COL_MARGIN_LEFT + col * COL_STEP;
}

/** Cubic-bezier ribbon path — same shape as the smaller widget's, ported
 * from the source prototype's `ribbonPath`. */
function _ribbonPath(sx, sy, sh, tx, ty, th) {
    const midX = (sx + tx) / 2;
    const sy2 = sy + sh;
    const ty2 = ty + th;
    return (
        `M ${sx} ${sy} ` +
        `C ${midX} ${sy}, ${midX} ${ty}, ${tx} ${ty} ` +
        `L ${tx} ${ty2} ` +
        `C ${midX} ${ty2}, ${midX} ${sy2}, ${sx} ${sy2} ` +
        `Z`
    );
}

// ── Node model (col, id, label, percent) ──────────────────────────────
// 5-column narrative:
//   Col 0 = Trigger topic that started the conversation
//   Col 1 = Sub-topic the conversation homed in on
//   Col 2 = Signal category the AI flagged (4 canonical)
//   Col 3 = Canonical action taken (4)
//   Col 4 = Downstream business outcome (only from Sent + Sent with warning
//           — Auto-blocked & Escalated to human are terminals in col 3)
// `pct` = intra-column share (each column's `pct` values sum to 100 EXCEPT
// col 4 which sums to ~65, because it only receives flow from the 2
// non-terminal outcomes in col 3).
const NODES = [
    // Col 0 — Trigger topic
    { col: 0, id: 'faqs',      label: 'General FAQs',     pct: 55, negative: false },
    { col: 0, id: 'productQ',  label: 'Product Questions', pct: 28, negative: false },
    { col: 0, id: 'support',   label: 'Support Requests',  pct: 17, negative: false },

    // Col 1 — Sub-topic
    { col: 1, id: 'featureGap',   label: 'Feature Gap',         pct: 22, negative: false },
    { col: 1, id: 'productPrice', label: 'Product Pricing',     pct: 18, negative: false },
    { col: 1, id: 'techSupport',  label: 'Technical Support',   pct: 15, negative: false },
    { col: 1, id: 'contract',     label: 'Contract Terms',      pct: 12, negative: false },
    { col: 1, id: 'compliance',   label: 'Compliance Question', pct: 10, negative: false },
    { col: 1, id: 'onboarding',   label: 'Onboarding',          pct: 8,  negative: false },
    { col: 1, id: 'caseStudies',  label: 'Case Studies',        pct: 8,  negative: false },
    { col: 1, id: 'reliability',  label: 'Reliability',         pct: 7,  negative: false },

    // Col 2 — Signal category (4 canonical)
    { col: 2, id: 'knowledge', label: 'Knowledge & Grounding', pct: 33, negative: false },
    { col: 2, id: 'safety',    label: 'Compliance & Safety',   pct: 25, negative: false },
    { col: 2, id: 'voice',     label: 'Voice & Copy',          pct: 22, negative: false },
    { col: 2, id: 'playbook',  label: 'Playbook & Process',    pct: 20, negative: false },

    // Col 3 — Canonical action (4). Auto-blocked & Escalated are terminals;
    // Sent with warning + Sent fan out to col 4.
    { col: 3, id: 'sentWarn',  label: 'Sent with warning',  pct: 35, negative: false },
    { col: 3, id: 'sent',      label: 'Sent',               pct: 30, negative: false },
    { col: 3, id: 'blocked',   label: 'Auto-blocked',       pct: 20, negative: true  },
    { col: 3, id: 'escalated', label: 'Escalated to human', pct: 15, negative: false },

    // Col 4 — Downstream business outcome
    { col: 4, id: 'bookMeeting', label: 'Booked Meeting',           pct: 15, negative: false },
    { col: 4, id: 'quote',       label: 'Quote',                    pct: 13, negative: false },
    { col: 4, id: 'stalled',     label: 'Stalled',                  pct: 12, negative: true  },
    { col: 4, id: 'sentComp',    label: 'Sent Competitive Pricing', pct: 10, negative: true  },
    { col: 4, id: 'lostComp',    label: 'Lost to Competitor',       pct: 8,  negative: true  },
    { col: 4, id: 'pricingObj',  label: 'Pricing Objection',        pct: 7,  negative: true  }
];

// ── Edges (source, target, weight) ────────────────────────────────────
// Weights are intra-column absolute (same unit as `pct`) so column
// totals are conserved along the chain (except col 3 → col 4 where only
// non-terminal actions contribute).
const EDGES = [
    // Col 0 → 1: which trigger topic broke into which sub-topic
    ['faqs',     'featureGap',   15],
    ['faqs',     'productPrice', 15],
    ['faqs',     'contract',      8],
    ['faqs',     'caseStudies',   8],
    ['faqs',     'techSupport',   5],
    ['faqs',     'reliability',   4],
    ['productQ', 'featureGap',    7],
    ['productQ', 'productPrice',  3],
    ['productQ', 'compliance',    5],
    ['productQ', 'reliability',   3],
    ['productQ', 'techSupport',  10],
    ['support',  'compliance',    5],
    ['support',  'onboarding',    8],
    ['support',  'contract',      4],

    // Col 1 → 2: which sub-topic tripped which signal category
    ['featureGap',   'knowledge', 15],
    ['featureGap',   'voice',      7],
    ['productPrice', 'knowledge', 10],
    ['productPrice', 'safety',     8],
    ['contract',     'safety',     7],
    ['contract',     'playbook',   5],
    ['caseStudies',  'voice',      5],
    ['caseStudies',  'knowledge',  3],
    ['techSupport',  'playbook',   8],
    ['techSupport',  'voice',      7],
    ['compliance',   'safety',    10],
    ['onboarding',   'playbook',   5],
    ['onboarding',   'voice',      3],
    ['reliability',  'knowledge',  5],
    ['reliability',  'playbook',   2],

    // Col 2 → 3: what the AI actually did with those flagged conversations
    ['safety',    'blocked',   15],
    ['safety',    'sentWarn',   5],
    ['safety',    'escalated',  5],
    ['knowledge', 'escalated',  5],
    ['knowledge', 'sentWarn',  15],
    ['knowledge', 'sent',      13],
    ['voice',     'sentWarn',  10],
    ['voice',     'sent',      12],
    ['playbook',  'blocked',    5],
    ['playbook',  'escalated',  5],
    ['playbook',  'sentWarn',   5],
    ['playbook',  'sent',       5],

    // Col 3 → 4: where the "sent" flows actually landed. Auto-blocked and
    // Escalated to human intentionally have no outgoing edges — those
    // paths terminate in col 3 (the point of the diagram).
    ['sentWarn', 'sentComp',    8],
    ['sentWarn', 'pricingObj',  7],
    ['sentWarn', 'stalled',    10],
    ['sentWarn', 'lostComp',    5],
    ['sentWarn', 'quote',       5],
    ['sent',     'bookMeeting',15],
    ['sent',     'quote',       8],
    ['sent',     'sentComp',    2],
    ['sent',     'lostComp',    3],
    ['sent',     'stalled',     2]
];

export default class CategorySignalSankeyModal extends LightningModal {
    handleClose() {
        this.close();
    }

    /**
     * Sankey geometry — all node positions + ribbon paths computed here.
     * Nodes are placed column-by-column with heights proportional to
     * their `pct`; edges are drawn as cubic-bezier ribbons between
     * source-right and target-left edges, stacked using running Y
     * cursors at each endpoint so multiple ribbons from/to the same
     * node don't overlap.
     */
    get sankey() {
        const innerH = VIEW_H - PAD_TOP - PAD_BOTTOM;
        // Group nodes by column so we can compute per-column layout.
        const cols = [[], [], [], [], []];
        NODES.forEach((n) => cols[n.col].push({ ...n }));

        // Global unit scale — instead of stretching each column to the
        // full inner height, size heights against a fixed 100-unit
        // reference (matches the pct totals of cols 0–3). This way col 4
        // (business outcomes, ~65 units total because only Sent + Sent
        // with warning contribute) reads visually smaller than the earlier
        // columns, showing the natural drop-off from action → outcome.
        const GLOBAL_UNITS = 100;
        // Center each column vertically so the smaller col 4 doesn't hug
        // the top edge.
        const nodeMap = {};
        cols.forEach((col) => {
            const gapTotal = (col.length - 1) * NODE_GAP;
            const availH = innerH - gapTotal;
            const heights = col.map((n) =>
                Math.max(2, (n.pct / GLOBAL_UNITS) * availH)
            );
            const colH = heights.reduce((s, h) => s + h, 0) + gapTotal;
            let y = PAD_TOP + (innerH - colH) / 2;
            col.forEach((n, i) => {
                n.h = heights[i];
                n.y = y;
                y += n.h + NODE_GAP;
                nodeMap[n.id] = n;
            });
        });

        // Running Y cursor at each node's right edge (outgoing) and left
        // edge (incoming), stacking ribbons in edge-declaration order.
        const outCursor = {};
        const inCursor = {};
        Object.values(nodeMap).forEach((n) => {
            outCursor[n.id] = n.y;
            inCursor[n.id] = n.y;
        });

        // Precompute per-node totals so ribbon heights scale to actual
        // node heights (rather than raw edge weights).
        const outTotal = {};
        const inTotal = {};
        EDGES.forEach(([src, tgt, w]) => {
            outTotal[src] = (outTotal[src] || 0) + w;
            inTotal[tgt] = (inTotal[tgt] || 0) + w;
        });

        const ribbons = [];
        EDGES.forEach(([srcId, tgtId, weight], i) => {
            const src = nodeMap[srcId];
            const tgt = nodeMap[tgtId];
            if (!src || !tgt) return;
            const srcH = (weight / (outTotal[srcId] || 1)) * src.h;
            const tgtH = (weight / (inTotal[tgtId] || 1)) * tgt.h;
            const sx = colX(src.col) + NODE_W;
            const sy = outCursor[srcId];
            const tx = colX(tgt.col);
            const ty = inCursor[tgtId];
            ribbons.push({
                key: `e-${i}`,
                d: _ribbonPath(sx, sy, srcH, tx, ty, tgtH),
                color: tgt.negative ? RIBBON_COLOR_PINK : RIBBON_COLOR_BLUE,
                opacity: RIBBON_OPACITY
            });
            outCursor[srcId] += srcH;
            inCursor[tgtId] += tgtH;
        });

        // Node bars + labels. All labels sit to the RIGHT of their bar
        // (col 4 too) so col-3 → col-4 label pairs don't collide — the
        // right-side viewBox margin (COL_MARGIN_RIGHT) leaves room for
        // the last column's labels to breathe.
        const nodeRects = Object.values(nodeMap).map((n) => {
            const x = colX(n.col);
            const labelX = x + NODE_W + 6;
            const labelY =
                n.h >= 24 ? n.y + n.h / 2 - 2 : Math.max(12, n.y - 4);
            return {
                key: `n-${n.id}`,
                x,
                y: n.y,
                width: NODE_W,
                height: n.h,
                fill: n.negative ? NODE_COLOR_PINK : NODE_COLOR_BLUE,
                labelX,
                labelY,
                countY: labelY + 11,
                labelClass: 'wm-drilldown__label',
                countClass: 'wm-drilldown__count',
                label: n.label,
                pctLabel: `(${n.pct.toFixed(1)}%)`
            };
        });

        return {
            viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
            ribbons,
            nodeRects
        };
    }
}
