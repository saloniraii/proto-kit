import { LightningElement, api } from 'lwc';
import Chart from 'chart.js/auto';
import { S2 } from 'ui/chartTheme';

/**
 * Signal-rate line chart for a fixed cluster: 30 days before the fix, a
 * dashed marker on the ship date, then 30 days after. Chart.js with the
 * same axis treatment as the Overview metric cards (`ui-chart-metric-card`)
 * so the two read as one kind of chart.
 *
 * @api beforeSeries - number[] daily rate for the 30 days before the fix
 * @api afterSeries  - number[] daily rate for the 30 days after
 * @api shippedOn    - ship date, e.g. '2026-06-15'
 * @api yUnit        - suffix on y-axis ticks, e.g. '/day'
 *
 * Before and after are categories here, not judgements, so they carry the
 * same two colors the before/after volume bars use above the chart. The
 * verdict and the deltas carry the good/bad reading.
 */

// Fallbacks only. The live values come from --wm-trend-before-color and
// --wm-trend-after-color, which the pane defines and custom-property
// inheritance carries across the shadow boundary. Canvas cannot read a CSS
// variable, so they are resolved once at init.
const BEFORE_COLOR = '#2a7efe';
const AFTER_COLOR = '#9050e9';
const FILL_ALPHA = 0.1;
const TICK_FONT = {
    size: 10,
    family: 'var(--slds-g-font-family-base, system-ui, sans-serif)'
};

