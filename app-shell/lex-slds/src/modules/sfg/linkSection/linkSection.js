import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go resource link-section (Figma node 7112-3305).
 *
 * A titled block that appears inside sfg-resource-section on the
 * feature page. The body has five variants driven by `type`:
 *
 *   links       — bulleted list of sfg-link items
 *   badges      — wrapping row of blue "Vibrant/90" pill badges
 *   salesblazer — one link followed by a description paragraph
 *   media       — 200×120 rounded video thumbnail with play glyph
 *   placeholder — one link + description; visually identical to the
 *                 salesblazer body but semantically a "coming soon"
 *                 placeholder, and can be dimmed by consumers via
 *                 the exposed `sfg-link-section_placeholder` class.
 *
 * @api title       : section heading (16px Segoe UI Bold #181818)
 * @api type        : body variant, one of the five ids above.
 *                    Defaults to 'links' since that's the most
 *                    common case in the resource section.
 * @api links       : [{ label, href, target? }] for the 'links',
 *                    'salesblazer', 'placeholder' variants. The
 *                    salesblazer/placeholder variants use only the
 *                    first entry.
 * @api badges      : [string] or [{ label, tone? }] for the 'badges'
 *                    variant. Tone defaults to 'blue' (Vibrant/90);
 *                    'grey' switches to the Foundation/Gray/80 chip
 *                    per Figma "Badge 04/05" muted state.
 * @api description : body text for salesblazer/placeholder variants
 *                    (13/20 Segoe UI Regular #181818)
 * @api media       : { src, alt, href? } for the 'media' variant
 */

const KNOWN_TYPES = new Set([
    'links',
    'badges',
    'salesblazer',
    'media',
    'placeholder',
]);

export default class LinkSection extends LightningElement {
    @api title = '';
    @api type = 'links';
    @api links;
    @api badges;
    @api description = '';
    @api media;

    /** Guard against typo'd `type` values — fall back to 'links'. */
    get resolvedType() {
        return KNOWN_TYPES.has(this.type) ? this.type : 'links';
    }

    get isLinks() {
        return this.resolvedType === 'links';
    }
    get isBadges() {
        return this.resolvedType === 'badges';
    }
    get isSalesblazer() {
        return this.resolvedType === 'salesblazer';
    }
    get isMedia() {
        return this.resolvedType === 'media';
    }
    get isPlaceholder() {
        return this.resolvedType === 'placeholder';
    }

    /** Section shell class — adds a modifier for `placeholder` so
     *  consumers can dim/scaffold the block without patching this
     *  component (matches Figma's `opacity-0` placeholder pattern). */
    get sectionClass() {
        return this.isPlaceholder
            ? 'sfg-lsec sfg-lsec_placeholder'
            : 'sfg-lsec';
    }

    /**
     * Normalized link list for the `links`, `salesblazer`, and
     * `placeholder` variants. Salesblazer + placeholder use only the
     * first entry (per Figma); links uses all of them.
     */
    get computedLinks() {
        if (!Array.isArray(this.links)) return [];
        const list = this.links.map((link, idx) => ({
            key: `${link.label || 'link'}-${idx}`,
            label: link.label || '',
            href: link.href || '#',
            target: link.target || '_blank',
        }));
        if (this.isSalesblazer || this.isPlaceholder) {
            return list.slice(0, 1);
        }
        return list;
    }

    /**
     * Normalized badge list. Accepts either strings ("Sales Agents")
     * or objects ({ label, tone }). Tone maps to a modifier class:
     * 'blue' → default Vibrant/Blue/90 chip, 'grey' → Foundation
     * Gray/80 muted chip.
     */
    get computedBadges() {
        if (!Array.isArray(this.badges)) return [];
        return this.badges.map((entry, idx) => {
            const isObject =
                entry && typeof entry === 'object' && !Array.isArray(entry);
            const label = isObject ? entry.label : String(entry);
            const tone = isObject && entry.tone ? entry.tone : 'blue';
            return {
                key: `${label}-${idx}`,
                label,
                badgeClass:
                    tone === 'grey'
                        ? 'sfg-lsec__badge sfg-lsec__badge_grey'
                        : 'sfg-lsec__badge',
            };
        });
    }

    /** Resolved media object with safe defaults. */
    get computedMedia() {
        if (!this.media || typeof this.media !== 'object') return null;
        return {
            src: this.media.src || '',
            alt: this.media.alt || '',
            href: this.media.href || null,
        };
    }

    get hasMediaHref() {
        return Boolean(this.computedMedia && this.computedMedia.href);
    }
}
