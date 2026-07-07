import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go "Benefit" atom. Figma: SFGo — Component Library,
 * node 7107-4549. A single benefit tile made up of an optional image
 * frame + a title + a description (+ optional link on the Lightning
 * theme). Multiple benefits will later be composed into a section
 * that lives on the feature page.
 *
 * Theme × Type matrix (six variants):
 *
 *   Cosmos × Image      — image on top; title SF Pro 20/28; desc
 *                         SF Pro 13/18; no optional link.
 *   Lightning × Image   — image on top; title Segoe UI Bold 16/24;
 *                         desc Segoe UI 13/20; optional link
 *                         electric-blue #066AFE.
 *   Placeholder × Image — grey image-placeholder box + Lightning
 *                         type; used as a visible spacer in a
 *                         benefits grid.
 *   Cosmos × Text       — no image; title + desc only, Cosmos type.
 *   Lightning × Text    — no image; title + desc + optional link,
 *                         Lightning type.
 *   Placeholder × Text  — opacity 0. An invisible spacer used to
 *                         keep a benefits grid aligned when a slot
 *                         has no content to show.
 *
 * @api theme            'cosmos' | 'lightning' | 'placeholder'
 *                       (default 'lightning' — matches the rest of
 *                       the feature-page family).
 * @api type             'image' | 'text' (default 'image').
 * @api title            Benefit title.
 * @api description      Benefit description body copy.
 * @api imageUrl         Optional image src. If omitted on an
 *                       image-type benefit, a grey placeholder box
 *                       is shown with the label "image" so authoring
 *                       and dev previews still read correctly.
 * @api imageAlt         Alt text for the image.
 * @api optionalLinkLabel  Optional CTA link label. Only rendered
 *                         when the theme is 'lightning'.
 * @api optionalLinkHref   Href for the optional link.
 */

const KNOWN_THEMES = new Set(['cosmos', 'lightning', 'placeholder']);
const KNOWN_TYPES = new Set(['image', 'text']);

export default class Benefit extends LightningElement {
    @api theme = 'lightning';
    @api type = 'image';
    @api title = '';
    @api description = '';
    @api imageUrl = '';
    @api imageAlt = '';
    @api optionalLinkLabel = '';
    @api optionalLinkHref = '#';

    get resolvedTheme() {
        return KNOWN_THEMES.has(this.theme) ? this.theme : 'lightning';
    }

    get resolvedType() {
        return KNOWN_TYPES.has(this.type) ? this.type : 'image';
    }

    get isImage() {
        return this.resolvedType === 'image';
    }

    get isText() {
        return this.resolvedType === 'text';
    }

    get isPlaceholder() {
        return this.resolvedTheme === 'placeholder';
    }

    get isCosmos() {
        return this.resolvedTheme === 'cosmos';
    }

    /** Show a real <img> only when we have a URL and the type asks
     *  for one. The 'placeholder' theme always uses the grey box
     *  regardless of imageUrl. */
    get hasImage() {
        return this.isImage && !this.isPlaceholder && Boolean(this.imageUrl);
    }

    /** Show the grey "image" placeholder box when the type is image
     *  but we don't (or can't) render a real one. */
    get isImagePlaceholder() {
        return this.isImage && !this.hasImage;
    }

    /** Optional link only exists in the Lightning theme. */
    get showOptionalLink() {
        return (
            this.resolvedTheme === 'lightning' && Boolean(this.optionalLinkLabel)
        );
    }

    /** Composed root class. `_hidden` opacity-collapses the
     *  Placeholder × Text variant into an invisible grid spacer
     *  (Figma symbol 7107:4575). */
    get benefitClass() {
        const parts = [
            'sfg-benefit',
            `sfg-benefit_${this.resolvedTheme}`,
            `sfg-benefit_${this.resolvedType}`,
        ];
        if (this.isPlaceholder && this.isText) {
            parts.push('sfg-benefit_hidden');
        }
        return parts.join(' ');
    }

    /** Text block adopts the theme's typographic scale + inset. */
    get textBlockClass() {
        return this.isCosmos
            ? 'sfg-benefit__text sfg-benefit__text_cosmos'
            : 'sfg-benefit__text sfg-benefit__text_lightning';
    }

    get titleClass() {
        return this.isCosmos
            ? 'sfg-benefit__title sfg-benefit__title_cosmos'
            : 'sfg-benefit__title sfg-benefit__title_lightning';
    }

    get descClass() {
        return this.isCosmos
            ? 'sfg-benefit__desc sfg-benefit__desc_cosmos'
            : 'sfg-benefit__desc sfg-benefit__desc_lightning';
    }
}
