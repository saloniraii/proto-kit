import { LightningElement } from 'lwc';
import { S2, CHART_SERIES } from 'ui/chartTheme';

const STAGES = [
    { key: 'prospecting', label: 'Prospecting', value: 4.2 },
    { key: 'qualification', label: 'Qualification', value: 6.8 },
    { key: 'proposal', label: 'Proposal', value: 5.4 },
    { key: 'negotiation', label: 'Negotiation', value: 3.6 },
    { key: 'closed-won', label: 'Closed Won', value: 2.5 }
];

const STAGE_COLORS = [
    S2.accent,
    S2.dataIndigo,
    S2.dataTeal,
    S2.warning,
    S2.success
];

function currency(value) {
    return `$${value.toFixed(1)}M`;
}

export default class PipelineByStageCard extends LightningElement {
    stages = STAGES;
    stageColors = STAGE_COLORS;

    get total() {
        return STAGES.reduce((sum, s) => sum + s.value, 0);
    }

    get totalLabel() {
        return currency(this.total);
    }

    get openStagesLabel() {
        const open = STAGES.filter((s) => s.key !== 'closed-won').reduce((sum, s) => sum + s.value, 0);
        return currency(open);
    }

    get largestStage() {
        return STAGES.reduce((max, s) => (s.value > max.value ? s : max), STAGES[0]);
    }

    get legendItems() {
        const total = this.total;
        return STAGES.map((stage, index) => ({
            key: stage.key,
            label: stage.label,
            value: currency(stage.value),
            percent: `${Math.round((stage.value / total) * 100)}%`,
            swatchStyle: `background-color: ${STAGE_COLORS[index] || CHART_SERIES[index % CHART_SERIES.length]};`
        }));
    }

    get chartConfig() {
        return {
            type: 'doughnut',
            data: {
                labels: STAGES.map((s) => s.label),
                datasets: [
                    {
                        data: STAGES.map((s) => s.value),
                        backgroundColor: STAGE_COLORS,
                        borderColor: S2.surface1,
                        borderWidth: 2,
                        hoverOffset: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '62%',
                animation: { duration: 500, easing: 'easeOutQuart' },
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
                                const label = ctx.label || '';
                                const value = ctx.parsed;
                                const pct = Math.round((value / this.total) * 100);
                                return `${label}: ${currency(value)} (${pct}%)`;
                            }
                        }
                    }
                },
                layout: { padding: { top: 4, right: 4, bottom: 4, left: 4 } }
            }
        };
    }

    get footerItems() {
        return [
            {
                key: 'open',
                iconName: 'utility:refresh',
                tone: 'accent',
                label: 'Open pipeline:',
                value: this.openStagesLabel
            },
            {
                key: 'top',
                tone: 'neutral',
                label: 'Largest stage:',
                value: `${this.largestStage.label} · ${currency(this.largestStage.value)}`
            }
        ];
    }
}