/** '#2a7efe' → 'rgba(42, 126, 254, 0.1)'. Anything else passes through. */
function withAlpha(color, alpha) {
    const hex = (color ?? '').trim().match(/^#([0-9a-f]{6})$/i);
    if (!hex) return color;
    const int = parseInt(hex[1], 16);
    /* eslint-disable no-bitwise */
    const r = (int >> 16) & 255;
    const g = (int >> 8) & 255;
    const b = int & 255;
    /* eslint-enable no-bitwise */
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default class FixTrendChart extends LightningElement {
    @api yUnit = '/day';
    /** Fixed ceiling for the y axis. Left off, Chart.js scales to the data,
     * which makes two signals with different peaks look alike. */
    @api yMax;

    _shippedOn = '';
    _before = [];
    _after = [];
    _labelCache = [];
    _initAttempts = 0;
    chart = null;

    /** Ship date. Drives both the marker and the date labels on the x axis,
     * so a change has to redraw rather than only re-label. */
    @api
    get shippedOn() {
        return this._shippedOn;
    }
    set shippedOn(value) {
        this._shippedOn = value ?? '';
        this._applyUpdate();
    }

    @api
    get beforeSeries() {
        return this._before;
    }
    set beforeSeries(value) {
        this._before = Array.isArray(value) ? [...value] : [];
        this._applyUpdate();
    }

    @api
    get afterSeries() {
        return this._after;
    }
    set afterSeries(value) {
        this._after = Array.isArray(value) ? [...value] : [];
        this._applyUpdate();
    }

    get hasData() {
        return this._before.length > 1 && this._after.length > 1;
    }

    get ariaLabel() {
        return `Signal rate for the 30 days before and after the fix shipped ${this.shippedOn}`;
    }

    renderedCallback() {
        if (this.chart || !this.hasData) return;
        // One frame so the pane finishes layout before Chart.js measures.
        requestAnimationFrame(() => this._init());
    }

    disconnectedCallback() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    /** Index the after-window starts at, which is where the marker sits. */
    get _markerIndex() {
        return this._before.length;
    }

    /** `yMax` as a number, or undefined so Chart.js keeps auto-scaling. An
     * attribute arrives as a string, and an empty one must not read as 0. */
    get _resolvedYMax() {
        if (this.yMax === null || this.yMax === undefined || this.yMax === '') {
            return undefined;
        }
        const max = Number(this.yMax);
        return Number.isFinite(max) && max > 0 ? max : undefined;
    }

    /** Last index in the combined window, for the closing x tick. */
    get _lastIndex() {
        return this._labelCache.length - 1;
    }

    /** One 'MMM D' label per day across both windows. */
    get _labels() {
        const total = this._before.length + this._after.length;
        const ship = new Date(`${this.shippedOn}T00:00:00`);
        const valid = !Number.isNaN(ship.getTime());
        const fmt = new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric'
        });
        return Array.from({ length: total }, (_, i) => {
            if (!valid) return String(i + 1);
            const day = new Date(ship);
            day.setDate(day.getDate() + (i - this._markerIndex));
            return fmt.format(day);
        });
    }

    /** Before values, then nulls so the line stops at the ship date. */
    get _beforeData() {
        return [...this._before, ...this._after.map(() => null)];
    }

    /** Nulls, then after values, so the second line starts at the marker. */
    get _afterData() {
        return [...this._before.map(() => null), ...this._after];
    }

    _applyUpdate() {
        if (!this.chart || !this.hasData) return;
        this._labelCache = this._labels;
        this.chart.data.labels = [...this._labelCache];
        this.chart.data.datasets[0].data = this._beforeData;
        this.chart.data.datasets[1].data = this._afterData;
        this.chart.update();
    }

    _init() {
        const canvas = this.template?.querySelector('canvas.ftc__canvas');
        if (!canvas) {
            if (this._initAttempts < 5) {
                this._initAttempts += 1;
                setTimeout(() => this._init(), 50);
            }
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        this._labelCache = this._labels;
        const labels = [...this._labelCache];
        const beforeColor = this._resolveColor('--wm-trend-before-color', BEFORE_COLOR);
        const afterColor = this._resolveColor('--wm-trend-after-color', AFTER_COLOR);

        try {
            this.chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Before fix',
                            data: this._beforeData,
                            borderColor: beforeColor,
                            backgroundColor: withAlpha(beforeColor, FILL_ALPHA),
                            borderWidth: 2,
                            tension: 0,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            fill: true,
                            spanGaps: false
                        },
                        {
                            label: 'After fix',
                            data: this._afterData,
                            borderColor: afterColor,
                            backgroundColor: withAlpha(afterColor, FILL_ALPHA),
                            borderWidth: 2,
                            tension: 0,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            fill: true,
                            spanGaps: false
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { duration: 400, easing: 'easeOutQuart' },
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            enabled: true,
                            backgroundColor: S2.tooltipBg,
                            titleColor: S2.white,
                            bodyColor: S2.white,
                            displayColors: false,
                            callbacks: {
                                label: (item) =>
                                    `${item.dataset.label}: ${item.parsed.y.toFixed(1)}${this.yUnit}`
                            }
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            grid: { display: false },
                            ticks: {
                                color: (item) =>
                                    item.tick?.value === this._markerIndex
                                        ? S2.accent
                                        : S2.onSurface1,
                                font: TICK_FONT,
                                maxRotation: 0,
                                autoSkip: false,
                                align: 'inner',
                                // Reads the live label cache, not the array
                                // captured at init, so switching signals
                                // re-dates the axis.
                                callback: (value) => {
                                    if (value === 0) return this._labelCache[0];
                                    if (value === this._markerIndex) {
                                        return `Fix shipped ${this.shippedOn}`;
                                    }
                                    if (value === this._lastIndex) {
                                        return this._labelCache[this._lastIndex];
                                    }
                                    return '';
                                }
                            },
                            // Three ticks only: window start, ship date, window
                            // end. Same trimming the Overview cards do, which
                            // keep first and last.
                            afterBuildTicks: (axis) => {
                                const keep = new Set([0, this._markerIndex, this._lastIndex]);
                                axis.ticks = axis.ticks.filter((t) => keep.has(t.value));
                            },
                            border: { display: true, color: S2.border1 }
                        },
                        y: {
                            display: true,
                            grid: {
                                display: true,
                                color: 'rgba(0,0,0,0.06)',
                                drawTicks: false
                            },
                            ticks: {
                                color: S2.onSurface1,
                                font: TICK_FONT,
                                padding: 4,
                                align: 'start',
                                callback: (val) =>
                                    `${Math.round(Number(val) * 10) / 10}${this.yUnit}`
                            },
                            afterBuildTicks: (axis) => {
                                if (!axis.ticks.length) return;
                                axis.ticks = [axis.ticks[axis.ticks.length - 1]];
                            },
                            afterFit: (axis) => {
                                axis.width = Math.max(axis.width, 42);
                            },
                            min: 0,
                            max: this._resolvedYMax
                        }
                    },
                    layout: { padding: { top: 16, right: 16, bottom: 8, left: 6 } }
                },
                plugins: [this._buildMarkerPlugin(), this._buildZeroLabelPlugin()]
            });
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('[fixTrendChart] Failed to init Chart.js:', err);
        }
    }

    /**
     * Reads a custom property off the host. Only plain hex or rgb values
     * are usable on canvas, so anything else (an unresolved var, a
     * light-dark() pair) falls back to the literal.
     */
    _resolveColor(prop, fallback) {
        const host = this.template?.host;
        if (!host) return fallback;
        const value = getComputedStyle(host).getPropertyValue(prop).trim();
        return /^(#[0-9a-f]{3,8}|rgba?\()/i.test(value) ? value : fallback;
    }

    /** Dashed vertical line plus a dot on the ship date. */
    _buildMarkerPlugin() {
        return {
            id: 'fixMarker',
            afterDatasetsDraw: (chart) => {
                const xAxis = chart.scales.x;
                if (!xAxis) return;
                // Half a step left of the first after-fix point, so the line
                // lands in the gap between the two windows rather than
                // clipping the start of the after area.
                const x = xAxis.getPixelForValue(this._markerIndex - 0.5);
                const { top, bottom } = chart.chartArea;
                const ctx = chart.ctx;
                ctx.save();
                ctx.beginPath();
                ctx.setLineDash([4, 3]);
                ctx.strokeStyle = S2.accent;
                ctx.lineWidth = 1;
                ctx.moveTo(x, top);
                ctx.lineTo(x, bottom);
                ctx.stroke();
                ctx.restore();
                ctx.save();
                ctx.beginPath();
                ctx.arc(x, top, 4, 0, Math.PI * 2);
                ctx.fillStyle = S2.accent;
                ctx.fill();
                ctx.restore();
            }
        };
    }

    /** Baseline zero, drawn the way the Overview cards draw theirs. */
    _buildZeroLabelPlugin() {
        return {
            id: 'zeroLabel',
            afterDraw: (chart) => {
                const yAxis = chart.scales.y;
                const xAxis = chart.scales.x;
                if (!yAxis) return;
                const y = yAxis.getPixelForValue(0) - 2;
                const x = xAxis ? xAxis.left : chart.chartArea.left;
                const ctx = chart.ctx;
                ctx.save();
                ctx.fillStyle = S2.onSurface1;
                ctx.font = '10px var(--slds-g-font-family-base, "Salesforce Sans", system-ui, sans-serif)';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'bottom';
                ctx.fillText('0', x - 4, y);
                ctx.restore();
            }
        };
    }
}
