import { LightningElement, api } from 'lwc';

export default class KpiCard extends LightningElement {
    @api title = '';
    @api caption = '';
    @api metricOnly = false;

    get cardClass() {
        const isMetricOnly = this.metricOnly !== false;
        return `kc-card${isMetricOnly ? ' kc-card_metric-only' : ''}`;
    }

    handleMenuClick() {
        this.dispatchEvent(new CustomEvent('menurequest', { bubbles: true, composed: true }));
    }
}
