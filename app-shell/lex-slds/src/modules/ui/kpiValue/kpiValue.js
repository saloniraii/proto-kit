import { LightningElement, api } from 'lwc';

export default class KpiValue extends LightningElement {
    @api value = '';
    @api footer = '';

    get valueClass() {
        return 'kv-value';
    }
}
