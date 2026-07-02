import { LightningElement, api } from 'lwc';
import Chart from 'chart.js/auto';
import { FunnelController, TrapezoidElement } from 'chartjs-chart-funnel';

// Register funnel plugin globally so any consumer of ui-chart-card can pass
// `type: 'funnel'` in a chart config. `chart.js/auto` already registers the
// standard controllers/scales; we just add the funnel-specific ones.
Chart.register(FunnelController, TrapezoidElement);

const DEFAULT_MENU_ITEMS = [
    { value: 'view-details', label: 'View Details' },
    { value: 'export', label: 'Export Data' },
    { value: 'configure', label: 'Configure' }
];

/**
 * Shared chart card shell. Consumers pass a Chart.js v4 config object via
 * `chartConfig`; the shell handles the SLDS card wrapper, Chart.js lifecycle
 * (init in renderedCallback with retry, destroy in disconnectedCallback), and
 * in-place data updates when the config changes.
 *
 * Named slots:
 *   filter   — filter row (tabs / combobox / dropdown)
 *   overlay  — content positioned on top of the canvas (e.g. doughnut center label)
 *   footer   — replaces the default footer chips entirely
 */
export default class ChartCard extends LightningElement {
    @api title = '';
    @api subtitle = '';
    @api hasOverlay = false;

    _chartConfig = null;
    _menuItems = null;
    _footerItems = [];
    _initAttempts = 0;
    chart = null;

    @api
    get chartConfig() {
        return this._chartConfig;
    }
    set chartConfig(value) {
        const next = value ? JSON.parse(JSON.stringify(value)) : null;
        this._chartConfig = next;
        if (this.chart && next) {
            this.applyConfigUpdate(next);
        }
    }

    @api
    get menuItems() {
        return this._menuItems ?? DEFAULT_MENU_ITEMS;
    }
    set menuItems(value) {
        this._menuItems = Array.isArray(value) ? value : null;
    }

    @api
    get footerItems() {
        return this._footerItems;
    }
    set footerItems(value) {
        this._footerItems = Array.isArray(value) ? value : [];
    }

    get hasMenu() {
        return this.normalizedMenuItems.length > 0;
    }

    get normalizedMenuItems() {
        const items = this._menuItems ?? DEFAULT_MENU_ITEMS;
        return items.map((item, index) => ({
            value: item.value ?? `menu-${index}`,
            label: item.label ?? ''
        }));
    }

    get normalizedFooterItems() {
        return this._footerItems.map((item, index) => {
            const tone = item.tone ?? 'neutral';
            return {
                key: item.key ?? `footer-${index}`,
                label: item.label ?? '',
                value: item.value ?? '',
                iconName: item.iconName ?? '',
                iconClass: `chart-card__footer-icon chart-card__footer-icon_${tone}`,
                valueClass: `chart-card__footer-value chart-card__footer-value_${tone}`
            };
        });
    }

    renderedCallback() {
        if (this.chart || !this._chartConfig) return;
        this.initChart();
    }

    disconnectedCallback() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    initChart() {
        const canvas = this.template?.querySelector('canvas.chart-card__canvas');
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
            this.chart = new Chart(ctx, this._chartConfig);
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('[chartCard] Failed to initialize Chart.js:', err);
        }
    }

    applyConfigUpdate(nextConfig) {
        if (!this.chart) return;
        const sameType = this.chart.config.type === nextConfig.type;
        if (!sameType) {
            this.chart.destroy();
            this.chart = null;
            this.initChart();
            return;
        }
        this.chart.data = nextConfig.data;
        if (nextConfig.options) {
            this.chart.options = { ...this.chart.options, ...nextConfig.options };
        }
        this.chart.update();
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
