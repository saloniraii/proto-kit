import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';
import { getSection, getFeaturesInSection } from 'data/features';
import { setNavSource } from 'data/navSource';

/**
 * Section detail page — the destination of the "View All (X)" link on a
 * section divider on the Salesforce Go landing. Renders the full grid of
 * feature cards for one section under a simple breadcrumb + title header
 * and the shared setup left rail.
 *
 * URL: /setup/salesforce-go/section/:id
 */
export default class Section extends LightningElement {
    section = null;
    features = [];

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.section = getSection(id);
            this.features = getFeaturesInSection(id);
        }
    }

    get hasSection() {
        return !!this.section;
    }

    get sectionLabel() {
        return this.section?.label ?? '';
    }

    get sectionCount() {
        return this.features.length;
    }

    /** "12 features" — pluralised. */
    get countLabel() {
        const n = this.sectionCount;
        return `${n} ${n === 1 ? 'feature' : 'features'}`;
    }

    handleBack(event) {
        event.preventDefault();
        navigate('/setup/salesforce-go');
    }

    /**
     * CTA on a feature card here → open its dedicated feature page. Same
     * behavior as on the landing, including the nav-source hint so the
     * feature-page breadcrumb collapses correctly.
     */
    handleFeatureCta(event) {
        const { featureId, state } = event.detail || {};
        if (!featureId || state === 'placeholder') return;
        // Thread the featureId into the hint so the stale-target guard
        // in data/navSource can invalidate it if the user later opens
        // a different feature via a deep link on the same tab.
        setNavSource('salesforce-go-homepage', featureId);
        navigate(`/setup/salesforce-go/feature/${featureId}`);
    }

    handleFeatureAction(event) {
        const { state, title, buttonId } = event.detail || {};
        // eslint-disable-next-line no-console
        console.log(
            '[Section] Secondary action clicked:',
            title,
            `(${state})`,
            `→ ${buttonId}`,
        );
    }
}
