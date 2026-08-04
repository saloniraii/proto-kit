import { LightningElement, api } from 'lwc';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import UpgradeModal from 'ui/upgradeModal';

/**
 * Page Unlock Bar — the "P2 Page Unlock Bar" pattern from the WIP PLG
 * Design System. Thin ribbon at the top of a page with a short pitch and a
 * single "Explore Upgrades" CTA.
 *
 * Unlike the teasers, this isn't data-driven from the TEASER_DATA registry;
 * consumers pass explicit message/CTA props. It's intended for page-level
 * upsell messaging that doesn't fit a specific feature teaser.
 *
 * @api message       — short copy (one sentence)
 * @api ctaLabel      — CTA label (default: "Explore Upgrades")
 * @api featureName   — passed to UpgradeModal on click
 * @api showOnlyIn    — optional: 'freemium' | 'starter' | 'freemium,starter' (csv)
 *                       — only render the bar if the current edition matches.
 *                       Leave blank to always render (e.g., during dev/demo).
 */
export default class PageUnlockBar extends LightningElement {
    @api message;
    @api ctaLabel = 'Explore Upgrades';
    @api featureName;
    @api showOnlyIn;

    _edition = getCurrentEdition();
    _unsub;

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get shouldRender() {
        if (!this.showOnlyIn) return true;
        const allow = this.showOnlyIn.split(',').map((s) => s.trim());
        return allow.includes(this._edition);
    }

    async handleClick() {
        await UpgradeModal.open({
            currentEdition: this._edition,
            featureName: this.featureName,
            size: 'medium',
            label: this.featureName || 'Upgrade',
        });
    }
}
