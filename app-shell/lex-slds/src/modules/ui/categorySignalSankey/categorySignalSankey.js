import { LightningElement } from 'lwc';
import { select } from 'd3-selection';
import { sankey as d3Sankey, sankeyLinkHorizontal, sankeyJustify } from 'd3-sankey';

/**
 * ui-category-signal-sankey. "Signals across all categories" widget for
 * the Overview tab. Ported from an external prototype's
 * `CategoryOverview` + `CategoryOutcomeSankey`: a Fin-style stack of
 * category cards on the left (one expanded/colored, the rest collapsed
 * strips) next to a 4-category to 4-outcome Sankey on the right showing
 * where every flagged conversation across all categories ends up.
 *
 * The Sankey layout is computed by d3-sankey (same library as workmode's
 * Conversation Outcomes chart). d3-sankey handles node positioning,
 * ribbon widths, and cubic-bezier link paths (`sankeyLinkHorizontal`).
 * d3 populates the SVG imperatively in `_renderSankey`; the SVG element
 * uses `lwc:dom="manual"` so LWC's diff stays out of d3's way.
 */

// Category to accent color reuses the app's existing accent-2 token
// rather than introducing a new hardcoded brand blue, so the expanded
// card matches the rest of the app's palette.
const CATEGORY_COLOR = '#0250d9';
// Inactive source (left) Sankey bars: lighter blue tint so the active
// category's bar visually pops against the others.
const SANKEY_BAR_COLOR = '#7cb1fe';
// Ribbon fill is destination-driven: ribbons ending at "negative"
// outcomes (currently just Auto-blocked) render pink so the flow of
// blocked conversations reads as bad at a glance; the rest stay blue.
// Opacity still layers on top to distinguish the active-category's
// flows (30%) from ambient context (10%). Colors match the unified
// workmode Sankey palette (sankeyModal.js CANONICAL_OUTCOME_META): all
// non-negative outcomes share #0081FF, negatives share #e3066a.
const SANKEY_RIBBON_COLOR_BLUE = '#0081FF';
const SANKEY_RIBBON_COLOR_PINK = '#e3066a';
const RIBBON_OPACITY_ACTIVE = 0.3;
const RIBBON_OPACITY_INACTIVE = 0.1;
// Only Auto-blocked is treated as negative (per the reference:
// Escalated to human reads as "worked, human needed" and stays blue).
const NEGATIVE_OUTCOMES = new Set(['blocked']);

// Category static data: label, one-line description (for the expanded
// card), total flagged conversations, and signal count. These totals
// are representative demo numbers (this widget has no live signals feed
// of its own), matching the reference design's example values.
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
// Outcome bar tints. Kept in lockstep with the workmode Sankey palette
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

// Prefix used on sink node ids so d3-sankey nodeId lookup stays unique
// even if a category id ever collides with an outcome key.
const SINK_PREFIX = 'sink-';
const SINK_PREFIX_LEN = SINK_PREFIX.length;

// Layout constants. Width and height are measured live at render time
// from the SVG's bounding client rect (see `_renderSankey`) so the
// diagram fills its container end-to-end and reflows on resize; only
// the bar geometry constants stay fixed.
//
// PAD_TOP is a small 4px reserve so the first bar sits a hair below
// the top edge (matches the visual weight of the sibling category
// card's rounded top corner). PAD_BOTTOM is 0 so the last bar reaches
// the bottom edge. Labels are drawn inside each bar's vertical range
// (not above or below), so no larger reserve is needed. If a future
// label style pushes text above the first bar or below the last,
// bring these back up to ~nameSize + a few pixels.
const NODE_W = 10;
const PAD_TOP = 4;
const PAD_BOTTOM = 6;
const NODE_GAP = 8;
// Fallback bounds for the very first render, when the SVG has not yet
// been laid out (getBoundingClientRect returns 0x0). The ResizeObserver
// attached in `_attachResizeObserver` fires with the real size as soon
// as layout completes, replacing this best-guess render.
const MIN_W = 320;
const MIN_H = 160;

