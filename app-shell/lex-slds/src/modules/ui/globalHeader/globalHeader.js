import { LightningElement } from 'lwc';

export default class GlobalHeader extends LightningElement {
    /**
     * A bare relative src resolves against the current route, so on a nested
     * path like /sales/sales-command-center it asks for
     * /sales/images/... and the SPA fallback answers with index.html. A
     * root-absolute src fixes dev but breaks the preview build, which is
     * served from an unknown sub-path. BASE_URL is '/' in dev and './' under
     * `vite build`, so it is correct in both.
     */
    logoUrl = `${import.meta.env.BASE_URL}images/salesforce.svg`;

    /** Reactive flag for the Global Actions popover anchored to the + icon. */
    _globalActionsOpen = false;

    get isGlobalActionsOpen() {
        return this._globalActionsOpen;
    }

    handleGlobalActionsToggle(event) {
        // Stop the click from bubbling to document-level close handlers.
        event?.stopPropagation?.();
        this._globalActionsOpen = !this._globalActionsOpen;
    }

    handleGlobalActionsSelect(event) {
        // eslint-disable-next-line no-console
        console.info('[globalHeader] global action:', event.detail.actionId);
        this._globalActionsOpen = false;
    }

    handleGlobalActionsClose() {
        this._globalActionsOpen = false;
    }

    handleProfileClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'profile_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleTrailheadClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'trailhead_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleSettingsClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'settings_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleNotificationClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'notification_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleGlobalCreate(event) {
        // Replaces the old panelselect dispatch with an inline popover via
        // ui-global-actions-menu. See globalActionsMenu.{html,css,js}.
        this.handleGlobalActionsToggle(event);
    }

    handleHelpClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'help_panel' },
            bubbles: true,
            composed: true,
        }));
    }

    handleAgentforceClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'agentforce_panel' },
            bubbles: true,
            composed: true
        }));
    }
}