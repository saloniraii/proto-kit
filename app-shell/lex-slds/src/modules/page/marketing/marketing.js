import { LightningElement } from 'lwc';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { gateFor } from '../../../build/editionGates';

/**
 * Marketing page. Edition-aware — in Starter/Pro Suite/full this renders a
 * placeholder "coming soon" landing (real Marketing lands in a later phase);
 * in Freemium the ui-fake-app variant renders instead, matching the plan's
 * `marketingApp: 'fake-app'` entry for freemium in editionGates.FEATURES.
 *
 * Mirrors the production runtime_sales_easy/modernMarketingApp* family's
 * "fake app" behavior for non-licensed orgs.
 */

const BENEFITS = [
    {
        icon: 'standard:marketing_actions',
        title: 'Email Builder Lite',
        description: 'Draft, preview, and send branded emails without leaving Salesforce.',
    },
    {
        icon: 'standard:campaign',
        title: 'Campaigns and Flows',
        description: 'Run multi-step nurture flows segmented by audience.',
    },
    {
        icon: 'standard:report',
        title: 'Engagement insights',
        description: 'Track opens, clicks, and conversions right alongside your pipeline.',
    },
];

export default class Marketing extends LightningElement {
    benefits = BENEFITS;

    _edition = getCurrentEdition();
    _unsub;

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get renderAsFakeApp() {
        return gateFor('marketingApp', this._edition) === 'fake-app';
    }

    get renderAsRealApp() {
        return !this.renderAsFakeApp;
    }
}
