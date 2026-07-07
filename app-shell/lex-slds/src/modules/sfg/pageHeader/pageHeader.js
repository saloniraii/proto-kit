import { LightningElement, api } from 'lwc';
import { getCloud } from 'data/clouds';
import { navigate } from '../../../router';

/**
 * Salesforce Go feature-page header (SFGo Component Library node 7107-1145).
 * Three states, all sharing the same white rounded card with an aurora
 * (indigo → violet) gradient hairline across the top:
 *
 *   not-owned     — "View Purchase Options" CTA, media panel on the right.
 *   not-started   — "Get Started" CTA, media panel on the right.
 *   configuration — No primary CTA in the header, no media panel — the
 *                   configuration UI lives in the page body below.
 *
 * The status badge is driven strictly by `cardState` so it mirrors the
 * badge the sfg-feature-card would render on the Salesforce Go landing:
 * "In Progress" (in-progress), "Completed" (complete), "Suggested for
 * You" (suggested), and nothing for all other states.
 *
 * Prototype media panel is a stylised placeholder (blue gradient + play
 * button glyph) rather than the exact Codey/computer illustration from the
 * source file; swap in a real asset later without touching this API.
 *
 * @api state           : header state ('not-owned' | 'not-started' | 'configuration')
 * @api cardState       : the card state this page is bound to. Drives the
 *                        status badge so header status mirrors card status.
 *                        Also used by consumers (via getPageHeaderState in
 *                        data/features) to derive the correct `state`.
 * @api cloud           : cloud slug for the cloud row
 * @api featureSet      : breadcrumb segment between "Salesforce Go" and title
 * @api title           : feature title (large display type)
 * @api description     : body copy
 * @api optionalLinks   : optional [{ label, href }] shown between description
 *                        and the CTA/badge row
 * @api locked          : renders a small lock icon next to the title.
 *                        Automatically true for state === 'not-owned'.
 * @api flush           : when true, drop the card border-radius and shadow
 *                        so the header sits edge-to-edge inside its
 *                        parent (used on the feature page).
 * @api hideFeatureSet  : when true, the "Feature Set Name (JTBD)" middle
 *                        crumb is hidden so the breadcrumb collapses to
 *                        "Salesforce Go > Feature Name" — used when the
 *                        user arrived here from the Salesforce Go landing.
 *                        Named opt-in (rather than showFeatureSet default
 *                        true) because LWC requires boolean @api props
 *                        to default to false.
 *
 * Events:
 *   cta         — bubbles + composed; fires when the header CTA is clicked.
 *                 detail = { state, title }.
 *   backclick   — bubbles + composed; fires when the "Salesforce Go"
 *                 breadcrumb crumb is clicked. detail = { path }.
 */

const CTA_LABELS = {
    'not-owned': 'View Purchase Options',
    'not-started': 'Get Started',
    configuration: '',
};

/**
 * Card-state → header badge. Mirrors the sfg-feature-card badge exactly:
 * only in-progress / complete / suggested show a badge on the card, so
 * only those three show a badge on the header. Everything else (upsell,
 * monitor, view-only, not-started, placeholder) shows no badge.
 */
const STATUS_BADGES = {
    'in-progress': { label: 'In Progress', variant: 'neutral', slot: 'left' },
    complete: { label: 'Completed', variant: 'success', slot: 'left' },
    suggested: { label: 'Suggested for You', variant: 'suggested', slot: 'right' },
};

export default class PageHeader extends LightningElement {
    @api state = 'configuration';
    @api cardState;
    @api cloud;
    @api featureSet = 'Feature Set Name (JTBD)';
    @api title = '';
    @api description = '';
    @api optionalLinks;
    @api locked = false;
    @api flush = false;
    @api hideFeatureSet = false;

    get cloudLabel() {
        const resolved = getCloud(this.cloud);
        return resolved ? resolved.label : this.cloud || '';
    }

    get cardClass() {
        // Coerce so both `flush` (attribute-only) and flush={true} work,
        // and flush={false} correctly falls through to the default look.
        const isFlush = this.flush !== false && this.flush != null;
        return isFlush ? 'sfg-pheader sfg-pheader_flush' : 'sfg-pheader';
    }

    /** Inverse convenience for template use (`lwc:if={showFeatureSet}`). */
    get showFeatureSet() {
        return this.hideFeatureSet === false || this.hideFeatureSet == null;
    }

    get isNotOwned() {
        return this.state === 'not-owned';
    }

    get isNotStarted() {
        return this.state === 'not-started';
    }

    get isConfiguration() {
        return this.state === 'configuration';
    }

    /** Media panel is hidden for the configuration state per Figma. */
    get showMedia() {
        return !this.isConfiguration;
    }

    get gridClass() {
        return this.showMedia
            ? 'sfg-pheader__grid'
            : 'sfg-pheader__grid sfg-pheader__grid_no-media';
    }

    get showLock() {
        return this.locked || this.isNotOwned;
    }

    get ctaLabel() {
        return CTA_LABELS[this.state] || '';
    }

    get showCta() {
        return !!this.ctaLabel;
    }

    /** Resolved status badge (or null). Mirrors the card badge exactly. */
    get statusBadge() {
        return STATUS_BADGES[this.cardState] || null;
    }

    /** Left slot: In Progress / Completed pills, next to (or in place of) the CTA. */
    get leftBadge() {
        const badge = this.statusBadge;
        return badge && badge.slot === 'left' ? badge : null;
    }

    /** Right slot: Suggested for You yukon pill, opposite the CTA. */
    get rightBadge() {
        const badge = this.statusBadge;
        return badge && badge.slot === 'right' ? badge : null;
    }

    get leftBadgeClass() {
        const badge = this.leftBadge;
        return badge
            ? `sfg-pheader__badge sfg-pheader__badge_${badge.variant}`
            : 'sfg-pheader__badge';
    }

    get rightBadgeClass() {
        const badge = this.rightBadge;
        return badge
            ? `sfg-pheader__badge sfg-pheader__badge_${badge.variant}`
            : 'sfg-pheader__badge';
    }

    /** Suggested-for-You gets an Einstein glyph inside the pill. */
    get rightBadgeIcon() {
        return this.rightBadge?.variant === 'suggested' ? 'utility:einstein' : null;
    }

    get computedOptionalLinks() {
        if (!this.optionalLinks || !Array.isArray(this.optionalLinks)) {
            return [];
        }
        return this.optionalLinks.map((link, idx) => ({
            key: `${link.label}-${idx}`,
            label: link.label,
            href: link.href || '#',
        }));
    }

    get hasOptionalLinks() {
        return this.computedOptionalLinks.length > 0;
    }

    handleCtaClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('cta', {
                detail: { state: this.state, title: this.title },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleBackClick(event) {
        event.preventDefault();
        // Navigate to the Salesforce Go landing.
        navigate('/setup/salesforce-go');
        this.dispatchEvent(
            new CustomEvent('backclick', {
                detail: { path: '/setup/salesforce-go' },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
