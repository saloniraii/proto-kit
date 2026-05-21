import { LightningElement, api } from 'lwc';

/**
 * Suite vertical nav rail — mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/verticalNav/.
 *
 * Displays the CURRENT APP'S nav items (Home / Contacts / Accounts / Sales / ...),
 * not the app list. Bottom "... More" trigger opens the full-screen App Launcher
 * (ui-app-launcher) where app switching happens. Matches the production Starter
 * app chrome.
 *
 * @api navItems    : array of { page, label, icon, href, isCurrent } for current app
 * @api currentPage : id of the active nav page (redundant with items[].isCurrent; accepted for clarity)
 *
 * Events dispatched:
 *   navigate         { page } — forwarded from chrome-vertical-nav-item click
 *   openapplauncher  { }      — fired when the "... More" trigger is clicked
 */
export default class VerticalNav extends LightningElement {
    @api navItems = [];
    @api currentPage;

    get hasNavItems() {
        return Array.isArray(this.navItems) && this.navItems.length > 0;
    }

    handleMoreClick() {
        this.dispatchEvent(
            new CustomEvent('openapplauncher', {
                bubbles: true,
                composed: true,
            }),
        );
    }
}
