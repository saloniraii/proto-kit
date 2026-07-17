import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate } from '../../../router';

/**
 * Read-only Flow Builder view landed on after the user picks
 * "Create a Flow & Configure Mapping" from the Configure Partner
 * Connection modal. Prototype-only — the canvas and side panels are
 * static, meant to convey the layout & interactions expected from a
 * live Flow Builder screen. The Back button returns the user to the
 * Partner Connect feature page and re-opens the Object Mapping Flow
 * modal (Direct Sync — same 3-step flow HubSpot rows use).
 */
const AUTOMATION_TABS = [
    { id: 'home', label: 'Home' },
    { id: 'flows', label: 'Flows', hasCaret: true, active: true },
    { id: 'orchestrations', label: 'Orchestrations', hasCaret: true },
    { id: 'integrations', label: 'Integrations' },
];

export default class PartnerFlowBuilder extends LightningElement {
    tabs = AUTOMATION_TABS;
    activeTabId = 'flows';
    warningsCount = 1;

    get tabsWithClass() {
        return this.tabs.map((t) => ({
            ...t,
            cssClass:
                'pfb__tab' + (t.id === this.activeTabId ? ' pfb__tab_active' : ''),
        }));
    }

    handleBack() {
        const route = getCurrentRoute();
        const featureId = route?.params?.id;
        if (featureId) {
            navigate(`/salesforce-go/feature/${featureId}?mapping=resume`);
        }
    }
}
