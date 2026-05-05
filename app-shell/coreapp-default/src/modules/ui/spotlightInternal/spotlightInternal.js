import { LightningElement, api } from 'lwc';
import { linkHref, navigate } from '../../../router';

/**
 * Spotlight Internal — collapsible wrapper that appears on the Suite home
 * page. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/spotlightInternal/ for
 * the prototype: a heading row with chevron toggle + an auto-fill grid of
 * spotlight tiles beneath.
 *
 * @api title        : heading text (e.g. "Welcome, Admin")
 * @api subtitle     : sub-heading text
 * @api tiles        : array of recipe objects (see data/spotlightRecipes)
 * @api viewAllPath  : optional path for a "View all" link at the bottom
 */
export default class SpotlightInternal extends LightningElement {
    @api title;
    @api subtitle;
    @api tiles = [];
    @api viewAllPath;

    isOpen = true;

    get toggleIcon() {
        return this.isOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get tilesWithKey() {
        return (this.tiles || []).map((t) => ({ ...t, key: t.recipeId }));
    }

    get hasViewAll() {
        return !!this.viewAllPath;
    }

    get viewAllHref() {
        return this.viewAllPath ? linkHref(this.viewAllPath) : '#';
    }

    handleToggle() {
        this.isOpen = !this.isOpen;
    }

    handleViewAll(event) {
        event.preventDefault();
        if (this.viewAllPath) navigate(this.viewAllPath);
    }
}