// Text colors picked to match the label class rules the previous
// hand-rolled SVG used (see the deprecated `.cso-sankey__label_active`
// / `_muted` / `.cso-sankey__count`). Kept inline instead of via CSS
// classes because d3-injected elements do not inherit LWC's scoped CSS
// attributes and would silently render unstyled.
const LABEL_COLOR_ACTIVE = '#181818';
const LABEL_COLOR_MUTED = '#5c5c5c';
const COUNT_COLOR = '#5c5c5c';

/** Shortens counts to `1.2K` style so the big number never overflows
 * the expanded category card. */
function _formatTotal(n) {
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
    return String(n);
}

export default class CategorySignalSankey extends LightningElement {
    _activeCategoryId = 'safety';

    /**
     * Left column. One expanded (colored, full stats) card for the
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

    /** Clicking a collapsed category card makes it the active one. The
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

    renderedCallback() {
        // Re-runs every time an @tracked field changes (e.g.
        // _activeCategoryId flips via a card click), which is exactly
        // when we want the ribbon colors + source-bar tint to update.
        // The d3 render tears down and rebuilds SVG children each pass
        // (`svg.selectAll('*').remove()`), so no stale nodes leak.
        this._renderSankey();
        this._attachResizeObserver();
    }

    disconnectedCallback() {
        this._teardownResizeObserver();
    }

    /**
     * Watch the SVG for size changes so the Sankey reflows when the
     * card resizes (window resize, sidebar toggle, category card
     * expand/collapse changing the row height, etc.). Debounced with
     * requestAnimationFrame to avoid re-entering `_renderSankey` in the
     * same tick as an LWC reconciliation, which previously caused
     * `removeChild` crashes in workmodeView's Sankey (see
     * workmodeView.js history).
     */
    _attachResizeObserver() {
        if (typeof ResizeObserver === 'undefined') return;
        const svgEl = this.template.querySelector('svg.cso-sankey');
        if (!svgEl || this._observedEl === svgEl) return;
        this._teardownResizeObserver();
        this._observedEl = svgEl;
        this._resizeObserver = new ResizeObserver(() => {
            if (this._resizeRafId) cancelAnimationFrame(this._resizeRafId);
            this._resizeRafId = requestAnimationFrame(() => {
                this._resizeRafId = null;
                this._renderSankey();
            });
        });
        this._resizeObserver.observe(svgEl);
    }

    _teardownResizeObserver() {
        if (this._resizeRafId) {
            cancelAnimationFrame(this._resizeRafId);
            this._resizeRafId = null;
        }
        if (this._resizeObserver) {
            this._resizeObserver.disconnect();
            this._resizeObserver = null;
        }
        this._observedEl = null;
    }

    _renderSankey() {
        const svgEl = this.template.querySelector('svg.cso-sankey');
        if (!svgEl) return;

        // Measure the container's actual pixel bounds; d3-sankey lays
        // the graph out in those units and the SVG viewBox matches, so
        // ribbons, bar heights, and label offsets all stay crisp at any
        // container size (no distortion from preserveAspectRatio).
        const rect = svgEl.getBoundingClientRect();
        const width = Math.max(MIN_W, Math.round(rect.width) || 0);
        const height = Math.max(MIN_H, Math.round(rect.height) || 0);

        // Build the sankey graph: 4 category sources + 4 outcome sinks,
        // with one link per (category, outcome) pair. Zero-value pairs
        // (e.g. Playbook -> Auto-blocked = 0) are skipped so d3-sankey
        // doesn't spend layout budget on invisible ribbons.
        const nodes = [
            ...CATEGORIES.map((cat) => ({
                id: cat.id,
                label: cat.label,
                isSource: true
            })),
            ...OUTCOMES.map((o) => ({
                id: `${SINK_PREFIX}${o}`,
                outcomeKey: o,
                label: OUTCOME_META[o].label,
                isSource: false
            }))
        ];
        const links = [];
        CATEGORIES.forEach((cat) => {
            OUTCOMES.forEach((o) => {
                const value = cat.total * CATEGORY_OUTCOME_FLOW[cat.id][o];
                if (value > 0) {
                    links.push({
                        source: cat.id,
                        target: `${SINK_PREFIX}${o}`,
                        value
                    });
                }
            });
        });

        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);

