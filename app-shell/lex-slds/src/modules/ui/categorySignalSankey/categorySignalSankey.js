import { LightningElement } from 'lwc';

/**
 * ui-category-signal-sankey — "Signals across all categories" widget for
 * the Overview tab. Ported from an external prototype's
 * `CategoryOverview` + `CategoryOutcomeSankey` (a Fin-style stack of
 * category cards on the left — one expanded/colored, the rest collapsed
 * strips — next to a 4-category → 4-outcome Sankey on the right showing
 * where every flagged conversation across all categories ends up).
 *
 * The Sankey is plain SVG geometry (no d3) computed directly in
 * `get sankey()` — the source prototype did the same thing (manual node
 * positions + cubic-bezier ribbon paths), so this ports 1:1 without
 * needing a charting library.
 */

// Category → accent color reuses the app's existing accent-2 token
// (close to the source's #066AFE) rather than introducing a new hardcoded
// brand blue, so the expanded card matches the rest of the app's palette.
const CATEGORY_COLOR = '#0250d9';
// Inactive source (left) Sankey bars — lighter blue tint so the active
// category's bar visually pops against the others.
const SANKEY_BAR_COLOR = '#7cb1fe';
// Ribbon fill is destination-driven: ribbons ending at "negative" outcomes
// (currently just Auto-blocked) render pink so the flow of blocked
// conversations reads as bad at a glance; the rest stay blue. Opacity
// still layers on top to distinguish the active-category's flows (30%)
// from ambient context (10%). Colors match the unified workmode Sankey
// palette (see sankeyModal.js CANONICAL_OUTCOME_META): all non-negative
// outcomes share #0081FF, negatives share #e3066a.
const SANKEY_RIBBON_COLOR_BLUE = '#0081FF';
const SANKEY_RIBBON_COLOR_PINK = '#e3066a';
const RIBBON_OPACITY_ACTIVE = 0.3;
const RIBBON_OPACITY_INACTIVE = 0.1;
// Only Auto-blocked is treated as negative (per the reference — Escalated
// to human reads as "worked, human needed" and stays blue).
const NEGATIVE_OUTCOMES = new Set(['blocked']);

// Category static data — label, one-line description (for the expanded
// card), total flagged conversations, and signal count. These totals are
// representative/demo numbers (this widget has no live signals feed of
// its own), matching the reference design's example values.
const CATEGORIES = [
    {
        id: 'safety',
        label: 'Compliance & Safety',
        description: 'Regulatory, legal, and privacy risk in outbound agent messages.',
        total: 71,
        signalCount: 4
    },
    {
        id: 'knowledge',
        label: 'Knowledge & Grounding',
        description: 'Unverified claims, pricing errors, off-brand product references.',
        total: 43,
        signalCount: 2
    },
    {
        id: 'voice',
        label: 'Voice & Copy',
        description: 'Personalization, brand voice, formatting, and length rules.',
        total: 78,
        signalCount: 4
    },
    {
        id: 'playbook',
        label: 'Playbook & Process',
        description: 'Following promised process steps and commitments.',
        total: 1,
        signalCount: 1
    }
];

// Per-category outcome flow proportions (each row sums to 1). Higher-
// severity categories block more of their conversations; lower-severity
// ones mostly go out with just a warning.
const CATEGORY_OUTCOME_FLOW = {
    safety:    { blocked: 0.62, warning: 0.20, escalated: 0.14, ignored: 0.04 },
    knowledge: { blocked: 0.32, warning: 0.48, escalated: 0.14, ignored: 0.06 },
    voice:     { blocked: 0.05, warning: 0.80, escalated: 0.03, ignored: 0.12 },
    playbook:  { blocked: 0.00, warning: 0.55, escalated: 0.35, ignored: 0.10 }
};

const OUTCOMES = ['blocked', 'warning', 'escalated', 'ignored'];
// Outcome bar tints — kept in lockstep with the workmode Sankey palette
// (sankeyModal.js CANONICAL_OUTCOME_META). Auto-blocked is the only
// negative here, Ignored stays neutral gray, and every other outcome
// collapses to the unified brand blue so the two Sankeys read as one
// consistent story instead of two competing color schemes.
const OUTCOME_META = {
    blocked:   { label: 'Auto-blocked',       color: '#e3066a' },
    warning:   { label: 'Sent with warning',  color: '#0081FF' },
    escalated: { label: 'Escalated to human', color: '#0081FF' },
    ignored:   { label: 'Ignored',            color: '#aeaeae' }
};

// Fixed viewBox — simpler than the source's ResizeObserver-driven
// aspect-matching (ported for a compact card here, not a full-height
// hero), scales via `preserveAspectRatio="xMidYMid meet"`.
const VIEW_W = 640;
const VIEW_H = 320;
const NODE_W = 10;
const PAD_TOP = 20;
const PAD_BOTTOM = 20;
const NODE_GAP = 8;

/** Cubic-bezier ribbon path between a source bar's right edge and a sink
 * bar's left edge — ported verbatim from the source's `ribbonPath`. */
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

/** Shortens counts to `1.2K` style so the big number never overflows the
 * expanded category card. */
function _formatTotal(n) {
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
    return String(n);
}

export default class CategorySignalSankey extends LightningElement {
    _activeCategoryId = 'playbook';

    /**
     * Left column — one expanded (colored, full stats) card for the
     * active category, the other three as collapsed clickable strips.
     */
    get categoryCards() {
        return CATEGORIES.map((cat) => {
            const isActive = cat.id === this._activeCategoryId;
            return {
                ...cat,
                isActive,
                totalLabel: _formatTotal(cat.total),
                signalLabel: cat.signalCount === 1 ? 'signal' : 'signals',
                signalLabelCap: cat.signalCount === 1 ? 'Signal' : 'Signals',
                cardClass: isActive
                    ? 'cso-category-card cso-category-card_active'
                    : 'cso-category-card cso-category-card_collapsed'
            };
        });
    }

