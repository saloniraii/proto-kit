import { LightningElement, api } from 'lwc';
import Chart from 'chart.js/auto';
import { S2 } from 'ui/chartTheme';

const DIRECTION_UP = 'up';
const DIRECTION_DOWN = 'down';
const GOAL_COLOR = S2.success;
const LINE_COLOR = S2.accent;
const CHANGE_UP_COLOR = '#0B827C';
const CHANGE_DOWN_COLOR = S2.error;

/**
 * Chart-heavy metric card. Bigger chart area than `ui-metric-card`, with
 * visible x/y axes, an optional horizontal goal line, and an optional peak
 * marker + numeric label drawn via a small Chart.js afterDatasetsDraw plugin.
 *
 * @api label            - small header label
 * @api value            - big number
 * @api changePercent    - e.g. "+12%"
 * @api changeDirection  - 'up' | 'down' | 'neutral' (drives color)
 * @api changeNote       - e.g. "vs last week"
 * @api hasMenu          - if true, renders the top-right lightning-button-menu
 * @api chartData        - number[]
 * @api chartLabels      - string[] (same length as chartData; only first + last shown)
 * @api chartGoal        - optional number; draws a horizontal green goal line
 * @api chartHighlightPeak - if true, marks the max value with a filled point + numeric label
 */
export default class ChartMetricCard extends LightningElement {
    @api label = '';
    @api value = '';
    @api changePercent = '';
    @api changeDirection = '';
    @api changeNote = '';
    @api hasMenu = false;
    @api chartGoal;
    @api chartHighlightPeak = false;
    @api chartHighlightLast = false;
    @api hideChart = false;
    @api chartYFormat = 'percent';
    @api chartYMaxOnly = false;

    _chartData = null;
    _chartLabels = null;
    _initAttempts = 0;
    chart = null;
    chartInitialized = false;

    @api
    get chartData() {
        return this._chartData;
    }
    set chartData(value) {
        this._chartData = Array.isArray(value) ? [...value] : null;
        if (this.chart && this._chartData) {
            this.applyDataUpdate();
        }
    }

    @api
    get chartLabels() {
        return this._chartLabels;
    }
    set chartLabels(value) {
        this._chartLabels = Array.isArray(value) ? [...value] : null;
        if (this.chart && this._chartLabels) {
            this.chart.data.labels = [...this._chartLabels];
            this.chart.update();
        }
    }

    get ariaLabel() {
        return `${this.label} trend`;
    }

    get hasData() {
        return Array.isArray(this._chartData) && this._chartData.length > 1;
    }

    get showChart() {
        return !this.hideChart;
    }

    get cardClass() {
        const base = 'slds-card slds-card_boundary chart-metric-card';
        return this.hideChart ? `${base} chart-metric-card--no-chart` : base;
    }

    get changePercentClass() {
        const base = 'chart-metric-card__change-percent';
        if (this.changeDirection === DIRECTION_UP) return `${base} chart-metric-card__change-percent_up`;
        if (this.changeDirection === DIRECTION_DOWN) return `${base} chart-metric-card__change-percent_down`;
        return base;
    }

    renderedCallback() {
        if (this.chartInitialized || !this.hasData) return;
        this.chartInitialized = true;
        // Defer one frame so the tab panel finishes layout before Chart.js measures dimensions
        requestAnimationFrame(() => this.initChart());
    }

    disconnectedCallback() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    applyDataUpdate() {
        const pointConfig = this.computePointConfig();
        this.chart.data.datasets[0].data = [...this._chartData];
        this.chart.data.datasets[0].pointRadius = pointConfig.radii;
        this.chart.data.datasets[0].pointBackgroundColor = pointConfig.colors;
        this.chart.update();
    }

    computePointConfig() {
        const data = this._chartData || [];
        if (!this.chartHighlightPeak || data.length === 0) {
            return {
                radii: data.map(() => 0),
                colors: data.map(() => LINE_COLOR)
            };
        }
        let peakIndex = 0;
        for (let i = 1; i < data.length; i += 1) {
            if (data[i] > data[peakIndex]) peakIndex = i;
        }
        return {
            radii: data.map((_, i) => (i === peakIndex ? 5 : 0)),
            colors: data.map(() => LINE_COLOR),
            peakIndex
        };
    }

