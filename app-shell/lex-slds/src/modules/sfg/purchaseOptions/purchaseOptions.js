import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go feature-page "Purchase Options" accordion.
 * Figma: SFGo — Component Library, node 7116-120873.
 *
 * Two type variants + two accordion states:
 *
 *   type=purchase (user does not own the feature)
 *     - Collapsed: "Purchase Options" bar with chevron
 *     - Expanded: 3 sfg-purchase-card tiers side-by-side
 *
 *   type=upgrade (user owns the feature — offer an upgrade path)
 *     - Collapsed: "Upgrade" bar with chevron
 *     - Expanded: single row with a title, description, and two
 *                 buttons (primary "Explore Upgrade Options" +
 *                 secondary "Watch the Video" link)
 *
 * The `type` is derived upstream from the feature's card state via
 * getPurchaseType() in data/features — 'upsell' state → 'purchase',
 * everything else → 'upgrade'.
 *
 * @api type            : 'purchase' | 'upgrade' (default 'upgrade')
 * @api title           : accordion header label. Defaults to
 *                        "Purchase Options" for the purchase type
 *                        and "Upgrade" for the upgrade type.
 * @api initialExpanded : whether the accordion is open on first
 *                        render. Defaults to false (collapsed).
 * @api tiers           : [{ tag, description, price, priceUnit,
 *                          primaryLabel, primaryHref,
 *                          secondaryLabel?, secondaryHref?,
 *                          features?, seeMoreLabel?, seeMoreHref? }]
 *                        for purchase type. Rendered as
 *                        sfg-purchase-card children in a row.
 * @api upgrade         : { title, description, primaryLabel,
 *                          primaryHref, secondaryLabel?,
 *                          secondaryHref? } for upgrade type.
 *
 * Events:
 *   toggle          — bubbles + composed; detail = { expanded }
 *   primaryclick    — re-emitted from purchase-card CTAs OR from the
 *                     upgrade primary button. detail = { label, href,
 *                     tierIndex? }
 */

const KNOWN_TYPES = new Set(['purchase', 'upgrade']);

const DEFAULT_TITLES = {
    purchase: 'Purchase Options',
    upgrade: 'Upgrade',
};

export default class PurchaseOptions extends LightningElement {
    @api type = 'upgrade';
    @api title;
    @api initialExpanded = false;
    @api tiers;
    @api upgrade;

    _expanded = false;
    _initialized = false;

    connectedCallback() {
        if (!this._initialized) {
            this._expanded = Boolean(this.initialExpanded);
            this._initialized = true;
        }
    }

    get resolvedType() {
        return KNOWN_TYPES.has(this.type) ? this.type : 'upgrade';
    }

    get isPurchase() {
        return this.resolvedType === 'purchase';
    }
    get isUpgrade() {
        return this.resolvedType === 'upgrade';
    }

    get computedTitle() {
        return this.title || DEFAULT_TITLES[this.resolvedType];
    }

    get expanded() {
        return this._expanded;
    }

    get expandedString() {
        return String(this._expanded);
    }

    get chevronIcon() {
        return this._expanded
            ? 'utility:chevrondown'
            : 'utility:chevronright';
    }

    get accordionClass() {
        return this._expanded
            ? 'sfg-po sfg-po_expanded'
            : 'sfg-po sfg-po_collapsed';
    }

    get computedTiers() {
        if (!Array.isArray(this.tiers)) return [];
        return this.tiers.map((tier, idx) => ({
            key: `tier-${idx}`,
            tag: tier.tag || 'Upgrade',
            description: tier.description || '',
            price: tier.price || '',
            priceUnit: tier.priceUnit || '',
            primaryLabel: tier.primaryLabel || 'Buy Now',
            primaryHref: tier.primaryHref || '#',
            secondaryLabel: tier.secondaryLabel || '',
            secondaryHref: tier.secondaryHref || '#',
            features: tier.features || [],
            seeMoreLabel: tier.seeMoreLabel || 'See more...',
            seeMoreHref: tier.seeMoreHref || '#',
        }));
    }

    get computedUpgrade() {
        if (!this.upgrade || typeof this.upgrade !== 'object') return null;
        return {
            title: this.upgrade.title || '',
            description: this.upgrade.description || '',
            primaryLabel: this.upgrade.primaryLabel || 'Explore Upgrade Options',
            primaryHref: this.upgrade.primaryHref || '#',
            secondaryLabel: this.upgrade.secondaryLabel || '',
            secondaryHref: this.upgrade.secondaryHref || '#',
        };
    }

    get hasUpgradeSecondary() {
        const u = this.computedUpgrade;
        return Boolean(u && u.secondaryLabel);
    }

    /** True when the body can render — data must exist for the type. */
    get hasBody() {
        return this.isPurchase
            ? this.computedTiers.length > 0
            : Boolean(this.computedUpgrade);
    }

    handleToggle() {
        this._expanded = !this._expanded;
        this.dispatchEvent(
            new CustomEvent('toggle', {
                detail: { expanded: this._expanded },
                bubbles: true,
                composed: true,
            }),
        );
    }

    /** Forward a card's primary click, tagged with the tier index. */
    handleTierPrimary(event) {
        const tierIndex = Number(event.currentTarget.dataset.index);
        const detail = { ...(event.detail || {}), tierIndex };
        this.dispatchEvent(
            new CustomEvent('primaryclick', {
                detail,
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleUpgradePrimary(event) {
        event.preventDefault();
        const u = this.computedUpgrade;
        this.dispatchEvent(
            new CustomEvent('primaryclick', {
                detail: {
                    label: u ? u.primaryLabel : '',
                    href: u ? u.primaryHref : '#',
                },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
