import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go feature-page "Benefits" section. Figma: SFGo —
 * Component Library, node 7107-4327. A bordered white card that
 * groups multiple sfg-benefit atoms (or a cloud + lists grid) and
 * hosts an optional section title.
 *
 * Seven variants (type × layout) mirroring Figma:
 *
 *   type='text-only'   × layout='4up-4col' | '3up-3col' | '2up-3col'
 *   type='text-image'  × layout='4up-4col' | '3up-3col' | '2up-3col'
 *   type='cloud-lists' × layout='8up-4col'
 *
 * Layout naming = "{items per row}up-{column count}col". CSS grid
 * columns are driven by column count, so a 2-up-3-col layout puts
 * two benefits into a 3-column grid and leaves the third cell
 * empty — matching Figma's invisible-placeholder behaviour without
 * needing explicit spacer nodes.
 *
 * @api type            'text-only' | 'text-image' | 'cloud-lists'
 *                      (default 'text-image')
 * @api layout          '4up-4col' | '3up-3col' | '2up-3col' |
 *                      '8up-4col' (default '3up-3col')
 * @api heading         Optional section title (SF Pro Display
 *                      Semibold 18/32 #181818). Interpolated
 *                      naturally — pass the fully-resolved string.
 *                      Called `heading` rather than `title` because
 *                      `title` is a reserved DOM attribute on the
 *                      host (browser tooltip) and LWC can't cleanly
 *                      bind to it via template — matches
 *                      sfg-resource-section for consistency.
 * @api hideHeading     If true, section renders without the title
 *                      row even when `heading` is set. Defaults
 *                      false.
 * @api theme           Passed through to child sfg-benefit atoms.
 *                      'lightning' (default) | 'cosmos'.
 * @api benefits        For text-only / text-image types:
 *                      [{ title, description, imageUrl?,
 *                         imageAlt?, optionalLinkLabel?,
 *                         optionalLinkHref? }]
 * @api clouds          For cloud-lists type:
 *                      [{ id, name, items: [string] }]
 *                      `id` maps to the sfg-cloud-icon `name`
 *                      lookup (e.g. 'sales', 'marketing'). Rows
 *                      without a matching icon simply render the
 *                      label without an icon.
 */

const KNOWN_TYPES = new Set(['text-only', 'text-image', 'cloud-lists']);
const KNOWN_LAYOUTS = new Set([
    '4up-4col',
    '3up-3col',
    '2up-3col',
    '8up-4col',
]);

const COLUMNS_BY_LAYOUT = {
    '4up-4col': 4,
    '3up-3col': 3,
    '2up-3col': 3,
    '8up-4col': 4,
};

export default class BenefitSection extends LightningElement {
    @api type = 'text-image';
    @api layout = '3up-3col';
    @api heading = '';
    @api hideHeading = false;
    @api theme = 'lightning';
    @api benefits;
    @api clouds;

    get resolvedType() {
        return KNOWN_TYPES.has(this.type) ? this.type : 'text-image';
    }

    get resolvedLayout() {
        return KNOWN_LAYOUTS.has(this.layout) ? this.layout : '3up-3col';
    }

    get columns() {
        return COLUMNS_BY_LAYOUT[this.resolvedLayout] || 3;
    }

    get isTextOnly() {
        return this.resolvedType === 'text-only';
    }
    get isTextImage() {
        return this.resolvedType === 'text-image';
    }
    get isCloudLists() {
        return this.resolvedType === 'cloud-lists';
    }

    /** Passed to <sfg-benefit type="…"> so a single 'text-image'
     *  section renders image atoms and a 'text-only' section
     *  renders text atoms. */
    get benefitType() {
        return this.isTextOnly ? 'text' : 'image';
    }

    get computedBenefits() {
        if (!Array.isArray(this.benefits)) return [];
        return this.benefits.map((b, idx) => ({
            key: `benefit-${idx}`,
            title: b.title || '',
            description: b.description || '',
            imageUrl: b.imageUrl || '',
            imageAlt: b.imageAlt || '',
            optionalLinkLabel: b.optionalLinkLabel || '',
            optionalLinkHref: b.optionalLinkHref || '#',
        }));
    }

    get hasBenefits() {
        return this.computedBenefits.length > 0;
    }

    get computedClouds() {
        if (!Array.isArray(this.clouds)) return [];
        return this.clouds.map((c, idx) => ({
            key: `cloud-${idx}`,
            id: c.id || '',
            name: c.name || '',
            hasIcon: Boolean(c.id),
            items: (c.items || []).map((label, i) => ({
                key: `${c.id || 'cloud'}-${idx}-item-${i}`,
                label,
            })),
        }));
    }

    get hasClouds() {
        return this.computedClouds.length > 0;
    }

    get showHeading() {
        return !this.hideHeading && Boolean(this.heading);
    }

    /** Composed root class — carries type + layout so per-variant
     *  CSS hooks can target either dimension independently. */
    get sectionClass() {
        return `sfg-bsec sfg-bsec_${this.resolvedType} sfg-bsec_${this.resolvedLayout}`;
    }

    /** Grid row class — carries the column count for the CSS
     *  variable used in grid-template-columns. */
    get rowClass() {
        return `sfg-bsec__row sfg-bsec__row_cols-${this.columns}`;
    }
}