    initChart() {
        const canvas = this.template?.querySelector('canvas.chart-metric-card__canvas');
        if (!canvas) {
            if (this._initAttempts < 5) {
                this._initAttempts += 1;
                setTimeout(() => this.initChart(), 50);
            }
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const pointConfig = this.computePointConfig();
        const labels = this._chartLabels && this._chartLabels.length === this._chartData.length
            ? [...this._chartLabels]
            : this._chartData.map((_, i) => String(i + 1));

        const datasets = [];

        if (this.chartHighlightLast && this._chartData.length > 1) {
            const n = this._chartData.length;
            // Blue main line: all points, last value nulled out so the segment stops
            const mainData = [...this._chartData];
            mainData[n - 1] = null;
            datasets.push({
                label: this.label,
                data: mainData,
                borderColor: LINE_COLOR,
                backgroundColor: 'transparent',
                borderWidth: 2,
                tension: 0,
                pointRadius: 0,
                pointHoverRadius: 4,
                fill: false,
                order: 3,
                spanGaps: false
            });
            // Pink final segment: only last two points, rest null
            const lastData = this._chartData.map((v, i) => (i >= n - 2 ? v : null));
            datasets.push({
                label: `${this.label}_last`,
                data: lastData,
                borderColor: S2.error,
                backgroundColor: 'transparent',
                borderWidth: 2.5,
                tension: 0,
                pointRadius: lastData.map((v, i) => (i === n - 1 ? 6 : 0)),
                pointBackgroundColor: S2.error,
                pointBorderColor: S2.surface1,
                pointBorderWidth: 2,
                pointHoverRadius: 6,
                fill: false,
                order: 2,
                spanGaps: false
            });
        } else {
            datasets.push({
                label: this.label,
                data: [...this._chartData],
                borderColor: LINE_COLOR,
                backgroundColor: 'rgba(73, 146, 254, 0.08)',
                borderWidth: 2,
                tension: 0,
                pointRadius: 0,
                pointBackgroundColor: LINE_COLOR,
                pointBorderColor: S2.surface1,
                pointBorderWidth: 1.5,
                pointHoverRadius: 5,
                fill: true,
                order: 2
            });
        }

        if (typeof this.chartGoal === 'number') {
            datasets.push({
                label: 'Goal',
                data: labels.map(() => this.chartGoal),
                borderColor: GOAL_COLOR,
                borderWidth: 1.5,
                borderDash: [4, 4],
                pointRadius: 0,
                pointHoverRadius: 0,
                fill: false,
                order: 1,
                spanGaps: true
            });
        }

        const plugins = [this.buildZeroLabelPlugin()];
        if (this.chartHighlightPeak) {
            plugins.push(this.buildPeakLabelPlugin());
        }
        if (this.chartHighlightLast) {
            plugins.push(this.buildLastLabelPlugin());
        }
        if (typeof this.chartGoal === 'number') {
            plugins.push(this.buildGoalLabelPlugin());
        }

        try {
            this.chart = new Chart(ctx, {
                type: 'line',
                data: { labels, datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { duration: 400, easing: 'easeOutQuart' },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            enabled: true,
                            backgroundColor: S2.tooltipBg,
                            titleColor: S2.white,
                            bodyColor: S2.white,
                            displayColors: false,
                            callbacks: {
                                label: (ctxItem) => {
                                    if (ctxItem.dataset.label === 'Goal') return null;
                                    return `${ctxItem.dataset.label}: ${ctxItem.parsed.y}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            grid: { display: false },
                            ticks: {
                                color: S2.onSurface1,
                                font: { size: 10, family: 'var(--slds-g-font-family-base, system-ui, sans-serif)' },
                                maxRotation: 0,
                                autoSkip: false,
                                align: 'inner'
                            },
                            afterBuildTicks: (axis) => {
                                if (axis.ticks.length > 2) {
                                    axis.ticks = [axis.ticks[0], axis.ticks[axis.ticks.length - 1]];
                                }
                            },
                            border: { display: true, color: S2.border1 }
                        },
                        y: {
                            display: true,
                            grid: {
                                display: !this.chartYMaxOnly,
                                color: 'rgba(0,0,0,0.06)',
                                drawTicks: false
                            },
                            ticks: {
                                color: S2.onSurface1,
                                font: { size: 10, family: 'var(--slds-g-font-family-base, system-ui, sans-serif)' },
                                padding: 4,
                                align: 'start',
                                callback: (val) => {
                                    if (this.chartYFormat === 'k') return `${Math.round(val / 1000)}k`;
                                    if (this.chartYFormat === 'number') return Number(val).toLocaleString();
                                    return `${Math.round(val)}%`;
                                }
                            },
                            afterBuildTicks: (axis) => {
                                if (!axis.ticks.length) return;
                                if (this.chartYMaxOnly) {
                                    axis.ticks = [axis.ticks[axis.ticks.length - 1]];
                                } else {
                                    const top = axis.ticks[axis.ticks.length - 1];
                                    axis.ticks = [top];
                                }
                            },
                            afterFit: (axis) => { axis.width = Math.max(axis.width, 36); },
                            min: 0
                        }
                    },
                    layout: { padding: { top: this.chartYMaxOnly ? 16 : 8, right: 16, bottom: 16, left: 6 } }
                },
                plugins
            });
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('[chartMetricCard] Failed to init Chart.js:', err);
        }
    }

    buildPeakLabelPlugin() {
        return {
            id: 'peakLabel',
            afterDatasetsDraw: (chart) => {
                const dataset = chart.data.datasets[0];
                const meta = chart.getDatasetMeta(0);
                if (!meta || !meta.data.length) return;
                const values = dataset.data;
                let peakIndex = 0;
                for (let i = 1; i < values.length; i += 1) {
                    if (values[i] > values[peakIndex]) peakIndex = i;
                }
                const point = meta.data[peakIndex];
                if (!point) return;
                const ctx = chart.ctx;
                // filled dot
                ctx.save();
                ctx.beginPath();
                ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
                ctx.fillStyle = LINE_COLOR;
                ctx.fill();
                ctx.strokeStyle = S2.surface1;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
                // value label to the right
                ctx.save();
                ctx.fillStyle = S2.onSurface2;
                ctx.font = "500 11px 'Salesforce Sans', system-ui, sans-serif";
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${values[peakIndex]}%`, point.x + 10, point.y);
                ctx.restore();
            }
        };
    }

    buildGoalLabelPlugin() {
        return {
            id: 'goalLabel',
            afterDatasetsDraw: (chart) => {
                const goalDatasetIndex = chart.data.datasets.findIndex((d) => d.label === 'Goal');
                if (goalDatasetIndex < 0) return;
                const meta = chart.getDatasetMeta(goalDatasetIndex);
                if (!meta || !meta.data.length) return;
                const first = meta.data[0];
                if (!first) return;
                const ctx = chart.ctx;
                ctx.save();
                ctx.fillStyle = GOAL_COLOR;
                ctx.font = "500 11px 'Salesforce Sans', system-ui, sans-serif";
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                ctx.fillText('Goal', first.x + 4, first.y - 3);
                ctx.restore();
            }
        };
    }

    buildLastLabelPlugin() {
        return {
            id: 'lastLabel',
            afterDatasetsDraw: (chart) => {
                // Find the green "last segment" dataset
                const dsIndex = chart.data.datasets.findIndex(
                    (d) => d.label && d.label.endsWith('_last')
                );
                if (dsIndex < 0) return;
                const meta = chart.getDatasetMeta(dsIndex);
                if (!meta || !meta.data.length) return;
                // Last non-null point element
                const lastPoint = [...meta.data].reverse().find((p) => p && p.x != null);
                if (!lastPoint) return;
                const lastValue = this._chartData[this._chartData.length - 1];
                const ctx = chart.ctx;
                ctx.save();
                ctx.fillStyle = S2.onSurface2;
                ctx.font = "500 11px 'Salesforce Sans', system-ui, sans-serif";
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${lastValue}%`, lastPoint.x + 10, lastPoint.y);
                ctx.restore();
            }
        };
    }

    buildZeroLabelPlugin() {
        return {
            id: 'zeroLabel',
            afterDraw: (chart) => {
                const yAxis = chart.scales.y;
                if (!yAxis) return;
                const xAxis = chart.scales.x;
                const y = yAxis.getPixelForValue(0) - 2;
                const x = xAxis ? xAxis.left : chart.chartArea.left;
                const ctx = chart.ctx;
                ctx.save();
                ctx.fillStyle = S2.onSurface1;
                ctx.font = `10px var(--slds-g-font-family-base, "Salesforce Sans", system-ui, sans-serif)`;
                ctx.textAlign = 'right';
                ctx.textBaseline = 'bottom';
                ctx.fillText('0', x - 4, y);
                ctx.restore();
            }
        };
    }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('menuselect', {
                detail: { value: event.detail.value },
                bubbles: true,
                composed: true
            })
        );
    }
}
