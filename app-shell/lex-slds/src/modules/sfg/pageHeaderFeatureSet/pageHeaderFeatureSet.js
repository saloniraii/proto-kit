import { LightningElement, api } from 'lwc';
import { getCloud } from 'data/clouds';
import { navigate } from '../../../router';

/**
 * Salesforce Go "feature-set / solution-set" page header. Sibling of
 * sfg-page-header, but scoped to pages that represent a collection of
 * features (Initial Setup pages, section-detail pages, JTBD landings).
 * Sourced from SFGo Component Library node 20587-44361, Lightning theme.
 *
 * Structural anatomy, top → bottom (all inside the same white surface):
 *   1. 12px aurora color bar (indigo → violet gradient) as a page
 *      accent, edge-to-edge across the header's width. Same visual
 *      language as sfg-page-header so the two feel like siblings.
 *   2. Breadcrumb row + top-right utility actions (refresh + kebab).
 *      Breadcrumb reads "Salesforce Go > {crumbLabel}". The parent
 *      crumb is a link back to the Salesforce Go landing; the current
 *      crumb defaults to the page title but can be overridden via
 *      @api crumbLabel when the display title is too long for a
 *      breadcrumb (e.g. "Initial Setup — Sales" → crumb "Initial Setup").
 *   3. Hero — cloud icon + cloud label, big title, description, optional
 *      links, optional progress badge.
 *
 * Distinct from sfg-page-header:
 *   • No CTA button.
 *   • No media panel on the right.
 *   • Progress is a single free-form badge label (product decides copy),
 *     not a card-state → badge map, because a feature set doesn't have
 *     the same not-owned / not-started / configuration / complete states
 *     an individual feature does.
 *
 * @api cloud            : cloud slug for the cloud row (uses sfg-cloud-icon).
 * @api cloudLabel       : optional override for the cloud label. If omitted,
 *                         resolves via data/clouds.getCloud(cloud).
 * @api title            : page title (large display type).
 * @api description      : body copy under the title.
 * @api crumbLabel       : label for the current-page breadcrumb crumb.
 *                         Defaults to `title` when not provided.
 * @api parentLabel      : label for the parent breadcrumb link.
 *                         Defaults to 'Salesforce Go'.
 * @api parentPath       : URL for the parent breadcrumb link.
 *                         Defaults to '/setup/salesforce-go'.
 * @api intermediateCrumbs : optional array of `{ label, href?, id? }`
 *                         entries rendered between the parent and
 *                         current crumbs. Used by pages that want to
 *                         express an in-page hierarchy (e.g. Initial
 *                         Setup → Option pick → Turn On view). Click
 *                         handling is delegated: each intermediate
 *                         crumb dispatches `crumbclick` with the full
 *                         detail so the parent can decide whether to
 *                         navigate (via href) or handle in-page (via
 *                         the id / label lookup).
 * @api optionalLinks    : optional [{ label, href, external? }] array
 *                         rendered as a horizontal row of small links
 *                         below the description. Each link with
 *                         external:true shows an external-link icon.
 * @api progressLabel    : optional string; when non-empty, renders the
 *                         progress badge (white pill with grey border)
 *                         at the bottom of the hero. Common values:
 *                         'In Progress', 'Completed'. Empty/undefined
 *                         hides the badge (the default state for pages
 *                         that don't track progress yet).
 * @api flush            : when true, drop the outer border-radius / box-
 *                         shadow so the header sits edge-to-edge inside
 *                         its parent (mirrors the same @api on
 *                         sfg-page-header — pages using both should
 *                         pass this consistently).
 *
 * Events:
 *   backclick    — bubbles + composed; fires when the parent crumb is
 *                  clicked. detail = { path }.
 *   crumbclick   — bubbles + composed; fires when an intermediate
 *                  crumb is clicked. Default is preventDefault'd — the
 *                  parent decides how to route.
 *                  detail = { label, href, id, index }.
 *   refreshclick — bubbles + composed; fires when the refresh button
 *                  is clicked. detail = {}.
 *   overflowclick — bubbles + composed; fires when the kebab button
 *                  is clicked. detail = {}.
 */
