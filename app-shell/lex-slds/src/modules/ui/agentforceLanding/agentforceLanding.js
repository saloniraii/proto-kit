import { LightningElement } from 'lwc';
import { assetUrl } from 'data/assetUrl';

export default class AgentforceLanding extends LightningElement {
    /** Astro illustration — BASE_URL-resolved (dev "/" + static sub-path "./"). */
    get astroSrc() {
        return assetUrl('images/agentforce-astro.png');
    }

    handleAgree() {
        this.dispatchEvent(new CustomEvent('agree', {
            bubbles: true,
            composed: true
        }));
    }
}
