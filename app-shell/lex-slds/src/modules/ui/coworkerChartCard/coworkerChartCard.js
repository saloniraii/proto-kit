import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-chart-card — the Analytics/Pulse agent's metric-card response node.
 * Reproduces the SHAPE of the shipped chart embed (codesearch of p4/262-patch):
 * analytics_business_user/embeddedMetric (a.k.a. analytics_metric_card/metricDisplay)
 * driven by a display-flags struct { value, comparison, chart, goals, insights },
 * whose chart region embeds analytics_business_user_visualization/insightsVisualization.
 * That component consumes an InsightsSpec { domain, granularity, objects[], type
 * (timeSeries|discreteCategories|rawRows), vizHint (BAR|FUNNEL|LINE|STACKED_BAR|TABLE) }
 * and its getModuleName maps BAR/STACKED_BAR → a bar chart and LINE → a timeline chart,
 * while FUNNEL and TABLE throw "not yet supported".
 *
 * GROUNDING / SCOPE:
 *  - This lives on a SEPARATE "Analytics agent" surface and is GATED OFF in production
 *    (PulseOnMonarch, default off). In the prototype the integrator wraps it in a
 *    "Preview" badge — this component does not badge itself.
 *  - The real render engine is the internal Eclair / pulse-* charting stack, which is
 *    internal-only and MUST NOT be imported. This is a LIGHTWEIGHT stand-in that draws
 *    the chart with hand-computed inline SVG geometry (bar rects / a line polyline) so
 *    the response node reads faithfully without the real engine. No pulse-*, Eclair, or
 *    analytics_* module is referenced.
 *
 * Regions (top → bottom): HEADER (metric label + non-functional menu affordance),
 * BAN (big aggregate number) + COMPARISON delta row, and the CHART region (gated behind
 * the local `displayChart` flag).
 *
 * Mirrors the shipped 'visualizationloaded' event: fires once, on first render, so the
 * integrator can react to the chart being drawn.
 *
 * @api metricLabel  header title, e.g. "Pipeline by Stage".
 * @api banValue     the big aggregate number, PRE-FORMATTED, e.g. "$1.2M".
 * @api comparison   { label, direction: 'up'|'down'|'flat' } | null — the delta row.
 * @api spec         InsightsSpec-ish fixture: { vizHint: 'bar'|'stackedBar'|'line'|'funnel'
 *                    |'table', type: 'timeSeries'|'discreteCategories',
 *                    objects: [{ data: [[label, numericValue], ...] }] }. The chart reads
 *                    spec.objects[0].data as [label, value] pairs.
 * @api hideChart   opt-out flag to suppress the chart region (default false, so
 *                  the chart shows by default; the template gates on the derived
 *                  `displayChart` getter — LWC1099 forbids a true-defaulted
 *                  boolean @api).
 */

// Fixed SVG canvas. Bars/points are computed against this viewBox so the SVG can scale
// to 100% width via the viewBox while the geometry stays in unit space.
const VIEW_W = 320;
const VIEW_H = 160;
const AXIS_H = 24; // reserved at the bottom for x-axis labels
const BAR_GAP = 12; // horizontal gap between bars
const SIDE_PAD = 8; // left/right padding inside the plot
const PLOT_TOP = 8; // top padding so the tallest bar/point isn't flush to the edge

export default class CoworkerChartCard extends LightningElement {
    @api metricLabel = '';
    @api banValue = '';
    // LWC maps @api booleans to HTML boolean attributes, which must default to
    // false (LWC1099). We want the chart shown by default, so the public flag is
    // an opt-OUT `hideChart`, and the template gates on the derived `displayChart`.
    @api hideChart = false;

    get displayChart() {
        return !this.hideChart;
    }

    _comparison = null;
    _spec = {};
    _visualizationLoadedFired = false;

    @api
    get comparison() {
        return this._comparison;
    }
    set comparison(val) {
        this._comparison = val || null;
    }

    @api
    get spec() {
        return this._spec;
    }
    set spec(val) {
        this._spec = val || {};
    }

    // ── vizHint routing (mirrors getModuleName: BAR/STACKED_BAR → bar, LINE → timeline,
    // FUNNEL/TABLE → "not yet supported"). Normalized to be case-insensitive so a fixture
    // may pass 'BAR' or 'bar'. ──────────────────────────────────────────────────────────
    get _vizHint() {
        return (this._spec.vizHint || '').toLowerCase();
    }

    get isBar() {
        return this._vizHint === 'bar' || this._vizHint === 'stackedbar';
    }