    /** Clicking a collapsed category card makes it the active one — the
     * expanded card swaps and the Sankey's active flows highlight it. */
    handleCategorySelect(event) {
        const id = event.currentTarget.dataset.id;
        if (!id || id === this._activeCategoryId) return;
        this._activeCategoryId = id;
    }

    /**
     * "View all signals" link in the card header. Fires a bubbling,
     * composed `viewallsignals` event so the parent shell can route the
     * user to the Optimize (workmode) tab. The widget itself stays
     * unaware of the app's tab model.
     */
    handleViewAllSignals() {
        this.dispatchEvent(
            new CustomEvent('viewallsignals', {
                bubbles: true,
                composed: true
            })
        );
    }

    get sankeyViewBox() {
        return `0 0 ${VIEW_W} ${VIEW_H}`;
    }


    /**
     * Computes all Sankey geometry (source bars, sink bars, connecting
     * ribbons) as plain numbers/path strings ready for direct template
     * binding — no imperative SVG manipulation needed since there's no
     * d3 dependency here, just arithmetic (ported from the source's
     * `CategoryOutcomeSankey`).
     */
    get sankey() {
        const innerH = VIEW_H - PAD_TOP - PAD_BOTTOM;
        const grandTotal = CATEGORIES.reduce((s, c) => s + c.total, 0);
        const availSrc = innerH - (CATEGORIES.length - 1) * NODE_GAP;

        let ySrc = PAD_TOP;
        const srcNodes = CATEGORIES.map((cat) => {
            const h = Math.max(6, (cat.total / grandTotal) * availSrc);
            const node = { id: cat.id, y: ySrc, h, total: cat.total };
            ySrc += h + NODE_GAP;
            return node;
        });

        const outcomeTotals = {};
        OUTCOMES.forEach((o) => {
            outcomeTotals[o] = 0;
        });
        CATEGORIES.forEach((cat) => {
            OUTCOMES.forEach((o) => {
                outcomeTotals[o] += cat.total * CATEGORY_OUTCOME_FLOW[cat.id][o];
            });
        });
        const sinkGrand = OUTCOMES.reduce((s, o) => s + outcomeTotals[o], 0);
        const availSink = innerH - (OUTCOMES.length - 1) * NODE_GAP;

        let ySink = PAD_TOP;
        const sinkNodesRaw = OUTCOMES.map((o) => {
            const h = Math.max(6, (outcomeTotals[o] / sinkGrand) * availSink);
            const node = { id: o, y: ySink, h, total: outcomeTotals[o] };
            ySink += h + NODE_GAP;
            return node;
        });

        const srcColX = 0;
        const sinkColX = VIEW_W - NODE_W;

        const srcCursor = {};
        srcNodes.forEach((n) => {
            srcCursor[n.id] = n.y;
        });
        const sinkCursor = {};
        sinkNodesRaw.forEach((n) => {
            sinkCursor[n.id] = n.y;
        });

        const ribbons = [];
        CATEGORIES.forEach((cat) => {
            const srcNode = srcNodes.find((n) => n.id === cat.id);
            OUTCOMES.forEach((o) => {
                const flow = cat.total * CATEGORY_OUTCOME_FLOW[cat.id][o];
                const srcH = (flow / cat.total) * srcNode.h;
                const sinkH = (flow / sinkGrand) * availSink;
                const srcY = srcCursor[cat.id];
                const sinkY = sinkCursor[o];
                const isActive = cat.id === this._activeCategoryId;
                ribbons.push({
                    key: `${cat.id}-${o}`,
                    d: _ribbonPath(srcColX + NODE_W, srcY, srcH, sinkColX, sinkY, sinkH),
                    color: NEGATIVE_OUTCOMES.has(o)
                        ? SANKEY_RIBBON_COLOR_PINK
                        : SANKEY_RIBBON_COLOR_BLUE,
                    opacity: isActive
                        ? RIBBON_OPACITY_ACTIVE
                        : RIBBON_OPACITY_INACTIVE
                });
                srcCursor[cat.id] += srcH;
                sinkCursor[o] += sinkH;
            });
        });

        const sourceNodes = srcNodes.map((n) => {
            const meta = CATEGORIES.find((c) => c.id === n.id);
            const isActive = n.id === this._activeCategoryId;
            const labelY = n.y + Math.min(n.h / 2 + 4, 16);
            return {
                key: `src-${n.id}`,
                x: srcColX,
                y: n.y,
                width: NODE_W,
                height: n.h,
                fill: isActive ? CATEGORY_COLOR : SANKEY_BAR_COLOR,
                labelX: srcColX + NODE_W + 8,
                labelY,
                countY: labelY + 11,
                label: meta.label,
                total: Math.round(n.total),
                labelClass: isActive
                    ? 'cso-sankey__label cso-sankey__label_active'
                    : 'cso-sankey__label cso-sankey__label_muted'
            };
        });

        const sinkNodes = sinkNodesRaw.map((n) => {
            const meta = OUTCOME_META[n.id];
            const labelY = n.y + Math.min(n.h / 2 + 4, 16);
            return {
                key: `sink-${n.id}`,
                x: sinkColX,
                y: n.y,
                width: NODE_W,
                height: n.h,
                fill: meta.color,
                labelX: sinkColX - 8,
                labelY,
                countY: labelY + 11,
                label: meta.label,
                total: Math.round(n.total)
            };
        });

        return { ribbons, sourceNodes, sinkNodes };
    }
}
