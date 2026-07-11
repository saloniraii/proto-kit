import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import { getInitialSetup } from 'data/initialSetups';
import { getCloud } from 'data/clouds';

/**
 * Initial Setup page — destination of the "Get Started" CTA on any
 * sfg-initial-setup-card on the Salesforce Go landing.
 *
 * SCOPE (this pass): a lightweight scaffold that establishes the shell
 * (setup nav + cloud-tinted header + placeholder body). The real
 * content stack — presumably a variant of the feature page's section
 * ladder scoped to a cloud-level setup journey — will land in a
 * follow-up once the Figma for the page is available.
 *
 * URL: /setup/salesforce-go/initial-setup/:id
 */
export default class InitialSetup extends LightningElement {
    setup = null;

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.setup = getInitialSetup(id);
        }
    }

    get hasSetup() {
        return !!this.setup;
    }

    get cloudLabel() {
        const resolved = getCloud(this.setup?.cloud);
        return resolved ? resolved.label : this.setup?.cloud || '';
    }

    /** Page title — combines the record's title with the cloud so the
     *  document / breadcrumb reads meaningfully (e.g. "Initial Cloud
     *  Setup — Sales") instead of showing the same title on every
     *  cloud's page. */
    get pageTitle() {
        if (!this.setup) return '';
        return `${this.setup.title} — ${this.cloudLabel}`;
    }

    get description() {
        return this.setup?.description || '';
    }

    /** Header tint class — mirrors the card's hero gradient so the
     *  page's header reads as a continuation of the card the user
     *  clicked. Falls back to a neutral wash for clouds without a
     *  bespoke tint. */
    get headerClass() {
        const cloud = this.setup?.cloud;
        const map = {
            sales: 'is-header_sales',
            'financial-services': 'is-header_financial',
            'field-service': 'is-header_field',
        };
        return `is-header ${map[cloud] || 'is-header_neutral'}`;
    }

    handleBack(event) {
        event.preventDefault();
        navigate('/setup/salesforce-go');
    }
}
