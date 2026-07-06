import { LightningElement, api } from 'lwc';
import { getCurrentEdition } from '../../../build/editionContext';
import UpgradeModal from 'ui/upgradeModal';

/**
 * Fake App — full-page placeholder shown in place of a real app that's
 * gated in the current edition (e.g., Commerce or Marketing in Freemium).
 *
 * Mirrors the shape of
 * core/ui-easy-components/modules/runtime_sales_easy/appOverview/ +
 * runtime_sales_easy/freeQuoteContent/ for the prototype: hero image, 3
 * benefit cards, a primary CTA that opens UpgradeModal.
 *
 * @api title       — page title ("Marketing", "Commerce")
 * @api tagline     — one-line pitch under title
 * @api heroImage   — optional hero image URL
 * @api benefits    — array of { icon, title, description } (3 items recommended)
 * @api ctaLabel    — primary CTA label (default "Explore Upgrades")
 * @api featureName — passed to UpgradeModal on CTA click
 *
 * Event: `fakeappmounted` dispatched on connected (bubbles+composed) so the
 * shell can hide the utility bar if it wants to (per production: fake apps
 * don't show the utility bar). Prototype: event is informational only.
 */
export default class FakeApp extends LightningElement {
    @api title;
    @api tagline;
    @api heroImage;
    @api benefits = [];
    @api ctaLabel = 'Explore Upgrades';
    @api featureName;

    connectedCallback() {
        this.dispatchEvent(
            new CustomEvent('fakeappmounted', { bubbles: true, composed: true }),
        );
    }

    get hasHeroImage() {
        return !!this.heroImage;
    }

    get benefitRows() {
        return (this.benefits || []).map((b, i) => ({ ...b, key: `benefit-${i}` }));
    }

    async handleCtaClick() {
        await UpgradeModal.open({
            currentEdition: getCurrentEdition(),
            featureName: this.featureName || this.title,
            size: 'medium',
            label: this.featureName || this.title || 'Upgrade',
        });
    }
}