    get isLine() {
        return this._vizHint === 'line';
    }

    get isUnsupported() {
        return this._vizHint === 'funnel' || this._vizHint === 'table';
    }

    // The [label, value] pairs the chart draws. Defensive: only finite numeric values.
    get _data() {
        const objects = Array.isArray(this._spec.objects) ? this._spec.objects : [];
        const first = objects[0];
        const rows = first && Array.isArray(first.data) ? first.data : [];
        return rows
            .map((row) => ({
                label: Array.isArray(row) ? String(row[0]) : '',
                value: Array.isArray(row) ? Number(row[1]) : NaN,
            }))
            .filter((r) => Number.isFinite(r.value));
    }

    get _maxValue() {
        const max = this._data.reduce((m, r) => (r.value > m ? r.value : m), 0);
        // Guard against an all-zero / empty series producing a divide-by-zero later.
        return max > 0 ? max : 1;
    }

    // ── Bar geometry. Returns [{ x, y, width, height, label, value, labelX, labelY }] in
    // viewBox units. Heights scale to the max value; the bottom AXIS_H is reserved for
    // labels so bars never overlap them. ────────────────────────────────────────────────
    get bars() {
        const data = this._data;
        if (data.length === 0) {
            return [];
        }
        const plotH = VIEW_H - AXIS_H - PLOT_TOP;
        const usableW = VIEW_W - SIDE_PAD * 2 - BAR_GAP * (data.length - 1);
        const barW = usableW / data.length;
        const baseline = VIEW_H - AXIS_H;
        return data.map((r, i) => {
            const height = (r.value / this._maxValue) * plotH;
            const x = SIDE_PAD + i * (barW + BAR_GAP);
            const y = baseline - height;
            return {
                key: `bar-${i}`,
                x,
                y,
                width: barW,
                height,
                label: r.label,
                value: r.value,
                labelX: x + barW / 2,
                labelY: VIEW_H - AXIS_H / 3,
            };
        });
    }

    // ── Line geometry. Returns an SVG points string "x1,y1 x2,y2 ..." plus the x-axis
    // label anchors. Points spread evenly across the plot width. ──────────────────────────
    get _linePoints() {
        const data = this._data;
        if (data.length === 0) {
            return [];
        }
        const plotH = VIEW_H - AXIS_H - PLOT_TOP;
        const baseline = VIEW_H - AXIS_H;
        const usableW = VIEW_W - SIDE_PAD * 2;
        const step = data.length > 1 ? usableW / (data.length - 1) : 0;
        return data.map((r, i) => {
            const x = data.length > 1 ? SIDE_PAD + i * step : VIEW_W / 2;
            const y = baseline - (r.value / this._maxValue) * plotH;
            return { key: `pt-${i}`, x, y, label: r.label, value: r.value, labelY: VIEW_H - AXIS_H / 3 };
        });
    }

    get linePoints() {
        return this._linePoints.map((p) => `${p.x},${p.y}`).join(' ');
    }

    // Point markers + x-axis labels for the line chart (template can't index into a string).
    get lineNodes() {
        return this._linePoints;
    }

    get viewBox() {
        return `0 0 ${VIEW_W} ${VIEW_H}`;
    }

    // ── Comparison delta styling. up → success/green, down → error/red, flat → neutral.
    get comparisonClass() {
        const dir = this._comparison && this._comparison.direction;
        if (dir === 'up') {
            return 'chart-card__delta chart-card__delta_up';
        }
        if (dir === 'down') {
            return 'chart-card__delta chart-card__delta_down';
        }
        return 'chart-card__delta chart-card__delta_flat';
    }

    get comparisonIcon() {
        const dir = this._comparison && this._comparison.direction;
        if (dir === 'up') {
            return 'utility:arrowup';
        }
        if (dir === 'down') {
            return 'utility:arrowdown';
        }
        return 'utility:dash';
    }

    get comparisonLabel() {
        return (this._comparison && this._comparison.label) || '';
    }

    get hasComparison() {
        return !!(this._comparison && this._comparison.label);
    }

    // Fire 'visualizationloaded' exactly once, mirroring the shipped insightsVisualization
    // event, so the integrator can hook the chart being drawn.
    renderedCallback() {
        if (this._visualizationLoadedFired) {
            return;
        }
        this._visualizationLoadedFired = true;
        this.dispatchEvent(new CustomEvent('visualizationloaded', { bubbles: true, composed: true }));
    }
}
