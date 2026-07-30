import { LightningElement, api } from 'lwc';
import Chart from 'chart.js/auto';
import { S2 } from 'ui/chartTheme';

const DEFAULT_SEGMENTS = [
    { key: 'engaged',        label: 'Engaged',        value: 45, color: '#4C9BF5' },
    { key: 'qualified',      label: 'Qualified',      value: 30, color: '#CC33FF' },
    { key: 'meeting-booked', label: 'Meeting Booked', value: 15, color: '#0B827C' },
    { key: 'cancelled',      label: 'Cancelled',      value: 8,  color: '#3D3DC4' },
    { key: 'not-engaged',    label: 'Not Engaged',    value: 12, color: '#E85C4A' },
];

/**
 * Donut chart card — thick ring, legend on the right, total above legend.
 *
 * @api title     - card title
 * @api segments  - array of { key, label, value, color? }
 * @api centered  - centre the ring + legend instead of filling the card width
 */
export default class DonutCard extends LightningElement {
    @api title = 'Outcome Distribution';
    @api centered = false;

    _segments = DEFAULT_SEGMENTS;
    _initAttempts = 0;
    chart = null;

    @api
    get segments() {
        return this._segments;
    }
    set segments(value) {
        this._segments = Array.isArray(value) && value.length ? value : DEFAULT_SEGMENTS;
        if (this.chart) {
            this.chart.data.datasets[0].data = this._segments.map((s) => s.value);
            this.chart.data.datasets[0].backgroundColor = this._segments.map((s) => s.color || S2.accent);
            this.chart.data.labels = this._segments.map((s) => s.label);
            this.chart.update();
        }
    }

    get ariaLabel() {
        return `${this.title} donut chart`;
    }

    get bodyClass() {
        return this.centered ? 'donut-card__body donut-card__body_centered' : 'donut-card__body';
    }

    get total() {
        return this._segments.reduce((sum, s) => sum + s.value, 0);
    }

    get totalLabel() {
        const t = this.total;
        const formatted = t >= 1000 ? `${(t / 1000).toFixed(1)}k` : String(t);
        return `Total - ${formatted}`;
    }

    get legendItems() {
        return this._segments.map((s) => ({
            key: s.key,
            label: s.label,
            swatchStyle: `background-color: ${s.color || S2.accent};`
        }));
    }

    renderedCallback() {
        if (this.chart) return;
        this.initChart();
    }

    disconnectedCallback() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    initChart() {
        const canvas = this.template?.querySelector('canvas.donut-card__canvas');
        if (!canvas) {
            if (this._initAttempts < 8) {
                this._initAttempts += 1;
                setTimeout(() => this.initChart(), 50);
            }
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const colors = this._segments.map((s) => s.color || S2.accent);

        try {
            this.chart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: this._segments.map((s) => s.label),
                    datasets: [
                        {
                            data: this._segments.map((s) => s.value),
                            backgroundColor: colors,
                            borderColor: S2.surface1,
                            borderWidth: 3,
                            hoverOffset: 6
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    cutout: '62%',
                    animation: { duration: 500, easing: 'easeOutQuart' },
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
                                    const v = ctxItem.parsed;
                                    const pct = Math.round((v / this.total) * 100);
                                    return `${ctxItem.label}: ${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v} (${pct}%)`;
                                }
                            }
                        }
                    },
                    layout: { padding: 8 }
                }
            });
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('[donutCard] Failed to init Chart.js:', err);
        }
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
