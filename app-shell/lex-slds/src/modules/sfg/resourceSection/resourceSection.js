import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go feature-page Resources container (Figma node
 * 7293-12741, "Resources Section").
 *
 * A full-width bordered card that hosts a wrapping grid of
 * sfg-link-section instances. Sits on the feature page below the
 * main body content. Each link-section carries its own bold title
 * ("Explore Salesforce Help", "See the Latest Updates", …); the
 * outer container has no visible heading by default — that's
 * intentional per Figma. Pages that want a heading (e.g. an h2
 * label above the card) can pass `heading` explicitly.
 *
 * @api heading  : Optional section heading. Empty by default; when
 *                 provided, renders as a Section Title / Bold h2
 *                 above the card.
 * @api sections : [{ title, type, links?, badges?, description?,
 *                    media? }]  where `type` is one of the five
 *                    sfg-link-section variants (links, badges,
 *                    salesblazer, media, placeholder). Same shape
 *                    the child expects; forwarded 1:1.
 *
 * The component renders nothing when `sections` is empty, so pages
 * can bind it unconditionally without an lwc:if wrapper.
 */
export default class ResourceSection extends LightningElement {
    @api heading = '';
    @api sections;

    get computedSections() {
        if (!Array.isArray(this.sections)) return [];
        return this.sections.map((section, idx) => ({
            key: `${section.title || 'section'}-${idx}`,
            title: section.title || '',
            type: section.type || 'links',
            links: section.links,
            badges: section.badges,
            description: section.description || '',
            media: section.media,
        }));
    }

    get hasSections() {
        return this.computedSections.length > 0;
    }

    get hasHeading() {
        return Boolean(this.heading);
    }
}
