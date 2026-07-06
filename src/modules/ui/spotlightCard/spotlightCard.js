import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * Spotlight Card — the wide light-blue rounded banner that sits at the top
 * of the Home page. Mirrors production's runtime_sales_easy/spotlightInternal:
 * welcome title + subtitle + collapse chevron + View All Cards link, plus a
 * row of 3 inline ui-spotlight-card-tile children.
 *
 * @api userName    : string used in "Welcome, {userName}"
 * @api subtitle    : override subtitle (defaults to canonical copy)
 * @api tiles       : array of recipe objects (feeds the 3 inline tiles)
 * @api viewAllHref : optional href for the "View All Cards" link
 */
export default class SpotlightCard extends LightningElement {
    @api userName = 'Admin';
    @api subtitle;
    @api tiles = [];
    @api viewAllHref = '#';

    isExpanded = true;

    get welcomeTitle() {
        return `Welcome, ${this.userName}`;
    }

    get resolvedSubtitle() {
        return this.subtitle || 'Check out these suggestions to kick off your day.';
    }

    get chevronIcon() {
        return this.isExpanded ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get rootClass() {
        const base = 'spotlight';
        return this.isExpanded ? base : `${base} spotlight_collapsed`;
    }

    get tilesWithKey() {
        return (this.tiles || []).slice(0, 3).map((t) => ({ ...t, key: t.recipeId }));
    }

    get hasTiles() {
        return this.tilesWithKey.length > 0;
    }

    handleToggle() {
        this.isExpanded = !this.isExpanded;
    }

    handleViewAll(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('viewall', { bubbles: true, composed: true }),
        );
    }
}
