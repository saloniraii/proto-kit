import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go "Background Section" — Lightning theme variant
 * (SFGo Component Library node 21081-45247 → variant 7852-16204).
 *
 * A plain grouping container used inside the Agentforce feature
 * page to bundle related content behind a single title + description
 * pair with a top and bottom hairline. First use site is the
 * "Start with an Agent Template" group, which will eventually hold
 * multiple per-template setup subsections (Figma calls them
 * "Turn On sections for Templates").
 *
 * Deliberately minimal — no chevron, no collapse toggle, no header
 * actions. The section is always "open"; it is just a labelled
 * container. All body content flows through the default slot so
 * consumers can drop in whatever they need (template cards, a stack
 * of nested Turn On sections, a placeholder, etc.).
 *
 * Layout (from Figma):
 *   • 24px vertical padding, no horizontal padding on the outer
 *     container so the hairlines and the body slot both span the
 *     full width the section is given.
 *   • Title row has 32px horizontal padding by default (Figma has
 *     the title text inset from the section edges while the body
 *     slot sits flush). When `flush` is set the title padding
 *     collapses to zero, useful when the section is already
 *     living inside a padded column and we want the header to
 *     align with the body slot instead of double-indenting.
 *   • 4px gap between title and description; 24px gap between
 *     the header block and the body slot.
 *
 * @api sectionTitle    : heading text (18px semibold, #181818)
 * @api description     : body copy under the title (14px reg, #444)
 * @api hideDescription : hide the description row entirely so the
 *                        header collapses to just the title. Named
 *                        opt-in (default false) per LWC @api
 *                        boolean convention.
 * @api flush           : when true, drop the title row's 32px
 *                        horizontal padding so the title aligns
 *                        with the body slot. Used when the section
 *                        is nested in a container that is already
 *                        supplying its own horizontal padding.
 */
export default class BackgroundSection extends LightningElement {
    @api sectionTitle = '';
    @api description = '';
    @api hideDescription = false;
    @api flush = false;

    /** Convenience for the template: only show the description row
     *  when we actually have text to show AND the consumer hasn't
     *  opted out via `hide-description`. */
    get showDescription() {
        const hidden = this.hideDescription !== false && this.hideDescription != null;
        return !hidden && !!this.description;
    }

    /** Header class list — appends `_flush` when the consumer wants
     *  the header to align with the body slot rather than inset by
     *  the Figma-spec'd 32px. */
    get headerClass() {
        const isFlush = this.flush !== false && this.flush != null;
        return isFlush
            ? 'sfg-bgsec__header sfg-bgsec__header_flush'
            : 'sfg-bgsec__header';
    }
}
