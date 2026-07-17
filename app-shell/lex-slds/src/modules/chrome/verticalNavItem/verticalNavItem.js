import { LightningElement, api } from 'lwc';
import { assetUrl } from 'data/assetUrl';

/**
 * Individual nav item on the Suite vertical rail. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/verticalNavAppItem/ but
 * scoped to NAV ITEMS (a page within the current app), not apps themselves.
 * App switching happens via ui-app-launcher.
 *
 * Renders the rail glyph via `lightning-icon variant="inverse"` so the
 * SLDS sprite renders white-on-dark to match the Figma SCUX vertical-nav
 * spec (utility:* monochrome glyphs, not the colorful standard:* sprites).
 *
 * @api item: { page, label, icon, href, isCurrent }
 *           where icon is an SLDS token like "utility:home".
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

    /**
     * The Figma SCUX vertical-nav spec uses bespoke product-cloud glyphs
     * (Sales/Marketing/Service/Your Account) that aren't in the SLDS
     * sprite. Those are vendored as SVGs under public/images/icons/cloud/
     * and addressed via a `cloud:<name>` token. Anything else (utility:*,
     * standard:*) falls through to lightning-icon.
     */
    get isCloudIcon() {
        return typeof this.item?.icon === 'string' && this.item.icon.startsWith('cloud:');
    }

    get cloudIconSrc() {
        if (!this.isCloudIcon) return null;
        const name = this.item.icon.split(':')[1];
        // BASE_URL-resolved (data/assetUrl) — correct in dev (base "/") AND under a
        // static sub-path (base "./"). A bare "images/…" 404s in dev at a deep route
        // (/starter/coworker → /starter/images/…); a hard "/images/…" 404s on a
        // sub-path host. BASE_URL is the one form correct in both.
        return assetUrl(`images/icons/cloud/${name}.svg`);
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
