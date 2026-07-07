import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go resource link — one row of the bulleted list that
 * appears inside sfg-link-section (Figma node 18836-266235).
 *
 * The atom is intentionally tiny: a filled 4px dot, a 13px text link
 * in Text/Link blue, and a 12px new-window icon. Bullet is on by
 * default because that's how the atom appears in every Figma variant
 * (Links, Salesblazer, Placeholder link-section body types); pass
 * `hide-bullet` when the link is used standalone (e.g. inside prose).
 *
 * @api label      : link text
 * @api href       : URL — defaults to '#' so a missing href doesn't
 *                   accidentally reload the page
 * @api target     : anchor target — defaults to '_blank' since these
 *                   resources are typically off-site help/docs
 * @api hideBullet : when true, the leading bullet is hidden. Named
 *                   opt-in (rather than showBullet default true)
 *                   because LWC requires boolean @api props to
 *                   default to false.
 *
 * Events:
 *   linkclick — bubbles + composed; detail = { label, href }.
 *               Fired on click BEFORE the browser follows the href, so
 *               consumers can log or intercept navigation without
 *               having to catch a plain anchor click.
 */
export default class Link extends LightningElement {
    @api label = '';
    @api href = '#';
    @api target = '_blank';
    @api hideBullet = false;

    get showBullet() {
        return this.hideBullet === false || this.hideBullet == null;
    }

    /**
     * External links open in a new tab; keep the standard
     * `noopener noreferrer` pair to prevent tabnabbing and referer
     * leakage. Only apply when target is _blank.
     */
    get rel() {
        return this.target === '_blank' ? 'noopener noreferrer' : null;
    }

    handleClick(event) {
        this.dispatchEvent(
            new CustomEvent('linkclick', {
                detail: { label: this.label, href: this.href },
                bubbles: true,
                composed: true,
            }),
        );
        // Note: don't preventDefault — the anchor should still navigate.
        // Consumers who want to intercept can call event.preventDefault()
        // on the linkclick event listener side.
        return event;
    }
}
