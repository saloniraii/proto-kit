import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import { getFeature, getPageHeaderState } from 'data/features';
import { takeNavSource } from 'data/navSource';

/**
 * Feature detail page — the destination of clicking the primary CTA on any
 * sfg-feature-card (except placeholder). Reads the feature id from the URL
 * (route param) and renders <sfg-page-header> in the state that matches the
 * source card, plus a placeholder body panel where per-feature configuration
 * will live once wired.
 *
 * The header state is derived from the card state via
 * getPageHeaderState() — see data/features.js for the mapping rationale.
 */
export default class Feature extends LightningElement {
    feature = null;
    navSource = null;

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.feature = getFeature(id);
        }
        // Consume the one-shot nav source hint (see data/navSource). When
        // the user arrived here from the Salesforce Go landing we tighten
        // the breadcrumb; on refresh / deep-link this is null and the full
        // breadcrumb renders.
        this.navSource = takeNavSource();
    }

    get hasFeature() {
        return !!this.feature;
    }

    get headerState() {
        return this.feature ? getPageHeaderState(this.feature.state) : 'configuration';
    }

    /** Optional "Suggested for You" badge on the header CTA row. */
    get isSuggested() {
        return this.feature?.state === 'suggested';
    }

    /** Skip the middle "Feature Set" crumb when the user came from the
     * Salesforce Go landing — the landing → feature journey doesn't need
     * the intermediate JTBD grouping. */
    get hideFeatureSet() {
        return this.navSource === 'salesforce-go-homepage';
    }

    handleHeaderCta(event) {
        // Prototype: card → page navigation happens on the landing; the header
        // CTA on the feature page currently just logs. Wire the actual
        // purchase / setup destinations here when they exist.
        // eslint-disable-next-line no-console
        console.info('[feature] header CTA', event.detail);
    }

    handleBack() {
        navigate('/setup/salesforce-go');
    }
}
