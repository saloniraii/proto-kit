import { LightningElement } from 'lwc';
import { S2, areaFillAccent } from 'ui/chartTheme';

const HORIZONS = [
    {
        id: '1q',
        label: '1Q',
        labels: ['Now', '+2w', '+4w', '+6w', '+8w', '+10w', '+12w'],
        predicted: [8.2, 9.1, 10.3, 11.8, 13.2, 14.1, 14.6],
        upper: [8.8, 10.0, 11.3, 12.9, 14.4, 15.5, 16.2],
        lower: [7.6, 8.2, 9.3, 10.7, 12.0, 12.7, 13.0],
        goal: 15.0,
        peakIndex: 6,
        peakLabel: 'Q3 close'
    },
    {
        id: '2q',
        label: '2Q',
        labels: ['Now', '+1m', '+2m', '+3m', '+4m', '+5m', '+6m'],
        predicted: [8.2, 10.4, 12.6, 14.1, 15.8, 17.2, 18.4],
        upper: [8.8, 11.3, 13.7, 15.4, 17.4, 19.0, 20.5],
        lower: [7.6, 9.5, 11.5, 12.8, 14.2, 15.4, 16.3],
        goal: 18.0,
        peakIndex: 6,
        peakLabel: 'Q4 close'
    },
    {
        id: '4q',
        label: '4Q',
        labels: ['Now', '+2m', '+4m', '+6m', '+8m', '+10m', '+12m'],
        predicted: [8.2, 11.5, 14.0, 16.5, 19.0, 21.5, 23.0],
        upper: [8.8, 12.6, 15.7, 18.4, 21.2, 24.2, 26.0],
        lower: [7.6, 10.4, 12.3, 14.6, 16.8, 18.8, 20.0],
        goal: 24.0,
        peakIndex: 6,
        peakLabel: 'Next FY'
    }
];

const HORIZON_MAP = Object.fromEntries(HORIZONS.map((h) => [h.id, h]));

function currencyLabel(value) {
    return `$${value.toFixed(1)}M`;
}

export default class PipelineForecastCard extends LightningElement {
    selectedHorizonId = '1q';

    get horizonTabs() {
        return HORIZONS.map((h) => ({
            id: h.id,
            label: h.label,
            className:
                h.id === this.selectedHorizonId
                    ? 'pipeline-forecast__tab pipeline-forecast__tab_active'
                    : 'pipeline-forecast__tab'
        }));
    }

    get currentHorizon() {
        return HORIZON_MAP[this.selectedHorizonId] ?? HORIZONS[0];
    }

    get chartConfig() {
        const h = this.currentHorizon;
        const goalLine = h.labels.map(() => h.goal);
        return {
            type: 'line',
            data: {
                labels: h.labels,
                datasets: [
                    {
                        label: 'Predicted',
                        data: h.predicted,
                        borderColor: S2.accent,
                        backgroundColor: areaFillAccent(),
                        borderWidth: 2,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: S2.accent,
                        pointBorderColor: S2.surface1,
                        pointBorderWidth: 2,
                        fill: false,
                        order: 2
                    },
                    {
                        label: 'Upper Bound',
                        data: h.upper,
                        borderColor: 'transparent',
                        backgroundColor: areaFillAccent(),
                        fill: '+1',
                        tension: 0.4,
                        pointRadius: 0,
                        order: 4
                    },
                    {
                        label: 'Lower Bound',
                        data: h.lower,
                        borderColor: 'transparent',
                        backgroundColor: 'transparent',
                        fill: false,
                        tension: 0.4,
                        pointRadius: 0,
                        order: 3
                    },
                    {
                        label: 'Goal',
                        data: goalLine,
                        borderColor: S2.error,
                        borderDash: [6, 4],
                        borderWidth: 2,
                        pointRadius: 0,
                        fill: false,
                        order: 1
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
                        borderColor: S2.tooltipBorder,
                        borderWidth: 1,
                        callbacks: {
                            label: (ctx) => {
                                if (ctx.datasetIndex !== 0) return null;
                                return `Predicted: ${currencyLabel(ctx.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: S2.onSurface1, font: { size: 10 } }
                    },
                    y: {
                        grid: { color: 'rgba(0, 0, 0, 0.05)', drawBorder: false },
                        ticks: {
                            color: S2.onSurface1,
                            font: { size: 10 },
                            callback: (value) => `$${value}M`
                        },
                        beginAtZero: true
                    }
                },
                layout: { padding: { top: 4, right: 8, bottom: 4, left: 4 } }
            }
        };
    }

    get footerItems() {
        const h = this.currentHorizon;
        const peakValue = h.predicted[h.peakIndex];
        return [
            {
                key: 'peak',
                iconName: 'utility:trending',
                tone: 'accent',
                label: 'Peak:',
                value: `${currencyLabel(peakValue)} at ${h.peakLabel}`
            },
            {
                key: 'goal',
                tone: 'neutral',
                label: 'Goal:',
                value: currencyLabel(h.goal)
            }
        ];
    }

    handleHorizonClick(event) {
        const id = event.currentTarget.dataset.id;
        if (id && id !== this.selectedHorizonId) {
            this.selectedHorizonId = id;
        }
    }
}
