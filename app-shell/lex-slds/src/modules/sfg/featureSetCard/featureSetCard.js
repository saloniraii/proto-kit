import { LightningElement, api } from 'lwc';
import { getCloud } from 'data/clouds';

/**
 * Salesforce Go Feature Set card — one card per feature set on the
 * Salesforce Go landing (SFGo Component Library node 2006-7817). A
 * feature set groups multiple features under a single "Solution
 * Oriented" narrative; the card renders the group's cloud, title,
 * description, and a preview list of feature names. Clicking the
 * CTA takes the user to the corresponding Feature Set page
 * (/setup/salesforce-go/feature-set/<id>).
 *
 * State-driven anatomy (top → bottom):
 *
 *   Header
 *     • cloud row     — cloud icon + cloud name (14px blue link-style)
 *     • title         — 20px SF Pro Display Medium, #181818
 *     • sector badge  — optional pill, shown only when `sector` is set
 *     • description   — 13px body copy
 *
 *   Feature list
 *     • "Includes" label (16px)
 *     • bullet list of feature names, each with an optional lock icon
 *       (the atom renders whatever the parent passed via `features`;
 *       feature-page routing is the parent's concern)
 *
 *   Footer
 *     • in-progress state — "In Progress" mini-badges on the left +
 *       solid-blue "Keep Going" CTA on the right
 *     • default / view-only — outline "View All Features" CTA on the
 *       right (no badges)
 *
 * @api setId        : stable identifier — echoed back on cta event
 *                     so parents can route without walking the DOM.
 *                     Named `setId` (not `id`) because `id` is a
 *                     reserved DOM attribute in LWC and the value
 *                     wouldn't propagate to the component property.
 * @api state        : 'default' | 'in-progress' | 'view-only'
 * @api cloud        : cloud slug from data/clouds (resolves label +
 *                     drives sfg-cloud-icon glyph).
 * @api cloudLabel   : optional label override — wins over the
 *                     data/clouds lookup so e.g. "Sales Cloud" can be
 *                     printed even for the "sales" slug.
 * @api title        : feature set title (20px).
 * @api description  : body copy under the title.
 * @api features     : preview list [{ id, label, locked? }]. Rendered
 *                     as the "Includes" bullet list. The card
 *                     truncates visually via CSS if the list is too
 *                     long; product should keep this under 4-5 for
 *                     the Figma layout.
 * @api sector       : optional sector badge label (e.g. "Financial
 *                     Services"). Renders a small pill under the
 *                     title when set. Omitted → no badge.
 * @api progressLabel : optional custom text for the in-progress
 *                     badges (default "In Progress"). Pass a number
 *                     if you'd rather show "3 in progress" — free-
 *                     form string.
 * @api progressCount : how many "In Progress" badges to render on
 *                     the left side of the footer (in-progress state
 *                     only). Defaults to 2 to match Figma sample.
 * @api ctaLabel     : optional CTA-label override. When omitted, the
 *                     per-state default is used ("View All Features"
 *                     / "Keep Going").
 *
 * Events (bubble + composed):
 *   cta { setId, state, title } — fires when the primary CTA is
 *     clicked. `setId` echoes the @api of the same name.
 */

const CTA_LABELS = {
    default: 'View All Features',
    'in-progress': 'Keep Going',
    'view-only': 'View All Features',
};

const KNOWN_STATES = new Set(Object.keys(CTA_LABELS));

export default class FeatureSetCard extends LightningElement {
    @api setId = '';
    @api cloud = '';
    @api cloudLabel = '';
    @api title = '';
    @api description = '';
    @api features;
    @api sector = '';
    @api progressLabel = 'In Progress';
    @api progressCount = 2;
    @api ctaLabel = '';

    _state = 'default';

    @api
    get state() {
        return this._state;
    }
    set state(value) {
        this._state = KNOWN_STATES.has(value) ? value : 'default';
    }

    get isInProgress() {
        return this._state === 'in-progress';
    }

    get hasSector() {
        return !!(this.sector && this.sector.length);
    }

    /** Resolved cloud label — parent override wins, otherwise resolved
     *  via data/clouds. Falls back to raw slug so unknown clouds
     *  still print something during development. */
    get resolvedCloudLabel() {
        if (this.cloudLabel) return this.cloudLabel;
        const resolved = getCloud(this.cloud);
        return resolved ? resolved.label : this.cloud || '';
    }

    /** Feature list prepared for the template — filters out non-object
     *  entries, defaults `label` to `id`, and pairs each with a
     *  stable key so LWC reuses DOM on re-render. */
    get preparedFeatures() {
        if (!Array.isArray(this.features)) return [];
        return this.features
            .filter((f) => f && typeof f === 'object')
            .map((f, index) => ({
                key: f.id != null ? String(f.id) : `feature-${index}`,
                label: f.label || f.id || '',
                locked: !!f.locked,
            }));
    }

    get hasFeatures() {
        return this.preparedFeatures.length > 0;
    }

    /** Array of `progressCount` badge entries for the template —
     *  each with a stable key so `for:each` can render them. */
    get progressBadges() {
        const n = Math.max(0, Number(this.progressCount) || 0);
        return Array.from({ length: n }, (_, i) => ({
            key: `progress-${i}`,
            label: this.progressLabel || 'In Progress',
        }));
    }

    get resolvedCtaLabel() {
        return this.ctaLabel || CTA_LABELS[this._state] || CTA_LABELS.default;
    }

    /** Root class — encodes state on the host so ancestor rules can
     *  target it and devtools shows the state at a glance. */
    get rootClass() {
        return `sfg-fscard sfg-fscard_${this._state}`;
    }

    /** CTA button class — solid blue for in-progress ("Keep Going"),
     *  outline for default / view-only ("View All Features"). */
    get ctaClass() {
        return this.isInProgress
            ? 'sfg-fscard__cta sfg-fscard__cta_brand'
            : 'sfg-fscard__cta sfg-fscard__cta_neutral';
    }

    handleCta(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('cta', {
                detail: {
                    setId: this.setId,
                    state: this._state,
                    title: this.title,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
