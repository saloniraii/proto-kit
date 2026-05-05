import { LightningElement, api } from 'lwc';
import { navigate, linkHref } from '../../../router';
import UpgradeModal from 'ui/upgradeModal';
import UnlockModal from 'ui/unlockModal';
import { getCurrentEdition } from '../../../build/editionContext';

/**
 * Spotlight Tile — compact home-page recommendation tile. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/spotlightTile/ for the
 * prototype: icon + title + description + click action. Dismissible; the
 * dismiss state is persisted in localStorage so demos don't feel like
 * pressing it never mattered.
 *
 * @api recipe : { recipeId, icon, title, description, tags, action }
 *
 * Events:
 *   dismiss { recipeId } — bubbles + composed, emitted after local persist.
 */
const LS_PREFIX = 'proto-kit:spotlightTile:dismissed:';

export default class SpotlightTile extends LightningElement {
    @api recipe;

    _dismissed = false;

    connectedCallback() {
        try {
            this._dismissed = !!localStorage.getItem(LS_PREFIX + (this.recipe?.recipeId ?? ''));
        } catch {
            /* storage unavailable, non-fatal */
        }
    }

    get isDismissed() {
        return this._dismissed;
    }

    get isVisible() {
        return !this._dismissed && !!this.recipe;
    }

    get tagChip() {
        return (this.recipe?.tags && this.recipe.tags[0]) || null;
    }

    get tileHref() {
        const action = this.recipe?.action;
        if (action?.type === 'navigation' && action.path) {
            return linkHref(action.path);
        }
        return '#';
    }

    handleDismiss(event) {
        event?.stopPropagation?.();
        event?.preventDefault?.();
        const id = this.recipe?.recipeId;
        if (!id) return;
        try { localStorage.setItem(LS_PREFIX + id, '1'); } catch { /* ignore */ }
        this._dismissed = true;
        this.dispatchEvent(
            new CustomEvent('dismiss', {
                detail: { recipeId: id },
                bubbles: true,
                composed: true,
            }),
        );
    }

    async handleClick(event) {
        event.preventDefault();
        const action = this.recipe?.action;
        if (!action) return;
        switch (action.type) {
            case 'navigation':
                if (action.path) navigate(action.path);
                break;
            case 'url':
                if (action.url) window.location.assign(action.url);
                break;
            case 'walkthrough':
                // Prototype — open unlock-style informational modal as placeholder.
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
                // eslint-disable-next-line no-console
                console.warn('[spotlightTile] unknown action type', action.type);
        }
    }
}
