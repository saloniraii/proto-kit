import { LightningElement, api } from 'lwc';

/**
 * Suite vertical nav rail — mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/verticalNav/ with
 * prototype-level scope: no DnD reorder, no themed-icons lookup, no
 * NavigationMixin. Keeps the production-recognisable shape: dark left rail,
 * app icons stacked vertically, "More apps" trigger at the bottom that opens
 * the App Launcher waffle menu.
 *
 * Consumers (globalShell):
 *   <chrome-vertical-nav
 *       current-app={currentApp}
 *       visible-apps={appItems}   // same array shape as ui-global-navigation uses
 *       onappswitching={handleAppSwitch}
 *       onopenapplauncher={handleWaffleOpen}>
 *   </chrome-vertical-nav>
 */
export default class VerticalNav extends LightningElement {
    /** Array of { id, label, icon?, isCurrent } */
    @api visibleApps = [];
    /** Id of the currently active app. Fallback mirror of visibleApps[].isCurrent. */
    @api currentApp;

    isLauncherOpen = false;

    get appsWithIcons() {
        return (this.visibleApps || []).map((app) => ({
            ...app,
            icon: app.icon || defaultIconFor(app.id),
            isCurrent: app.isCurrent ?? app.id === this.currentApp,
        }));
    }

    get launcherListClass() {
        return this.isLauncherOpen
            ? 'launcher-menu launcher-menu_open'
            : 'launcher-menu';
    }

    handleToggleLauncher() {
        this.isLauncherOpen = !this.isLauncherOpen;
        // Also emit an event so parent can implement its own launcher overlay if it prefers.
        this.dispatchEvent(
            new CustomEvent('openapplauncher', {
                detail: { open: this.isLauncherOpen },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleLauncherItemClick(event) {
        event.preventDefault();
        const appId = event.currentTarget.dataset.value;
        if (!appId) return;
        this.isLauncherOpen = false;
        this.dispatchEvent(
            new CustomEvent('appswitching', {
                detail: { app: appId },
                bubbles: true,
                composed: true,
            }),
        );
    }
}

/**
 * Default icon when the app config doesn't supply one. Mirrors the production
 * "branded logo" allowlist for well-known app types (EasyContacts, EasyHome,
 * EasySales, etc.) by name — here we just pick a sensible SLDS icon per app id.
 */
function defaultIconFor(appId) {
    switch (appId) {
        case 'standard':
            return 'utility:apps';
        case 'console':
            return 'utility:table';
        case 'starter':
            return 'standard:opportunity';
        case 'prosuite':
            return 'standard:service_contract';
        case 'freemium':
            return 'standard:education';
        default:
            return 'utility:apps';
    }
}