export default class PageHeaderFeatureSet extends LightningElement {
    @api cloud = '';
    @api cloudLabel = '';
    @api title = '';
    @api description = '';
    @api crumbLabel = '';
    @api parentLabel = 'Salesforce Go';
    @api parentPath = '/setup/salesforce-go';
    @api intermediateCrumbs;
    @api optionalLinks;
    @api progressLabel = '';
    @api flush = false;

    /** Resolved cloud label — parent override wins, otherwise resolved
     *  via data/clouds so a bare `cloud="sales"` renders "Sales". Falls
     *  back to the raw slug so we still print something on unknown
     *  clouds during development. */
    get resolvedCloudLabel() {
        if (this.cloudLabel) return this.cloudLabel;
        const resolved = getCloud(this.cloud);
        return resolved ? resolved.label : this.cloud || '';
    }

    /** Resolved crumb label — the current-page crumb. Parent override
     *  wins; if none, we fall back to the page title so the breadcrumb
     *  always shows something meaningful. */
    get resolvedCrumbLabel() {
        return this.crumbLabel || this.title || '';
    }

    /** Intermediate crumbs prepared for the template — each iteration
     *  produces two DOM elements (anchor + separator) so LWC needs
     *  unique keys per element (siblings can't share a key). We
     *  derive both from the base `crumb.id ?? index`. `index` is
     *  echoed back on the event so the parent can match on it. */
    get resolvedIntermediateCrumbs() {
        if (!Array.isArray(this.intermediateCrumbs)) return [];
        return this.intermediateCrumbs.map((c, index) => {
            const base = c.id != null ? String(c.id) : `crumb-${index}`;
            return {
                ...c,
                index,
                linkKey: `${base}-link`,
                sepKey: `${base}-sep`,
                // Empty href renders as "#" so the anchor stays keyboard-
                // reachable without navigating anywhere the browser sees.
                resolvedHref: c.href || '#',
            };
        });
    }

    get hasIntermediateCrumbs() {
        return this.resolvedIntermediateCrumbs.length > 0;
    }

    get hasCloud() {
        return !!(this.cloud || this.cloudLabel);
    }

    get hasDescription() {
        return !!(this.description && this.description.length);
    }

    get hasOptionalLinks() {
        return Array.isArray(this.optionalLinks) && this.optionalLinks.length > 0;
    }

    get hasProgress() {
        return !!(this.progressLabel && this.progressLabel.length);
    }

    /** Root class — mirrors sfg-page-header's flush treatment so the
     *  two components sit consistently on the same pages. Non-flush
     *  gets a rounded surface + subtle shadow; flush drops both so
     *  the header can align edge-to-edge with the page content. */
    get rootClass() {
        return this.flush
            ? 'sfg-pheaderfs sfg-pheaderfs_flush'
            : 'sfg-pheaderfs';
    }

    handleBack(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('backclick', {
                detail: { path: this.parentPath },
                bubbles: true,
                composed: true,
            }),
        );
        // Local convenience navigation — mirrors sfg-page-header. Consumers
        // can preventDefault via the backclick event if they want to
        // handle routing themselves; otherwise we send them home.
        navigate(this.parentPath);
    }

    /** Intermediate crumb click. Always preventDefault + emit the
     *  event — routing is the parent's responsibility (a page might
     *  want to swap in-page view, navigate() to href, or both). We
     *  intentionally do NOT call navigate(href) here so pages using
     *  this crumb for in-page transitions (Initial Setup option-pick
     *  → back to option-selection) don't take an unnecessary route
     *  round-trip. */
    handleIntermediateCrumb(event) {
        event.preventDefault();
        const index = Number(event.currentTarget?.dataset?.index);
        const crumb = this.resolvedIntermediateCrumbs[index];
        if (!crumb) return;
        this.dispatchEvent(
            new CustomEvent('crumbclick', {
                detail: {
                    label: crumb.label,
                    href: crumb.href,
                    id: crumb.id,
                    index,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleRefresh(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('refreshclick', {
                detail: {},
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleOverflow(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('overflowclick', {
                detail: {},
                bubbles: true,
                composed: true,
            }),
        );
    }
}