        // d3-sankey mutates its input, so clone the arrays. Setting
        // nodeAlign to sankeyJustify pushes source nodes to the left
        // column and sink nodes (no outgoing links) to the right column,
        // matching the widget's fixed 2-column layout. Extent uses the
        // measured pixel bounds so bars fill the container end-to-end.
        const layout = d3Sankey()
            .nodeId((d) => d.id)
            .nodeAlign(sankeyJustify)
            .nodeWidth(NODE_W)
            .nodePadding(NODE_GAP)
            .extent([[0, PAD_TOP], [width, height - PAD_BOTTOM]]);
        const graph = layout({
            nodes: nodes.map((n) => ({ ...n })),
            links: links.map((l) => ({ ...l }))
        });

        const activeId = this._activeCategoryId;
        const outcomeKeyForTarget = (target) => {
            const targetId = typeof target === 'object' ? target.id : target;
            return targetId.startsWith(SINK_PREFIX)
                ? targetId.slice(SINK_PREFIX_LEN)
                : targetId;
        };
        const sourceIdForLink = (source) =>
            typeof source === 'object' ? source.id : source;

        // Ribbons: destination-driven color, active-source-driven opacity.
        svg.append('g')
            .attr('fill', 'none')
            .selectAll('path')
            .data(graph.links)
            .join('path')
            .attr('d', sankeyLinkHorizontal())
            .attr('stroke', (d) =>
                NEGATIVE_OUTCOMES.has(outcomeKeyForTarget(d.target))
                    ? SANKEY_RIBBON_COLOR_PINK
                    : SANKEY_RIBBON_COLOR_BLUE)
            .attr('stroke-width', (d) => Math.max(1, d.width))
            .attr('stroke-opacity', (d) =>
                sourceIdForLink(d.source) === activeId
                    ? RIBBON_OPACITY_ACTIVE
                    : RIBBON_OPACITY_INACTIVE);

        // Node groups (bar + label + count).
        const nG = svg.append('g')
            .selectAll('g')
            .data(graph.nodes)
            .join('g');

        // Bars. `rx` / `ry` add a slight corner radius so the left
        // (source) and right (sink) bars read as chip-style pills
        // instead of hard rectangles, matching the workmodeView Sankey
        // node treatment.
        nG.append('rect')
            .attr('x', (d) => d.x0)
            .attr('y', (d) => d.y0)
            .attr('width', (d) => d.x1 - d.x0)
            .attr('height', (d) => Math.max(1, d.y1 - d.y0))
            .attr('rx', 3)
            .attr('ry', 3)
            .attr('fill', (d) => {
                if (d.isSource) {
                    return d.id === activeId ? CATEGORY_COLOR : SANKEY_BAR_COLOR;
                }
                return OUTCOME_META[d.outcomeKey].color;
            });

        // Name label. Sources sit to the right of their bar; sinks sit
        // to the left with text-anchor:end. Vertical position matches
        // the previous hand-rolled version's clamp so short bars don't
        // push the label off the top edge; the clamp is proportional to
        // the current font size instead of a hardcoded 16.
        const nameSize = 13;
        const countSize = 13;
        const nameOffset = nameSize + 4;
        const countLineOffset = countSize + 3;
        nG.append('text')
            .attr('x', (d) => (d.isSource ? d.x1 + 8 : d.x0 - 8))
            .attr('y', (d) => {
                const h = d.y1 - d.y0;
                return d.y0 + Math.min(h / 2 + 4, nameOffset);
            })
            .attr('text-anchor', (d) => (d.isSource ? 'start' : 'end'))
            .attr('font-size', nameSize)
            .attr('font-weight', 700)
            .attr('fill', (d) => {
                if (d.isSource) {
                    return d.id === activeId ? LABEL_COLOR_ACTIVE : LABEL_COLOR_MUTED;
                }
                return LABEL_COLOR_ACTIVE;
            })
            .text((d) => d.label);

        // Count label, one line below the name.
        nG.append('text')
            .attr('x', (d) => (d.isSource ? d.x1 + 8 : d.x0 - 8))
            .attr('y', (d) => {
                const h = d.y1 - d.y0;
                return d.y0 + Math.min(h / 2 + 4, nameOffset) + countLineOffset;
            })
            .attr('text-anchor', (d) => (d.isSource ? 'start' : 'end'))
            .attr('font-size', countSize)
            .attr('fill', COUNT_COLOR)
            .text((d) => Math.round(d.value));
    }
}
