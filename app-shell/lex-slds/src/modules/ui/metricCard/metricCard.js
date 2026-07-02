import { LightningElement, api } from 'lwc';
import Chart from 'chart.js/auto';
import { S2, areaFillAccent } from 'ui/chartTheme';

const DIRECTION_UP = 'up';
const DIRECTION_DOWN = 'down';

export default class MetricCard extends LightningElement {
    @api label = '';
    @api value = '';
    @api changePercent = '';
    @api changeDirection = '';
    @api changeNote = '';

    _sparkData = null;
    _sparkLabels = null;
    _initAttempts = 0;
    chart = null;
    chartInitialized = false;

    @api
    get sparkData() {
        return this._sparkData;
    }
    set sparkData(value) {
        this._sparkData = Array.isArray(value) ? [...value] : null;
        if (this.chart && this._sparkData) {
            this.chart.data.labels = this.buildLabels();
            this.chart.data.datasets[0].data = [...this._sparkData];
            this.chart.update();
        }
    }

    @api
    get sparkLabels() {
        return this._sparkLabels;
    }
    set sparkLabels(value) {
        this._sparkLabels = Array.isArray(value) ? [...value] : null;
    }

    get hasSpark() {
        return Array.isArray(this._sparkData) && this._sparkData.length > 1;
    }

    get sparkAriaLabel() {
        return `${this.label} trend`;
    }

    get changeClass() {
        const base = 'metric-card__change';
        if (this.changeDirection === DIRECTION_UP) return `${base} metric-card__change_up`;
        if (this.changeDirection === DIRECTION_DOWN) return `${base} metric-card__change_down`;
        return `${base} metric-card__change_neutral`;
    }

    get changeText() {
        const parts = [];
        if (this.changePercent) parts.push(this.changePercent);
        if (this.changeNote) parts.push(this.changeNote);
        return parts.join(' ');
    }

    renderedCallback() {
        if (this.chartInitialized || !this.hasSpark) return;
        this.chartInitialized = true;
        this.initChart();
    }

    disconnectedCallback() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    buildLabels() {
        if (Array.isArray(this._sparkLabels) && this._sparkLabels.length === this._sparkData.length) {
            return [...this._sparkLabels];
        }
        return this._sparkData.map((_, i) => String(i + 1));
    }

    initChart() {
        const canvas = this.template?.querySelector('canvas.metric-card__spark-canvas');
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
                type: 'line',
                data: {
                    labels: this.buildLabels(),
                    datasets: [
                        {
                            data: [...this._sparkData],
                            borderColor: S2.accent,
                            backgroundColor: areaFillAccent(),
                            borderWidth: 2,
                            tension: 0.35,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            fill: false
                        }
                    ]
                },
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
                            displayColors: false
                        }
                    },
                    scales: {
                        x: { display: false, grid: { display: false } },
                        y: { display: false, grid: { display: false }, beginAtZero: false }
                    },
                    layout: { padding: 0 }
                }
            });
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('[metricCard] Failed to init Chart.js:', err);
        }
    }
}
