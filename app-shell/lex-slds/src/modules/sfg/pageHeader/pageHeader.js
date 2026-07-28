import { LightningElement, api } from 'lwc';
import { getCloud } from 'data/clouds';
import { navigate } from '../../../router';

// Figma "Media Asset" component — Lightning theme variants exported as
// self-contained 500×281 SVGs (illustration + overlay + 96px white
// circle + icon all baked in). Vite emits them as hashed static
// assets in dist/ so they work under both `/` and nested Pages paths.
import heroVideoUrl from './assets/hero-video.svg?url';
import heroGuidedTourUrl from './assets/hero-guided-tour.svg?url';
import heroImageUrl from './assets/hero-image.svg?url';

const MEDIA_SOURCES = {
    video: heroVideoUrl,
    'guided-tour': heroGuidedTourUrl,
    image: heroImageUrl,
};

/**
 * Salesforce Go feature-page header (SFGo Component Library node 7107-1145).
 * Three states, all sharing the same white rounded card with an aurora
 * (indigo → violet) gradient hairline across the top:
 *
 *   not-owned     — "View Purchase Options" CTA, media panel on the right.
 *   not-started   — "Get Started" CTA, media panel on the right.
 *   configuration — No primary CTA in the header (status badge replaces
 *                   it), media panel still on the right so the layout
 *                   doesn't jolt when the user transitions from
 *                   not-started → configuration. Configuration UI
 *                   itself lives in the page body below.
 *
 * The status badge is driven strictly by `cardState` so it mirrors the
 * badge the sfg-feature-card would render on the Salesforce Go landing:
 * "In Progress" (in-progress), "Completed" (complete), "Suggested for
 * You" (suggested), and nothing for all other states.
 *
 * Media panel (Lightning theme — Figma "Media Asset" node 7107-1337):
 *   Three variants driven by `mediaType`, each backed by a self-contained
 *   500×281 SVG under ./assets/ (exported directly from the Figma source):
 *     video        — Figma 7107-1340 → hero-video.svg
 *     guided-tour  — Figma 16343-8097 → hero-guided-tour.svg
 *     image        — Figma 7107-1346 → hero-image.svg
 *   Consumers can override with any URL via `mediaImageUrl` (rendered
 *   with the same 500×281 aspect frame) if they want a bespoke hero for
 *   a specific feature.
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
 * @api mediaType       : 'video' (default) | 'guided-tour' | 'image'.
 *                        Selects which built-in Figma SVG is rendered.
 * @api mediaImageUrl   : optional URL override for the media panel.
 *                        When set, replaces the built-in Figma SVG for
 *                        this feature — same 500×281 aspect frame.
 * @api hideMedia       : when true, suppress the media panel entirely
 *                        and let the text column span the full header
 *                        width. Named opt-in (default false) so every
 *                        standard feature page keeps its illustration
 *                        without touching a template. Used by the
 *                        Agentforce feature page (Figma 17010-133219),
 *                        which is text-only across every state.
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
    /** Optional href for the middle "feature set" crumb. When set, the
     *  crumb renders as a keyboard-focusable link that navigates to
     *  the given path (used when the user arrives from a Feature Set
     *  page so the crumb links back to that set). When omitted, the
     *  crumb stays a non-clickable label — the historical behaviour
     *  where the section name is informational only. */
    @api featureSetHref = '';
    @api title = '';
    @api description = '';
    @api optionalLinks;
    @api locked = false;
    @api flush = false;
    @api hideFeatureSet = false;
    @api mediaType = 'video';
    @api mediaImageUrl;
    @api hideMedia = false;

    /** When true, render the coral "Builder" bar above the aurora
     *  hairline.  Set on user-created feature pages so stakeholders
     *  can clearly see they're inside the builder sandbox and can
     *  delete the page via the trailing button in the bar.
     *  Reference / hardcoded pages leave this off so the header
     *  keeps its authored, no-affordance look. */
    @api showBuilderBar = false;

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

    /** True when `featureSetHref` is a non-empty path — the template
     *  renders the crumb as a real link + click handler. False for
     *  the historical non-clickable label. */
    get hasFeatureSetHref() {
        return !!(this.featureSetHref && this.featureSetHref.length);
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

    /** Media panel is shown for every header state by default. The
     *  earlier design hid the panel in the `configuration` variant,
     *  but that produced a jarring layout shift on the not-started →
     *  in-progress transition (Get Started click) — the text column
     *  would suddenly span the full width, everything below
     *  reflowing. Keeping the panel visible across all three
     *  variants preserves the visual continuity that matters more
     *  in a demo context than the extra breathing room the
     *  configuration variant used to gain.
     *
     *  Consumers can opt out of the panel per-page via the
     *  `hide-media` boolean — currently used by the Agentforce
     *  feature page, which is text-only across every state
     *  (Figma 17010-133219). Coerced with the same defensive
     *  pattern as `flush` so attribute-only usage and
     *  hide-media={true} both work. */
    get showMedia() {
        const isHidden = this.hideMedia !== false && this.hideMedia != null;
        return !isHidden;
    }

    get gridClass() {
        // With the media panel hidden the text column should stretch
        // to fill the whole card rather than sit in the half-width
        // slot it occupies when paired with the illustration. The
        // `_no-media` modifier already exists in pageHeader.css and
        // collapses the two-column grid down to a single column, so
        // reuse it rather than inventing a new hook.
        return this.showMedia
            ? 'sfg-pheader__grid'
            : 'sfg-pheader__grid sfg-pheader__grid_no-media';
    }

    /** Normalised media type — falls back to 'video' for unknown values so
     *  we always render a valid variant rather than an empty panel. */
    get resolvedMediaType() {
        return MEDIA_SOURCES[this.mediaType] ? this.mediaType : 'video';
    }

    /** Resolved source URL for the panel image. `mediaImageUrl` (if
     *  provided) wins; otherwise fall back to the built-in Figma SVG
     *  for this variant. */
    get resolvedMediaSrc() {
        return this.mediaImageUrl || MEDIA_SOURCES[this.resolvedMediaType];
    }

    get mediaClass() {
        return `sfg-pheader__media sfg-pheader__media_${this.resolvedMediaType}`;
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

    /** Middle "feature set" crumb click. Only wired when
     *  featureSetHref is set (see hasFeatureSetHref). Navigates to
     *  that path and dispatches `featureSetClick` so a parent can
     *  observe / preventDefault the crumb navigation if needed. */
    handleFeatureSetClick(event) {
        event.preventDefault();
        const path = this.featureSetHref;
        if (path) navigate(path);
        this.dispatchEvent(
            new CustomEvent('featuresetclick', {
                detail: { path },
                bubbles: true,
                composed: true,
            }),
        );
    }

    /**
     * Setup click in the builder bar — opens the host page's
     * Setup slide-in panel where the feature body sections are
     * configured.  Header component just fires the intent; the
     * host owns the panel state so multiple triggers can share it.
     */
    handleSetupClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('setup', {
                bubbles: true,
                composed: true,
            }),
        );
    }

    /**
     * Delete-page click in the builder bar.  This component only
     * fires the intent — the host page is the delete authority
     * (owns confirmation + store write + navigate).  Keeping the
     * confirm() out of here means any future non-feature-page
     * consumer of this header can wire its own confirmation flow
     * without wrestling ours.
     */
    handleDeletePageClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('deletepage', {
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
