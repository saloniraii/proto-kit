import { LightningElement, api } from 'lwc';

/**
 * Related List Card — card wrapping a related-list preview. Mirrors the
 * SLDS related-list-preview blueprint used on production record pages.
 *
 * @api title       : card heading (e.g. "Opportunities (3)")
 * @api iconName    : SLDS icon shown next to the title
 * @api items       : array of rows; each row is an object with { id, primary, secondary, tertiary?, href? }
 * @api showViewAll : boolean — render the "View all" footer link
 *
 * Events:
 *   itemclick { id } — bubbles + composed; fired on row click (prevents
 *     default anchor navigation so callers can route via the prototype router).
 *   viewall          — bubbles + composed; fired on the "View all" footer click.
 *   new              — bubbles + composed; fired on the "New" button click.
 */
export default class RelatedListCard extends LightningElement {
    @api title;
    @api iconName = 'standard:default';
    @api items = [];
    // Inverted boolean: "hide" rather than "show" so the default remains false (LWC1099).
    // Default UX is to render the View all footer; set hide-view-all to opt out.
    @api hideViewAll = false;
    @api showNewButton = false;
    @api emptyLabel = 'No records to display.';

    get showViewAll() {
        return !this.hideViewAll;
    }

    get itemsWithKeys() {
        return (this.items || []).map((item) => ({ ...item, key: item.id }));
    }

    get isEmpty() {
        return !this.items || this.items.length === 0;
    }

    handleItemClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(
            new CustomEvent('itemclick', {
                detail: { id },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleViewAll() {
        this.dispatchEvent(
            new CustomEvent('viewall', { bubbles: true, composed: true }),
        );
    }

    handleNew() {
        this.dispatchEvent(
            new CustomEvent('new', { bubbles: true, composed: true }),
        );
    }
}
