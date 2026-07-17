import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import {
    getFeatureSet,
    getFeatureSetFeatures,
} from 'data/featureSets';
import { setNavSource } from 'data/navSource';

/**
 * Feature Set detail page — destination of the "View All Features" CTA
 * on a <sfg-feature-set-card>. Renders the shared setup left rail, a
 * <sfg-page-header-feature-set> hero, and the full grid of member
 * feature cards. Clicking any card CTA opens the feature page
 * (/setup/salesforce-go/feature/:id) — same behaviour as the landing
 * so a set page acts as a filtered view over the same feature grid.
 *
 * Route: /setup/salesforce-go/feature-set/:id
 */
export default class FeatureSet extends LightningElement {
    set = null;
    features = [];

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.set = getFeatureSet(id);
            this.features = this.set ? getFeatureSetFeatures(this.set) : [];
        }
    }

    get hasSet() {
        return !!this.set;
    }

    get setTitle() {
        return this.set?.title ?? '';
    }

    get setDescription() {
        return this.set?.description ?? '';
    }

    get setCloud() {
        return this.set?.cloud ?? '';
    }

    /** Card renders cloud slug + explicit label separately; page
     *  header does the same so users see the same brand string
     *  ("Sales Cloud" vs. plain "Sales") on both surfaces. */
    get setCloudLabel() {
        return this.set?.cloudLabel ?? '';
    }

    /** Breadcrumb text — we shorten to just the set title. */
    get crumbLabel() {
        return this.setTitle;
    }

    /** Progress-badge label shown at the bottom of the hero
     *  (Figma node 20587-44361, variant 2). Feature sets don't
     *  track configuration state today — the badge mirrors the
     *  set-level marketing tag: 'in-progress' → "In Progress",
     *  everything else → no badge. Empty string hides the pill. */
    get progressLabel() {
        return this.set?.state === 'in-progress' ? 'In Progress' : '';
    }

    get featureCount() {
        return this.features.length;
    }

    /** "3 features" — lowercase, used in aria-labels + subtle
     *  count strings on the header row. */
    get countLabel() {
        const n = this.featureCount;
        return `${n} ${n === 1 ? 'feature' : 'features'}`;
    }

    /** "9 Features" — title-case, matches the Figma left-column
     *  heading (node 11517-32094). Same string data as
     *  `countLabel`, different casing rule for the display slot. */
    get featureListTitle() {
        const n = this.featureCount;
        return `${n} ${n === 1 ? 'Feature' : 'Features'}`;
    }

    /**
     * Placeholder content for the right rail "Suggested Content"
     * panel per Figma node 11517-32094. Hardcoded here (not per-set)
     * because the Figma sample is generic marketing copy —
     * personalization can come later if we want per-set promo cards.
     * Each entry renders as a small illustration-less card with a
     * title, body, and "Read More" outline button.
     */
    get suggestedContent() {
        return [
            {
                key: 'salesblazers',
                title: 'Salesblazers Link',
                body:
                    'From personalized emails to customer research, learn how generative AI can help Customer Service Agents work more efficiently.',
                ctaLabel: 'Read More',
                href: '#',
            },
            {
                key: 'marketing-slot',
                title: 'Other, Optional Marketing Position',
                body:
                    'From personalized emails to customer research, learn how generative AI can help Customer Service Agents work more efficiently.',
                ctaLabel: 'Read More',
                href: '#',
            },
        ];
    }

    handleBack(event) {
        event.preventDefault();
        navigate('/setup/salesforce-go');
    }

    /**
     * Card CTA on this page → open the feature detail page. We hint
     * the nav-source as `feature-set` and thread the set's title +
     * href through the extra-context field so the feature-page
     * breadcrumb renders "Salesforce Go > {set title} > {feature
     * title}" and the middle crumb links back here.
     */
    handleFeatureCta(event) {
        const { featureId, state } = event.detail || {};
        if (!featureId || state === 'placeholder') return;
        setNavSource('feature-set', featureId, {
            label: this.setTitle,
            href: `/setup/salesforce-go/feature-set/${this.set.id}`,
        });
        navigate(`/setup/salesforce-go/feature/${featureId}`);
    }

    handleFeatureAction(event) {
        const { state, title, buttonId } = event.detail || {};
        // eslint-disable-next-line no-console
        console.log(
            '[FeatureSet] Secondary action clicked:',
            title,
            `(${state})`,
            `→ ${buttonId}`,
        );
    }
}
