import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go Initial Setup "Option Section" — a container that
 * presents a short set of alternative setup paths, one per
 * `<sfg-option>` atom, laid out in an even 2-column or 3-column grid
 * (SFGo Component Library node 18111-11773, Lightning theme).
 *
 * Structural anatomy (top → bottom):
 *   • Title (18px/32px Semibold, black)
 *   • Description (14px/21px Regular, #444)
 *   • Options grid — evenly divided columns, 48px gutters.
 *
 * The grid width mode is decoupled from the number of options: parents
 * can pass `columns` explicitly (2 or 3) if they want to preserve
 * whitespace on the right when there are only 2 options in a 3-option
 * slot. Default is "auto" which packs however many options are passed
 * (up to 3 per row).
 *
 * @api title        : section headline. Default: "Choose How to Set Up".
 * @api description  : section subtitle. Default:
 *                     "Select one of the following options.".
 * @api options      : array of `{ id, title, description, state?,
 *                     actionLabel?, actionHref? }` — one per option.
 *                     `state` matches sfg-option's contract:
 *                     'default' | 'upsell' | 'complete' | 'unavailable'.
 * @api columns      : 'auto' | '2' | '3'. Default 'auto' — derives
 *                     from options.length (>=3 → 3, 2 → 2, 1 → 1).
 *
 * Events (bubbled through from sfg-option): `optionaction`.
 */

export default class OptionSection extends LightningElement {
    @api title = 'Choose How to Set Up';
    @api description = 'Select one of the following options.';
    @api options;
    @api columns = 'auto';

    get resolvedOptions() {
        return Array.isArray(this.options) ? this.options : [];
    }

    get hasOptions() {
        return this.resolvedOptions.length > 0;
    }

    /** Grid-class — picks a 1/2/3 column layout. 'auto' derives from
     *  the option count so a parent that just hands us options[] gets
     *  a sensible default without threading a `columns` prop. */
    get gridClass() {
        const count = this.resolvedOptions.length;
        let cols;
        if (this.columns === '3') cols = 3;
        else if (this.columns === '2') cols = 2;
        else if (this.columns === '1') cols = 1;
        else if (count >= 3) cols = 3;
        else if (count === 2) cols = 2;
        else cols = 1;
        return `sfg-osec__grid sfg-osec__grid_cols-${cols}`;
    }
}
