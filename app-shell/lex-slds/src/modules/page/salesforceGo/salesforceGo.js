import { LightningElement } from 'lwc';
import { getProfile } from 'data/profile';
import { getCloudOptions } from 'data/clouds';
import { getFeatures } from 'data/features';
import { setNavSource } from 'data/navSource';
import { navigate } from '../../../router';

const HERO_TABS = [
    { id: 'home', label: 'Home' },
    { id: 'initial-setup', label: 'Initial Setup' },
    { id: 'feature-sets', label: 'Feature Sets' },
    { id: 'features', label: 'Features' },
    { id: 'my-clouds', label: 'My Clouds' },
];

export default class SalesforceGo extends LightningElement {
    _profile = getProfile();
    _selectedTab = 'home';
    _toolbarQuery = '';
    _selectedCloud = '';

    get welcomeLine() {
        return `Welcome ${this._profile.firstName}!`;
    }

    get profileEdition() {
        return this._profile.edition;
    }

    get heroTabs() {
        return HERO_TABS.map((tab) => {
            const isSelected = this._selectedTab === tab.id;
            return {
                ...tab,
                buttonClass: isSelected
                    ? 'sfg-tabs__button sfg-tabs__button_selected'
                    : 'sfg-tabs__button',
                ariaSelected: String(isSelected),
                tabIndex: isSelected ? 0 : -1,
            };
        });
    }

    handleTabClick(event) {
        event.preventDefault();
        this._selectedTab = event.currentTarget.dataset.id;
    }

    get cloudOptions() {
        return getCloudOptions();
    }

    get featureCards() {
        return getFeatures();
    }

    /**
     * CTA on a feature card → open its dedicated feature page. Every card
     * state except `placeholder` navigates. The featureId travels with the
     * event so we don't need to walk the DOM to figure out which card.
     */
    handleFeatureCta(event) {
        const { featureId, state } = event.detail || {};
        if (!featureId || state === 'placeholder') return;
        // Hint to the feature page that we're arriving from the Salesforce
        // Go landing so it can drop the middle "Feature Set" breadcrumb.
        setNavSource('salesforce-go-homepage');
        navigate(`/setup/salesforce-go/feature/${featureId}`);
    }

    handleFeatureAction(event) {
        const { state, title, buttonId } = event.detail || {};
        // eslint-disable-next-line no-console
        console.log(
            '[SalesforceGo] Secondary action clicked:',
            title,
            `(${state})`,
            `→ ${buttonId}`,
        );
    }

    handleToolbarSearchChange(event) {
        this._toolbarQuery = event.target.value || '';
    }

    handleCloudChange(event) {
        this._selectedCloud = event.detail.value;
    }
}
