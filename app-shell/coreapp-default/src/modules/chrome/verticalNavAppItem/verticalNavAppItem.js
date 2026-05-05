import { LightningElement, api } from 'lwc';

/**
 * Individual icon in the Suite vertical nav rail. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/verticalNavAppItem/ but
 * simplified for the prototype (no NavigationMixin, no themed-icons metadata,
 * no DnD).
 *
 * Emits `appswitching` with { app: <appId> } when clicked, bubbling+composed
 * so shell-app's handleAppSwitch consumes it directly.
 */
export default class VerticalNavAppItem extends LightningElement {
    /** @type {{ id: string, label: string, icon: string, isCurrent: boolean }} */
    @api app;

    get rootClass() {
        const base = 'nav-app-item';
        return this.app?.isCurrent ? `${base} nav-app-item_current` : base;
    }

    get ariaCurrent() {
        return this.app?.isCurrent ? 'page' : null;
    }

    handleClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('appswitching', {
                detail: { app: this.app?.id },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
