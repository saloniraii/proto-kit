import { LightningElement, api } from 'lwc';

/**
 * Individual nav item on the Suite vertical rail. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/verticalNavAppItem/ but
 * scoped to NAV ITEMS (a page within the current app), not apps themselves.
 * App switching happens via ui-app-launcher.
 *
 * Production renders the rail icon as an <img src="/projRes/.../*.svg">
 * pre-rendered to monochrome white. We mirror that approach by serving the
 * standard:* SVGs directly from public/images/icons/standard/ — they're
 * already white-fill in the SLDS source, so they render as white-on-dark
 * naturally without any filter trick.
 *
 * @api item: { page, label, icon, href, isCurrent }
 *           where icon is an SLDS token like "standard:account".
 *
 * Emits `navigate` with { page } on click; parent (shell-app) consumes via
 * handleNavNavigate and calls router.navigate() for the route.
 */
export default class VerticalNavItem extends LightningElement {
    @api item;

    get rootClass() {
        const base = 'appItem';
        return this.item?.isCurrent ? `${base} selected` : base;
    }

    get ariaCurrent() {
        return this.item?.isCurrent ? 'page' : null;
    }

    /** Resolve "standard:account" → "/images/icons/standard/account.svg". */
    get iconSrc() {
        const token = this.item?.icon;
        if (typeof token !== 'string' || !token.includes(':')) return null;
        const [family, name] = token.split(':');
        return `/images/icons/${family}/${name}.svg`;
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
