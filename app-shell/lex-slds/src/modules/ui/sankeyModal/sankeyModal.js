import { api } from 'lwc';
import LightningModal from 'lightning/modal';
import { select } from 'd3-selection';
import {
    sankey as d3Sankey,
    sankeyJustify,
    sankeyLinkHorizontal
} from 'd3-sankey';

/**
 * Sankey modal — the expanded "Conversation drop-off analysis" view opened
 * from a signal's Conversation Outcomes card in workmodeView.
 *
 * Extends `lightning/modal` per the app-shell/lex-slds/AGENTS.md rule
 * (Modals: extend `lightning/modal`, following `ui/demoModal` as the
 * reference; do not build modals from raw `slds-modal` markup).
 *
 * Opened imperatively from workmodeView:
 *
 *   SankeyModal.open({
 *       size: 'large',
 *       label: 'Conversation drop-off analysis',
 *       signalId,
 *       fallbackGraph   // used when signalId !== 'competitor-pricing'
 *   });
 *
 * The insight banner + stats are computed against the Competitor Pricing
 * full dataset (the only signal today with a multi-column graph). Other
 * signals fall back to their smaller graph and the stats block is hidden.
 */

const SANKEY_NEG_NODES = new Set([
    'Lost to Competitor',
    'Pricing Objection',
    'Stalled Conversation',
    'Referral lost',
    'Dropped',
    'Unsubscribed',
    'Marked spam'
]);

const SANKEY_WARN_NODES = new Set([
    'Competitor Mention',
    'Cost & Pricing Comparison',
    'Switching Costs',
    'Feature Parity Breakdown',
    'Pricing & Packaging'
]);

