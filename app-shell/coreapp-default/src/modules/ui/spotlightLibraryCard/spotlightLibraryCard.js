import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';
import UpgradeModal from 'ui/upgradeModal';
import UnlockModal from 'ui/unlockModal';
import { getCurrentEdition } from '../../../build/editionContext';

/**
 * Spotlight Library Card — richer card used on the full-page spotlight
 * library. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/spotlightLibraryCard/
 * for the prototype: bookmark-toggle + mark-done-toggle + tag chips + icon.
 *
 * @api recipe          : recipe object (see data/spotlightRecipes)
 * @api isBookmarked    : initial bookmarked state (default false)
 * @api isDone          : initial mark-done state (default false)
 *
 * Events:
 *   bookmark { recipeId, isBookmarked } — toggle
 *   markdone { recipeId, isDone }       — toggle
 */
const LS_BOOKMARK = 'proto-kit:spotlight:bookmark:';
const LS_DONE = 'proto-kit:spotlight:done:';

export default class SpotlightLibraryCard extends LightningElement {
    @api recipe;
    @api isBookmarked = false;
    @api isDone = false;

    connectedCallback() {
        const id = this.recipe?.recipeId;
        if (!id) return;
        try {
            if (localStorage.getItem(LS_BOOKMARK + id)) this.isBookmarked = true;
            if (localStorage.getItem(LS_DONE + id)) this.isDone = true;
        } catch { /* ignore */ }
    }

    get bookmarkIcon() {
        return this.isBookmarked ? 'utility:pinned' : 'utility:pin';
    }

    get bookmarkVariant() {
        return this.isBookmarked ? 'brand' : 'border-filled';
    }

    get bookmarkAlt() {
        return this.isBookmarked ? 'Remove bookmark' : 'Bookmark this recipe';
    }

    get doneIcon() {
        return this.isDone ? 'utility:check' : 'utility:task';
    }

    get doneVariant() {
        return this.isDone ? 'success' : 'border-filled';
    }

    get doneAlt() {
        return this.isDone ? 'Marked done' : 'Mark as done';
    }

    get tagChipsWithKey() {
        return (this.recipe?.tags || []).map((t, i) => ({ label: t, key: `tag-${i}` }));
    }

    get containerClass() {
        return this.isDone ? 'library-card library-card_done' : 'library-card';
    }

    handleBookmark(event) {
        event.stopPropagation();
        const id = this.recipe?.recipeId;
        if (!id) return;
        this.isBookmarked = !this.isBookmarked;
        try {
            if (this.isBookmarked) localStorage.setItem(LS_BOOKMARK + id, '1');
            else localStorage.removeItem(LS_BOOKMARK + id);
        } catch { /* ignore */ }
        this.dispatchEvent(
            new CustomEvent('bookmark', {
                detail: { recipeId: id, isBookmarked: this.isBookmarked },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleMarkDone(event) {
        event.stopPropagation();
        const id = this.recipe?.recipeId;
        if (!id) return;
        this.isDone = !this.isDone;
        try {
            if (this.isDone) localStorage.setItem(LS_DONE + id, '1');
            else localStorage.removeItem(LS_DONE + id);
        } catch { /* ignore */ }
        this.dispatchEvent(
            new CustomEvent('markdone', {
                detail: { recipeId: id, isDone: this.isDone },
                bubbles: true,
                composed: true,
            }),
        );
    }

    async handleActivate(event) {
        event.preventDefault();
        const action = this.recipe?.action;
        if (!action) return;
        switch (action.type) {
            case 'navigation':
                if (action.path) navigate(action.path);
                break;
            case 'walkthrough':
                await UnlockModal.open({
                    featureName: this.recipe.title,
                    title: this.recipe.title,
                    description: this.recipe.description,
                    currentEdition: getCurrentEdition(),
                    size: 'small',
                    label: this.recipe.title,
                });
                break;
            case 'upgrade':
                await UpgradeModal.open({
                    currentEdition: getCurrentEdition(),
                    featureName: this.recipe.title,
                    size: 'medium',
                    label: this.recipe.title || 'Upgrade',
                });
                break;
            default:
                break;
        }
    }
}
