import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import {
    getFeature,
    getFeatureBenefits,
    getFeaturePurchaseTiers,
    getFeatureResources,
    getFeatureSectionLabel,
    getFeatureUpgradeInfo,
    getPageHeaderState,
    getPurchaseType,
} from 'data/features';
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

    /** Middle breadcrumb crumb: derived from the feature's section. */
    get sectionLabel() {
        return getFeatureSectionLabel(this.feature);
    }

    /** Skip the middle "Feature Set" crumb when the user came from the
     * Salesforce Go landing — the landing → feature journey doesn't need
     * the intermediate JTBD grouping. */
    get hideFeatureSet() {
        return this.navSource === 'salesforce-go-homepage';
    }

    /** Header media type — 'video' | 'guided-tour' | 'image'. Falls back
     *  to 'video' when the feature record doesn't specify. */
    get mediaType() {
        return this.feature?.mediaType || 'video';
    }

    /** Header illustration backdrop URL. Absent → CSS gradient fallback
     *  (see sfg/pageHeader/assets/README.md for how to drop in the
     *  Figma-exported PNG). */
    get mediaImageUrl() {
        return this.feature?.mediaImageUrl || null;
    }

    /** Resources shown at the bottom of every feature page. Falls back
     *  to the shared default when the feature record doesn't override —
     *  guarantees the card renders on any feature, present or future. */
    get resources() {
        return getFeatureResources(this.feature);
    }

    /** Benefits section content — 3 marketing benefits per feature,
     *  falls back to the shared SAMPLE_BENEFITS default. The section
     *  renders without a heading per Figma's default variant
     *  (showTitle=false); pass `heading=` on the element to enable. */
    get benefits() {
        return getFeatureBenefits(this.feature);
    }

    /**
     * Purchase Options accordion — type is derived from the card
     * state (upsell → purchase, otherwise → upgrade). Data for
     * either variant falls back to the shared samples so the
     * section renders on every feature page.
     */
    get purchaseType() {
        return this.feature ? getPurchaseType(this.feature.state) : 'upgrade';
    }

    get purchaseTiers() {
        return getFeaturePurchaseTiers(this.feature);
    }

    get upgradeInfo() {
        return getFeatureUpgradeInfo(this.feature);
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