// Canonical terminal outcomes + downstream business outcomes — mirrors
// workmodeView.js so the expanded modal shows the same vocabulary as the
// compact card and the per-signal narrative fed in from
// workmodeView.handleExpandSankey. Adding a new canonical outcome?
// Add it in BOTH places (or extract to a shared util module first).
const CANONICAL_OUTCOME_META = {
    // Col 3 — canonical actions (4 states)
    'Auto-blocked':       { color: '#e3066a', order: 0 },
    'Sent with warning':  { color: '#0081FF', order: 1 },
    'Escalated to human': { color: '#0081FF', order: 2 },
    'Sent':               { color: '#0081FF', order: 3 },
    'Ignored':            { color: '#aeaeae', order: 4 },
    // Col 4 — business outcomes: pink for negatives, brand-blue for the
    // ones we treat as healthy resolutions (Booked Meeting / Quote).
    'Stalled':                  { color: '#e3066a', order: 10 },
    'Sent Competitive Pricing': { color: '#e3066a', order: 11 },
    'Lost to Competitor':       { color: '#e3066a', order: 12 },
    'Pricing Objection':        { color: '#e3066a', order: 13 },
    'Booked Meeting':           { color: '#0081FF', order: 14 },
    'Quote':                    { color: '#0081FF', order: 15 }
};
const TERMINAL_REMAP = {
    'Flagged':                 'Escalated to human',
    'Delivered':               'Ignored',
    'Sent':                    'Ignored',
    'Replied':                 'Ignored',
    'Retained':                'Ignored',
    'Dismissed':               'Ignored',
    'Stalled Conversation':    'Escalated to human',
    'Fabricated answer':       'Escalated to human',
    'Fixed':                   'Sent with warning',
    'Truncated':               'Sent with warning',
    'Remediated':              'Sent with warning',
    'Recovered':               'Sent with warning',
    'Referral kept':           'Ignored',
    'Referral lost':           'Escalated to human',
    'Lost to Competitor':      'Auto-blocked',
    'Pricing Objection':       'Auto-blocked',
    'Dropped':                 'Auto-blocked',
    'Unsubscribed':            'Auto-blocked',
    'Marked spam':             'Auto-blocked',
    'Off-brand (pre-fix)':     'Sent with warning',
    // Competitor-pricing positive col-4 outcomes — no explicit "healthy
    // completion" canonical state, so they land in Ignored ("signal raised
    // but conversation completed fine without extra action").
    'Sent Competitive Pricing': 'Ignored',
    'Book Meeting':             'Ignored',
    'Schedule Demo':            'Ignored',
    'Quote':                    'Ignored'
};
function _normalizeGraphToCanonical(graph) {
    if (!graph) return graph;
    const sourceSet = new Set(graph.links.map((l) => l.source));
    const rename = {};
    graph.nodes.forEach((n) => {
        const isLeaf = !sourceSet.has(n.name);
        const mapped = TERMINAL_REMAP[n.name];
        if (isLeaf && mapped) rename[n.name] = mapped;
    });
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
    const seen = new Set();
    const nodes = [];
    graph.nodes.forEach((n) => {
        const name = rename[n.name] || n.name;
        if (seen.has(name)) return;
        seen.add(name);
        nodes.push({ ...n, name });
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

const SANKEY_TOTAL = 97108;
const fmtNum = (n) => n.toLocaleString('en-US');
const fmtPct = (v, total) => `${((v / total) * 100).toFixed(1)}%`;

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

export default class SankeyModal extends LightningModal {
    @api signalId;
    @api fallbackGraph;
    /** Optional per-signal insight banner data — when present, renders
     * the "Key finding: …" callout + 3 stat tiles above the sankey.
     * Shape:
     *   {
     *     accent: '22.4%',                       // headline % (colored)
     *     finding: 'of conversations that …',    // rest of the finding
     *     primaryPath: 'Step 1 → Step 2 → …',    // bolded path
     *     recoveryText: 'Addressing … could recover an estimated',
     *     recoveryValue: '4,200+',               // bold number
     *     recoveryUnit: 'conversations per month',
     *     stats: [
     *       { value: '47', label: 'Total Conversations' },
     *       { value: '33', label: 'Warned' },
     *       { value: '22.4%', label: 'Stalled Rate' }
     *     ]
     *   }
     * Falls back to the legacy competitor-pricing hardcoded banner when
     * signalId === 'competitor-pricing' and no explicit insight is passed. */
    @api insight;

    _rendered = false;

    get isCompetitorPricing() {
        return this.signalId === 'competitor-pricing';
    }

    /** Renders the insight banner when either an explicit insight prop
     * is passed OR when the legacy competitor-pricing signal is open. */
    get hasInsight() {
        return Boolean(this.insight) || this.isCompetitorPricing;
    }

    /** Shape used by the template — either the caller-provided insight
     * or the hardcoded competitor-pricing insight. Both use the same
     * property names so the HTML only needs one branch. */
    get insightData() {
        if (this.insight) return this.insight;
        // Legacy competitor-pricing insight — kept so the demo signal
        // still lights up even when no `insight` prop is passed.
        if (!this.isCompetitorPricing) return null;
        const total = SANKEY_TOTAL;
        const lost = this._negSum();
        return {
            accent: '34.2%',
            finding: 'of conversations that mention a competitor result in drop-off.',
            primaryPath: 'Competitor Mention → Pricing & Packaging → Cost Comparison → Lost to Competitor',
            recoveryText: 'Addressing pricing transparency could recover an estimated',
            recoveryValue: '4,200+',
            recoveryUnit: 'conversations per month',
            stats: [
                { key: 't', value: fmtNum(total), label: 'Total Conversations' },
                { key: 'l', value: fmtNum(lost),  label: 'Lost to Competitor' },
                { key: 'r', value: fmtPct(lost, total), label: 'Drop-off Rate' }
            ]
        };
    }

    get insightStats() {
        return (this.insightData?.stats || []).map((s, i) => ({
            ...s,
            key: s.key || `st-${i}`
        }));
    }

    get totalLabel() {
        return fmtNum(SANKEY_TOTAL);
    }

    get lostLabel() {
        return fmtNum(this._negSum());
    }

    get rateLabel() {
        return fmtPct(this._negSum(), SANKEY_TOTAL);
    }

    _negSum() {
        return COMPETITOR_PRICING_FULL.links.reduce(
            (sum, l) => (SANKEY_NEG_NODES.has(l.target) ? sum + l.value : sum),
            0
        );
    }

    renderedCallback() {
        if (this._rendered) return;
        this._rendered = true;
        this._renderFullSankey();
    }

    handleClose() {
        this.close();
    }

    /**
     * Full sankey — mirrors buildSankey() in wallboard.html. Uses the entire
     * node/link dataset (not filtered), nodeWidth 14, nodePadding 14, extent
     * [[1,20],[w-1,h-20]]. Adds a secondary "% of Total" label under each
     * node name and interactive highlight-on-hover with a floating tooltip.
     * The Competitor Pricing signal uses the full multi-column dataset;
     * other signals fall back to their smaller (mini) graph passed in via
     * @api fallbackGraph.
     */
    _renderFullSankey() {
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

        const svgEl = this.template.querySelector('svg.wm-sankey-full');
        if (!svgEl) return;

        const rawGraph = this.isCompetitorPricing
            ? COMPETITOR_PRICING_FULL
            : this.fallbackGraph;
        if (!rawGraph) return;

        // Normalize terminals to canonical outcomes so legacy per-signal
        // Sankey graphs (SANKEY_GRAPHS entries with terminals like
        // "Flagged"/"Delivered"/"Sent") end at the shared canonical set.
        // The per-signal 5-column narrative graphs from
        // workmodeView._buildSignalNarrative set `alreadyCanonical: true`
        // to skip this pass — their col-3 nodes already use the canonical
        // action names AND they intentionally use business-outcome names
        // like "Lost to Competitor" / "Pricing Objection" as col 4
        // leaves, which the legacy remap would collapse.
        const graph = rawGraph.alreadyCanonical
            ? rawGraph
            : _normalizeGraphToCanonical(rawGraph);

        const width = 1180;
        const height = 560;
        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);

        const layout = d3Sankey()
            .nodeId((d) => d.name)
            // Narrative graphs pre-assign `col` per node so d3-sankey
            // doesn't push leaves (Auto-blocked, Escalated to human) into
            // the last column with the business outcomes — keeps all 4
            // canonical actions in a single column. Legacy graphs
            // (competitor-pricing full dataset, etc.) fall back to
            // sankeyJustify.
            .nodeAlign((d, n) =>
                Number.isFinite(d.col) ? d.col : sankeyJustify(d, n)
            )
            .nodeWidth(14)
            .nodePadding(14)
            .extent([
                [1, 20],
                [width - 1, height - 20]
            ]);
        const graphOut = layout({
            nodes: graph.nodes.map((d) => ({ ...d })),
            links: graph.links.map((d) => ({ ...d }))
        });

        // % of Total for node labels needs to be graph-scoped, not against
        // the hardcoded SANKEY_TOTAL (which only applies to the legacy
        // competitor-pricing dataset). Sum the first column's node values —
        // that's the total flow entering the diagram.
        const minX0 = Math.min(...graphOut.nodes.map((n) => n.x0));
        const graphTotal = graphOut.nodes
            .filter((n) => n.x0 === minX0)
            .reduce((s, n) => s + (n.value || 0), 0);
        const pctOfGraph = (v) =>
            graphTotal > 0 ? `${((v / graphTotal) * 100).toFixed(1)}%` : '';

        // Node/ribbon colors are destination-driven when the destination is
        // a canonical outcome — same convention as the compact card.
        const nodeColor = (name) => {
            const meta = CANONICAL_OUTCOME_META[name];
            if (meta) return meta.color;
            // Legacy warn/neg fallbacks (rarely hit now that terminals are
            // normalized) — kept so unrecognized nodes still get sensible tints.
            if (SANKEY_NEG_NODES.has(name) || SANKEY_WARN_NODES.has(name)) {
                return '#e3066a';
            }
            // Fallback = electric-blue-40 (matches the canonical "Sent"
            // color) so intermediate pipeline nodes read as part of the
            // same blue palette instead of a competing cloud-blue tone.
            return '#0081FF';
        };

        const defs = svg.append('defs');
        graphOut.links.forEach((d, i) => {
            const targetName =
                typeof d.target === 'object' ? d.target.name : d.target;
            const color = nodeColor(targetName);
            // Any target whose canonical color is pink is treated as a
            // "negative destination" for the gradient — higher opacity so
            // the pink flows read as intentional signal, not chart noise.
            const isNeg =
                SANKEY_NEG_NODES.has(targetName) ||
                (CANONICAL_OUTCOME_META[targetName] &&
                    CANONICAL_OUTCOME_META[targetName].color === '#e3066a');
            const grad = defs
                .append('linearGradient')
                .attr('id', `wm-sk-full-g-${i}`)
                .attr('gradientUnits', 'userSpaceOnUse')
                .attr('x1', d.source.x1)
                .attr('x2', d.target.x0);
            grad.append('stop')
                .attr('offset', '0%')
                .attr('stop-color', color)
                .attr('stop-opacity', isNeg ? 0.2 : 0.15);
            grad.append('stop')
                .attr('offset', '100%')
                .attr('stop-color', color)
                .attr('stop-opacity', isNeg ? 0.35 : 0.22);
        });

        const lp = svg
            .append('g')
            .attr('fill', 'none')
            .selectAll('path')
            .data(graphOut.links)
            .join('path')
            .attr('class', 'wm-sk-link')
            .attr('d', sankeyLinkHorizontal())
            .attr('stroke', (d, i) => `url(#wm-sk-full-g-${i})`)
            .attr('stroke-width', (d) => Math.max(1, d.width))
            .attr('stroke-opacity', 1);

        const nG = svg
            .append('g')
            .selectAll('g')
            .data(graphOut.nodes)
            .join('g')
            .attr('class', 'wm-sk-node');

        nG.append('rect')
            .attr('x', (d) => d.x0)
            .attr('y', (d) => d.y0)
            .attr('height', (d) => Math.max(1, d.y1 - d.y0))
            .attr('width', (d) => d.x1 - d.x0)
            .attr('fill', (d) => nodeColor(d.name))
            .attr('rx', 3)
            .attr('opacity', 0.9);

        nG.append('text')
            .attr('x', (d) => (d.x0 < width / 2 ? d.x1 + 8 : d.x0 - 8))
            .attr('y', (d) => (d.y1 + d.y0) / 2 - 1)
            .attr('text-anchor', (d) => (d.x0 < width / 2 ? 'start' : 'end'))
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('font-size', 12)
            .attr('font-weight', 500)
            .attr('fill', '#032d60')
            .text((d) => d.name);

        nG.append('text')
            .attr('x', (d) => (d.x0 < width / 2 ? d.x1 + 8 : d.x0 - 8))
            .attr('y', (d) => (d.y1 + d.y0) / 2 + 12)
            .attr('text-anchor', (d) => (d.x0 < width / 2 ? 'start' : 'end'))
            .attr('font-family', 'system-ui, -apple-system, sans-serif')
            .attr('font-size', 10)
            .attr('fill', '#706e6b')
            .text((d) => `(${pctOfGraph(d.value)})`);

        const tooltip = this.template.querySelector('.wm-sk-tooltip');

        const applyHighlight = (targetNode) => {
            const up = collectAncestors(targetNode);
            const down = collectDescendants(targetNode);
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

        const clearHighlight = () => {
            nG.classed('is-highlighted', false).classed('is-dimmed', false);
            lp.classed('is-highlighted', false).classed('is-dimmed', false);
        };

        const moveTooltip = (event) => {
            if (!tooltip) return;
            // lightning-modal-body sits inside a transformed ancestor,
            // so `position: fixed` on the tooltip anchors to THAT
            // ancestor rather than the viewport — offsetting the
            // tooltip visibly from the cursor. Compute coordinates
            // relative to the tooltip's actual offsetParent (the same
            // element `position: absolute` resolves against) so the
            // tooltip tracks the cursor no matter where lightning-
            // modal decides to render.
            const anchor = tooltip.offsetParent || tooltip.parentElement;
            const aRect = anchor
                ? anchor.getBoundingClientRect()
                : { left: 0, top: 0 };
            let x = event.clientX - aRect.left + 14;
            let y = event.clientY - aRect.top - 8;
            if (event.clientX + 240 > window.innerWidth) {
                x = event.clientX - aRect.left - 250;
            }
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

        const escapeHtml = (str) =>
            String(str).replace(
                /[&<>"']/g,
                (c) =>
                    ({
                        '&': '&amp;',
                        '<': '&lt;',
                        '>': '&gt;',
                        '"': '&quot;',
                        "'": '&#39;'
                    })[c]
            );

        // Walk upstream from a node to collect one string per lineage.
        // Mirrors the compact widget's `upstreamPaths` (workmodeView.js) so
        // the tooltip reads the same way in both views: each path is a
        // single root-to-target chain, not the flattened set of all
        // ancestors joined together (which produced the "Guarantee
        // language, Product Pricing, Product Questions, ..." blob in the
        // previous rendering). Capped to keep the tooltip compact.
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
            return paths
                .slice(0, cap)
                .map((p) => p.map(escapeHtml).join(' &rarr; '));
        };

        nG.select('rect')
            .on('mouseenter', function (event, d) {
                applyHighlight(d);
                // Tooltip HTML mirrors the compact widget's structure
                // (workmodeView.js `outcomeHTML`): swatch + name, an
                // "N conversations" sub, and a "How we got here" paths
                // block. Keeps hover consistent across the expanded modal
                // and the compact card. Class names stay in the modal's
                // own `wm-sk-tt__*` namespace (styled in sankeyModal.css).
                const paths = upstreamPaths(d);
                const swatch = `<span class="wm-sk-tt__swatch" style="background:${nodeColor(d.name)}"></span>`;
                const pathBlock = paths.length
                    ? `<div class="wm-sk-tt__group">` +
                      `<div class="wm-sk-tt__paths-label">How we got here</div>` +
                      paths
                          .map(
                              (p) =>
                                  `<div class="wm-sk-tt__path">${p}</div>`
                          )
                          .join('') +
                      `</div>`
                    : '';
                const html =
                    `<div class="wm-sk-tt__title">${swatch}${escapeHtml(d.name)}</div>` +
                    `<div class="wm-sk-tt__sub">${fmtNum(d.value)} conversations</div>` +
                    pathBlock;
                showTooltip(html);
                moveTooltip(event);
            })
            .on('mousemove', moveTooltip)
            .on('mouseleave', () => {
                clearHighlight();
                hideTooltip();
            });
    }
}
