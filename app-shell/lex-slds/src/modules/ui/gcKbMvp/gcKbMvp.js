import { LightningElement, api } from 'lwc';

/**
 * Knowledge Center MVP sub-page. A lightweight, single-source flavor used
 * during the early Agentforce launch — a domain scan card and a status
 * strip.
 */
export default class GcKbMvp extends LightningElement {
    @api state = 'built';
    domain = 'salesforce.com';

    get isZero() { return this.state === 'zero'; }
    get isBuilt() { return this.state === 'built'; }

    handleDomainChange(event) {
        this.domain = event.detail?.value ?? '';
    }
}
