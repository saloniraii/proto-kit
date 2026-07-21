import { LightningElement, api } from 'lwc';
import Chart from 'chart.js/auto';

/**
 * Metric card with a single-row horizontal stacked bar ("line") built
 * with Chart.js. Reuses the visual header of ui-chart-metric-card (label,
 * value, change chip, change note, optional menu) so the two card types
 * read as a single family, and adds a rounded segment bar plus dot-legend
 * below.
 *
 * @api label            - small header label
 * @api value            - big number
 * @api changePercent    - e.g. "+12%"
 * @api changeDirection  - 'up' | 'down' | 'neutral' (drives color of change %)
 * @api changeNote       - e.g. "vs last week"
 * @api hasMenu          - if true, renders the top-right lightning-button-menu
 * @api segments         - array of `{ key, label, value, color }`
 *                         Same shape as ui-donut-card. `value` is unit-agnostic;
 *                         Chart.js normalizes internally.
 */

const DIRECTION_UP = 'up';
const DIRECTION_DOWN = 'down';

// Pill-radius for the first and last stacked segments so the whole bar
// renders as a rounded pill (image reference).
const PILL_RADIUS = 999;

export default class LineMetricCard extends LightningElement {
    @api label = '';
    @api value = '';
    @api changePercent = '';
    @api changeDirection = '';
    @api changeNote = '';
    @api hasMenu = false;

    _segments = [];
    _initAttempts = 0;
    chart = null;

    @api
    get segments() {
        return this._segments;
    }
    set segments(value) {
        this._segments = Array.isArray(value) ? [...value] : [];
        if (this.chart) {
            this.applyDataUpdate();
        }
    }

    get ariaLabel() {
        return `${this.label} composition`;
    }

    get hasData() {
        return this._segments.length > 0;
    }

    get changePercentClass() {
        const base = 'line-metric-card__change-percent';
        if (this.changeDirection === DIRECTION_UP) return `${base} line-metric-card__change-percent_up`;
        if (this.changeDirection === DIRECTION_DOWN) return `${base} line-metric-card__change-percent_down`;
        return base;
    }

    get legendItems() {
        return this._segments.map((s) => ({
            key: s.key ?? s.label,
            label: s.label ?? '',
            swatchStyle: `background-color: ${s.color};`,
        }));
    }

    renderedCallback() {
        if (this.chart || !this.hasData) return;
        // Defer to next frame so the tab/panel finishes layout before Chart.js
        // measures dimensions, matching what chartMetricCard does.
        requestAnimationFrame(() => this.initChart());
    }

    disconnectedCallback() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    applyDataUpdate() {
        this.chart.data.datasets = this._buildDatasets();
        this.chart.update();
    }

    _buildDatasets() {
        const last = this._segments.length - 1;
        return this._segments.map((s, i) => ({
            label: s.label ?? '',
            data: [s.value],
            backgroundColor: s.color,
            borderColor: s.color,
            borderSkipped: false,
            borderWidth: 0,
            // Round only the outer corners so all segments together form one pill.
            borderRadius: {
                topLeft: i === 0 ? PILL_RADIUS : 0,
                bottomLeft: i === 0 ? PILL_RADIUS : 0,
                topRight: i === last ? PILL_RADIUS : 0,
                bottomRight: i === last ? PILL_RADIUS : 0,
            },
            barPercentage: 1,
            categoryPercentage: 1,
        }));
    }

    initChart() {
        const canvas = this.template?.querySelector('canvas.line-metric-card__canvas');
        if (!canvas) {
            if (this._initAttempts < 5) {
                this._initAttempts += 1;
                setTimeout(() => this.initChart(), 50);
            }
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        try {
            this.chart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: [''],
                    datasets: this._buildDatasets(),
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { duration: 300, easing: 'easeOutQuart' },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            enabled: true,
                            displayColors: false,
                            callbacks: {
                                label: (ctxItem) => `${ctxItem.dataset.label}: ${ctxItem.parsed.x}`,
                            },
                        },
                    },
                    scales: {
                        x: { stacked: true, display: false, beginAtZero: true },
                        y: { stacked: true, display: false },
                    },
                    layout: { padding: 0 },
                },
            });
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('[lineMetricCard] Failed to init Chart.js:', err);
        }
    }

    handleMenuSelect(event) {
        this.dispatchEvent(
            new CustomEvent('menuselect', {
                detail: { value: event.detail.value },
                bubbles: true,
                composed: true,
            })
        );
    }
}
