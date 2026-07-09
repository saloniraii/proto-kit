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

    _rendered = false;

    get isCompetitorPricing() {
        return this.signalId === 'competitor-pricing';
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

        const graph = this.isCompetitorPricing
            ? COMPETITOR_PRICING_FULL
            : this.fallbackGraph;
        if (!graph) return;

        const width = 1180;
        const height = 560;
        const svg = select(svgEl);
        svg.selectAll('*').remove();
        svg.attr('viewBox', `0 0 ${width} ${height}`);

        const layout = d3Sankey()
            .nodeId((d) => d.name)
            .nodeAlign(sankeyJustify)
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

        const defs = svg.append('defs');
        graphOut.links.forEach((d, i) => {
            const targetName =
                typeof d.target === 'object' ? d.target.name : d.target;
            const isNeg = SANKEY_NEG_NODES.has(targetName);
            const grad = defs
                .append('linearGradient')
                .attr('id', `wm-sk-full-g-${i}`)
                .attr('gradientUnits', 'userSpaceOnUse')
                .attr('x1', d.source.x1)
                .attr('x2', d.target.x0);
            if (isNeg) {
                grad.append('stop')
                    .attr('offset', '0%')
                    .attr('stop-color', '#ea001e')
                    .attr('stop-opacity', 0.2);
                grad.append('stop')
                    .attr('offset', '100%')
                    .attr('stop-color', '#ea001e')
                    .attr('stop-opacity', 0.35);
            } else {
                grad.append('stop')
                    .attr('offset', '0%')
                    .attr('stop-color', '#0176d3')
                    .attr('stop-opacity', 0.15);
                grad.append('stop')
                    .attr('offset', '100%')
                    .attr('stop-color', '#0176d3')
                    .attr('stop-opacity', 0.2);
            }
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
            .attr('fill', (d) =>
                SANKEY_NEG_NODES.has(d.name) || SANKEY_WARN_NODES.has(d.name)
                    ? '#ea001e'
                    : '#0176d3'
            )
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
            .text((d) => `(${fmtPct(d.value, SANKEY_TOTAL)})`);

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
            let x = event.clientX + 14;
            let y = event.clientY - 8;
            if (x + 240 > window.innerWidth) {
                x = event.clientX - 250;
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

        nG.select('rect')
            .on('mouseenter', function (event, d) {
                applyHighlight(d);
                const up = collectAncestors(d);
                const upstream = Array.from(up.nodes)
                    .filter((x) => x !== d)
                    .map((x) => escapeHtml(x.name))
                    .join(' → ');
                const html =
                    `<div class="wm-sk-tt__title">${escapeHtml(d.name)}</div>` +
                    `<div class="wm-sk-tt__row"><span class="wm-sk-tt__label">Volume</span><span class="wm-sk-tt__val">${fmtNum(d.value)}</span></div>` +
                    `<div class="wm-sk-tt__row"><span class="wm-sk-tt__label">% of Total</span><span class="wm-sk-tt__val">${fmtPct(d.value, SANKEY_TOTAL)}</span></div>` +
                    (upstream
                        ? `<div class="wm-sk-tt__group"><div class="wm-sk-tt__label">Upstream</div><div class="wm-sk-tt__chain">${upstream}</div></div>`
                        : '');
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
