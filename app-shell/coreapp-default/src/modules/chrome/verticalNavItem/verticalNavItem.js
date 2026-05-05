import { LightningElement, api } from 'lwc';

/**
 * Individual nav item on the Suite vertical rail. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/verticalNavAppItem/ but
 * scoped to NAV ITEMS (a page within the current app), not apps themselves.
 * App switching happens via ui-app-launcher.
 *
 * @api item: { page, label, icon, href, isCurrent }
 *
 * Emits `navigate` with { page } on click; parent (shell-app) consumes via
 * handleNavNavigate and calls router.navigate() for the route.
 */
export default class VerticalNavItem extends LightningElement {
    @api item;

    get rootClass() {
        const base = 'nav-item';
        return this.item?.isCurrent ? `${base} nav-item_current` : base;
    }

    get ariaCurrent() {
        return this.item?.isCurrent ? 'page' : null;
    }

    handleClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('navigate', {
                detail: { page: this.item?.page },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
