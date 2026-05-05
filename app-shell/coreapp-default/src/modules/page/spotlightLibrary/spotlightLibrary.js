import { LightningElement } from 'lwc';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition, TAG } from 'data/spotlightRecipes';

/**
 * Spotlight Library — full-page recommendations index. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/spotlightLibrary/ for
 * the prototype: search at the top, cloud/category filter tabs, grid of
 * ui-spotlight-library-card.
 *
 * Pulls recipes via data/spotlightRecipes.getRecipesForEdition() so content
 * changes per edition automatically.
 */

const CATEGORIES = [
    { key: 'all', label: 'All' },
    { key: TAG.SALES, label: 'Sales' },
    { key: TAG.SERVICE, label: 'Service' },
    { key: TAG.MARKETING, label: 'Marketing' },
    { key: TAG.COMMERCE, label: 'Commerce' },
    { key: TAG.GENERAL, label: 'General' },
];

export default class SpotlightLibrary extends LightningElement {
    _edition = getCurrentEdition();
    _unsub;
    _category = 'all';
    _searchTerm = '';

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get categories() {
        return CATEGORIES.map((c) => ({
            ...c,
            active: c.key === this._category,
            cssClass: c.key === this._category ? 'filter filter_active' : 'filter',
            ariaSelected: c.key === this._category ? 'true' : 'false',
        }));
    }

    get recipes() {
        const all = getRecipesForEdition(this._edition);
        const term = this._searchTerm.trim().toLowerCase();
        return all
            .filter((r) => {
                if (this._category !== 'all' && !(r.tags || []).includes(this._category)) return false;
                if (!term) return true;
                return (
                    r.title.toLowerCase().includes(term) ||
                    r.description.toLowerCase().includes(term)
                );
            })
            .map((r) => ({ ...r, key: r.recipeId }));
    }

    get resultCount() {
        const c = this.recipes.length;
        return `${c} ${c === 1 ? 'recipe' : 'recipes'}`;
    }

    handleCategoryClick(event) {
        this._category = event.currentTarget.dataset.key;
    }

    handleSearch(event) {
        this._searchTerm = event.target.value || '';
    }
}
