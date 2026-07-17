import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go Initial Setup "Option" atom — one of several
 * alternative setup paths a user can take from an Initial Setup page
 * (SFGo Component Library node 18103-25707, Lightning theme).
 *
 * Structural anatomy (top → bottom):
 *   • Title row  — 20px/28px title; lock icon appears inline for
 *                  the "upsell" state.
 *   • Description — 13px/18px body copy.
 *   • Bottom-aligned action row — one CTA whose label + style is
 *                  entirely a function of `state`:
 *
 *     state         label        style
 *     ────────────  ───────────  ──────────────────────────────────
 *     default       Set Up       Neutral (white bg, grey border, blue text)
 *     complete      Manage       Brand (blue bg, white text)
 *     upsell        Learn More   Neutral (like default, but paired with lock)
 *     unavailable   Set Up       Disabled (white bg, light border, grey text)
 *
 * The four states let the parent express whether the option is
 * ready to configure (default), already configured (complete),
 * gated by a paywall (upsell), or blocked by an external
 * prerequisite (unavailable), without the option itself needing to
 * know anything about the domain.
 *
 * @api id           : stable identifier — surfaced back in event
 *                     detail so the parent can route on the click.
 * @api state        : 'default' | 'upsell' | 'complete' | 'unavailable'
 * @api title        : bold title (20px).
 * @api description  : body copy under the title — the leading
 *                     paragraph. Options that need richer content
 *                     supplement this with `bulletsLabel` + `bullets`
 *                     rather than embedding HTML, so the atom stays
 *                     safe against injection.
 * @api bulletsLabel : optional label rendered above the bullet list
 *                     (e.g. "Included capabilities:"). Only surfaces
 *                     when `bullets` is non-empty.
 * @api bullets      : optional array of strings — each becomes a
 *                     bullet in a small list under the description.
 *                     Matches the Figma pattern of a lead-paragraph +
 *                     "Included capabilities:" bullet list.
 * @api actionLabel  : optional override for the CTA label. When
 *                     omitted, the default per-state label above is
 *                     used. Useful when a product wants to say
 *                     "Configure" instead of "Set Up".
 * @api actionHref   : optional URL. When set, we still fire the
 *                     `optionaction` event and let the parent choose
 *                     whether to preventDefault + navigate itself
 *                     (mirrors sfg-page-header's CTA contract).
 *
 * Events:
 *   optionaction — bubbles + composed; fires on CTA click for every
 *                  non-unavailable state. detail = { id, state, title }.
 */

const CTA_LABELS = {
    default: 'Set Up',
    complete: 'Manage',
    upsell: 'Learn More',
    unavailable: 'Set Up',
};

const KNOWN_STATES = new Set(Object.keys(CTA_LABELS));

export default class Option extends LightningElement {
    @api id = '';
    @api title = '';
    @api description = '';
    @api bulletsLabel = '';
    @api bullets;
    @api actionLabel = '';
    @api actionHref = '';

    _state = 'default';

    @api
    get state() {
        return this._state;
    }
    set state(value) {
        this._state = KNOWN_STATES.has(value) ? value : 'default';
    }

    get isUpsell() {
        return this._state === 'upsell';
    }

    get isUnavailable() {
        return this._state === 'unavailable';
    }

    /** Bullets prepared for the template — filters out non-strings /
     *  empty items and pairs each with a stable key derived from its
     *  content so an iteration order change re-uses DOM. */
    get preparedBullets() {
        if (!Array.isArray(this.bullets)) return [];
        return this.bullets
            .filter((b) => typeof b === 'string' && b.length > 0)
            .map((label, index) => ({ label, key: `${index}-${label}` }));
    }

    get hasBullets() {
        return this.preparedBullets.length > 0;
    }

    get hasBulletsLabel() {
        return !!(this.bulletsLabel && this.bulletsLabel.length);
    }

    /** Resolved CTA label — parent override wins, then falls back to
     *  the per-state default so a bare `<sfg-option state="complete">`
     *  correctly labels its button "Manage". */
    get resolvedActionLabel() {
        return this.actionLabel || CTA_LABELS[this._state] || CTA_LABELS.default;
    }

    /** Root class — encodes the state on the host so it's easy to
     *  target in an ancestor (e.g. section-level highlight rules) or
     *  in devtools. */
    get rootClass() {
        return `sfg-option sfg-option_${this._state}`;
    }

    /** Action-button class — one style per state. Keeps the CTA
     *  visually distinct without any parent needing to override
     *  anything. */
    get actionClass() {
        const map = {
            default: 'sfg-option__action sfg-option__action_neutral',
            complete: 'sfg-option__action sfg-option__action_brand',
            upsell: 'sfg-option__action sfg-option__action_neutral',
            unavailable: 'sfg-option__action sfg-option__action_disabled',
        };
        return map[this._state] || map.default;
    }

    handleAction(event) {
        if (this.isUnavailable) {
            // Unavailable options are visually a button but semantically
            // inert — swallow the click so listeners upstream don't fire.
            event.preventDefault();
            return;
        }
        this.dispatchEvent(
            new CustomEvent('optionaction', {
                detail: {
                    id: this.id,
                    state: this._state,
                    title: this.title,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
