import { LightningElement, api } from 'lwc';

/**
 * Single pricing tier card used inside sfg-purchase-options's
 * Purchase variant. Figma: SFGo — Component Library, node 21180-92059
 * (Type=Purchase). Three of these cards sit side-by-side in the
 * expanded Purchase accordion.
 *
 * Anatomy (top → bottom):
 *   - "Upgrade" tag (small blue link-style label centered)
 *   - description paragraph
 *   - big price (SF Pro Light 40)
 *   - price unit ("USD/user/month")
 *   - primary CTA button ("Buy Now" | "Contact Sales" | "Compare Editions")
 *   - optional secondary link ("or Contact Sales")
 *   - hairline divider
 *   - checkmark-bulleted feature list
 *   - "See more..." link at the bottom
 *
 * @api tag         : small tag label above the description
 *                    (default "Upgrade" per Figma)
 * @api description : marketing copy for the tier
 * @api price       : display price (e.g. "$100")
 * @api priceUnit   : unit text below the price (e.g. "USD/user/month")
 * @api primaryLabel: CTA button label
 * @api primaryHref : CTA href
 * @api secondaryLabel : optional secondary link label
 *                      ("or Contact Sales") — omit to hide
 * @api secondaryHref  : optional secondary link href
 * @api features    : [{ label }] checkmark items shown below the divider
 * @api seeMoreLabel: label for the trailing "See more…" link
 * @api seeMoreHref : href for the trailing "See more…" link
 *
 * Events:
 *   primaryclick — bubbles + composed; detail = { label, href }
 */
export default class PurchaseCard extends LightningElement {
    @api tag = 'Upgrade';
    @api description = '';
    @api price = '';
    @api priceUnit = '';
    @api primaryLabel = 'Buy Now';
    @api primaryHref = '#';
    @api secondaryLabel = '';
    @api secondaryHref = '#';
    @api features;
    @api seeMoreLabel = 'See more...';
    @api seeMoreHref = '#';

    get hasSecondary() {
        return Boolean(this.secondaryLabel);
    }

    get computedFeatures() {
        if (!Array.isArray(this.features)) return [];
        return this.features.map((f, idx) => ({
            key: `${f.label || 'feature'}-${idx}`,
            label: f.label || String(f),
        }));
    }

    /**
     * Split the price string into currency symbol + amount so we can
     * render the "$" at 25.8px alongside the 40px amount, matching
     * the exact spec in Figma node 21180-91895. Everything before
     * the first digit is treated as the currency portion so "$100"
     * and "€500" both work.
     */
    get priceParts() {
        const p = String(this.price || '');
        const match = p.match(/^([^\d.-]*)(.+)$/);
        if (!match) return { currency: '', amount: p };
        return { currency: match[1] || '', amount: match[2] || '' };
    }

    get hasPriceCurrency() {
        return Boolean(this.priceParts.currency);
    }

    get priceCurrency() {
        return this.priceParts.currency;
    }

    get priceAmount() {
        return this.priceParts.amount;
    }

    get hasFeatures() {
        return this.computedFeatures.length > 0;
    }

    get hasSeeMore() {
        return Boolean(this.seeMoreLabel && this.seeMoreHref);
    }

    handlePrimaryClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('primaryclick', {
                detail: { label: this.primaryLabel, href: this.primaryHref },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
