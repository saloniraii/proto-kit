import { LightningElement, api } from 'lwc';

export default class Panel extends LightningElement {
    @api selectedPanel = 'agentforce_panel';
    @api isPinned = false;

    get pinIconName() {
        return this.isPinned ? 'utility:pinned' : 'utility:pin';
    }

    get pinAltText() {
        return this.isPinned ? 'Unpin Panel' : 'Pin Panel';
    }

    // Optional override from a child panel view (e.g. ui-purchase-panel
    // changing the title to "Checkout" or "Order Confirmation"). When
    // empty, panelTitle falls back to the static map below.
    overrideTitle = '';

    get showAgentforcePanel() {
        return this.selectedPanel === 'agentforce_panel';
    }

    get showTrailheadPanel() {
        return this.selectedPanel === 'trailhead_panel';
    }

    get showNotificationPanel() {
        return this.selectedPanel === 'notification_panel';
    }

    get showSettingsPanel() {
        return this.selectedPanel === 'settings_panel';
    }

    get showPurchasePanel() {
        return this.selectedPanel === 'purchase_panel';
    }

    get showPinButton() {
        // Pinning the cart panel doesn't make sense — the purchase flow is a
        // modal-style transaction, not an ambient utility. Hide the pin icon
        // when this is the cart so users don't see an action that has no
        // useful effect for that surface.
        return !this.showPurchasePanel;
    }

    get panelTitle() {
        if (this.overrideTitle) return this.overrideTitle;
        const titles = {
            'agentforce_panel': 'Agentforce',
            'trailhead_panel': 'Guidance Center',
            'notification_panel': 'Notifications',
            'settings_panel': 'Setup',
            'purchase_panel': 'Cart'
        };
        return titles[this.selectedPanel] || 'Panel Header';
    }

    handlePanelTitleChange(event) {
        this.overrideTitle = event.detail?.title ?? '';
    }

    get panelContent() {
        const content = {
            'agentforce_panel': 'Agentforce panel content',
            'trailhead_panel': 'Trailhead guidance content',
            'notification_panel': 'Notifications panel content',
            'settings_panel': 'Settings panel content'
        };
        return content[this.selectedPanel] || 'A panel body accepts any layout or component';
    }

    handleClosePanel() {
        this.dispatchEvent(new CustomEvent('panelclose', {
            bubbles: true,
            composed: true
        }));
    }

    handlePinToggle() {
        this.dispatchEvent(new CustomEvent('panelpintoggle', {
            bubbles: true,
            composed: true
        }));
    }
}