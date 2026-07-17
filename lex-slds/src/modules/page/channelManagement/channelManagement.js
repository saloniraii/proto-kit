import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import {
    JOURNEYS,
    JOURNEY_MENU,
    DEFAULT_JOURNEY,
    OBJECT_LIST_PATHS,
} from './channelManagement.data.js';

const TOAST_TIMEOUT_MS = 3200;

/**
 * Channel Home landing page.
 *
 * Composes the two recovered sections:
 *   - <ui-partner-tactical-panel>  — the Onboarding tracker (blue panel)
 *   - <ui-do-more-with-partner-cloud> — the "Do More with Partner Cloud" cards
 *
 * A persona bar lets you preview the four onboarding journey stages
 * (Day 0 / Day 7 / Day 30 / Onboarding Over). All content comes from
 * channelManagement.data.js.
 */
export default class ChannelManagement extends LightningElement {
    currentJourney = DEFAULT_JOURNEY;
    isOnboardingEnded = false;
    toastMessage = '';
    isToastVisible = false;
    _toastTimeout = null;

    get journeyData() {
        return JOURNEYS[this.currentJourney];
    }

    get headline() {
        return this.journeyData.headline;
    }

    get tacticalStepGroups() {
        return this.journeyData.tacticalStepGroups || [];
    }

    get helpArticles() {
        return this.journeyData.helpArticles || [];
    }

    get panelState() {
        return this.journeyData.panelState;
    }

    get outcomeCards() {
        return this.journeyData.outcomeCards || [];
    }

    get outcomeSubheading() {
        return this.journeyData.outcomeSubheading || '';
    }

    get journeyAbbr() {
        return this.journeyData.abbr;
    }

    get computedJourneyOptions() {
        return JOURNEY_MENU.map((option) => ({
            ...option,
            checked: option.value === this.currentJourney,
        }));
    }

    handleJourneyChange(event) {
        this.currentJourney = event.detail.value;
        this.isOnboardingEnded = false;
    }

    handleOnboardingEnd() {
        this.isOnboardingEnded = true;
    }

    handleNavigate(event) {
        const tabApiName = event.detail && event.detail.tabApiName;
        const resolved = resolveDestination(tabApiName);
        if (resolved.path) {
            navigate(resolved.path);
        } else {
            this.showToast(resolved.toast);
        }
    }

    showToast(message) {
        this.toastMessage = message;
        this.isToastVisible = true;
        // eslint-disable-next-line no-console
        console.info(`[channelManagement] ${message}`);
        if (this._toastTimeout) {
            clearTimeout(this._toastTimeout);
        }
        this._toastTimeout = setTimeout(() => {
            this.isToastVisible = false;
            this.toastMessage = '';
            this._toastTimeout = null;
        }, TOAST_TIMEOUT_MS);
    }

    handleToastDismiss() {
        if (this._toastTimeout) {
            clearTimeout(this._toastTimeout);
            this._toastTimeout = null;
        }
        this.isToastVisible = false;
        this.toastMessage = '';
    }

    disconnectedCallback() {
        if (this._toastTimeout) {
            clearTimeout(this._toastTimeout);
            this._toastTimeout = null;
        }
    }
}

/**
 * Resolve a step/card tabApiName into either a real in-app route
 * (for object list views we ship) or a toast describing where it
 * *would* go in a real org.
 */
function resolveDestination(tabApiName) {
    const value = (tabApiName || '').trim();
    if (!value) {
        return { toast: 'No destination is configured for this action yet.' };
    }
    if (value.startsWith('object:')) {
        const objectName = value.substring(7);
        const path = OBJECT_LIST_PATHS[objectName];
        return path ? { path } : { toast: `Would navigate to the ${objectName} list.` };
    }
    if (value.startsWith('setup:')) {
        return { toast: `Would open Setup: ${value.substring(6)}` };
    }
    return { toast: `Would navigate to ${value}.` };
}
