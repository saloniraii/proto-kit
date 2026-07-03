import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';
import { getAppById } from '../../../apps.config';

export default class Panel extends LightningElement {
    @api selectedPanel = 'agentforce_panel';
    @api isPinned = false;

    get pinIconName() {
        return this.isPinned ? 'utility:pinned' : 'utility:pin';
    }

    get pinAltText() {
        return this.isPinned ? 'Unpin Panel' : 'Pin Panel';
    }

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

    get panelTitle() {
        const titles = {
            'agentforce_panel': 'Agentforce',
            'trailhead_panel': 'Guidance Center',
            'notification_panel': 'Notifications',
            'settings_panel': 'Setup'
        };
        return titles[this.selectedPanel] || 'Panel Header';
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

    get settingsItems() {
        return [
            {
                id: 'salesforce-go',
                label: 'Salesforce Go',
                icon: 'utility:rows',
                app: 'setup',
                path: '/salesforce-go',
            },
        ];
    }

    handleSettingsItemClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        const item = this.settingsItems.find((i) => i.id === id);
        if (!item) return;
        this.dispatchEvent(
            new CustomEvent('panelclose', { bubbles: true, composed: true })
        );
        const targetApp = getAppById(item.app);
        const fullPath = targetApp ? `${targetApp.pathPrefix}${item.path}` : item.path;
        navigate(fullPath);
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