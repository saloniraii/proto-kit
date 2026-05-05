import { LightningElement } from 'lwc';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition } from 'data/spotlightRecipes';
import { navigate } from '../../../router';
import UpgradeModal from 'ui/upgradeModal';
import UnlockModal from 'ui/unlockModal';

/**
 * Getting Started page — numbered guidance-set flow, shared across all
 * editions but content-driven by data/spotlightRecipes. Each step maps to
 * a spotlight recipe; completion persists in localStorage keyed by
 * edition + recipeId so the progress sticks across sessions.
 *
 * Mirrors the production runtime_sales_easy/gettingStartedPage shell with
 * prototype-level scope (no flexipage slots — content is composed here).
 */
const LS_PREFIX = 'proto-kit:gettingStarted:';

export default class GettingStarted extends LightningElement {
    _edition = getCurrentEdition();
    _unsub;
    _doneIds = new Set();

    connectedCallback() {
        this._loadDone();
        this._unsub = subscribe((edition) => {
            this._edition = edition;
            this._loadDone();
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    _loadDone() {
        const next = new Set();
        try {
            for (const r of getRecipesForEdition(this._edition)) {
                if (localStorage.getItem(LS_PREFIX + this._edition + ':' + r.recipeId)) {
                    next.add(r.recipeId);
                }
            }
        } catch { /* ignore */ }
        this._doneIds = next;
    }

    get recipes() {
        return getRecipesForEdition(this._edition).map((r, i) => ({
            ...r,
            key: r.recipeId,
            stepNumber: i + 1,
            isDone: this._doneIds.has(r.recipeId),
            actionLabel: actionLabelFor(r),
            itemClass: this._doneIds.has(r.recipeId)
                ? 'steps__item steps__item_done'
                : 'steps__item',
        }));
    }

    get completedCount() { return this._doneIds.size; }
    get totalCount() { return getRecipesForEdition(this._edition).length; }
    get progressLabel() {
        return `${this.completedCount} of ${this.totalCount} steps complete`;
    }
    get progressPercent() {
        if (!this.totalCount) return 0;
        return Math.round((this.completedCount / this.totalCount) * 100);
    }
    get progressStyle() {
        return `--progress: ${this.progressPercent}%`;
    }

    async handleActionClick(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        const recipe = getRecipesForEdition(this._edition).find((r) => r.recipeId === id);
        if (!recipe) return;
        const action = recipe.action;
        switch (action?.type) {
            case 'navigation':
                if (action.path) navigate(action.path);
                break;
            case 'walkthrough':
                await UnlockModal.open({
                    featureName: recipe.title,
                    title: recipe.title,
                    description: recipe.description,
                    currentEdition: this._edition,
                    size: 'small',
                    label: recipe.title,
                });
                break;
            case 'upgrade':
                await UpgradeModal.open({
                    currentEdition: this._edition,
                    featureName: recipe.title,
                    size: 'medium',
                    label: recipe.title || 'Upgrade',
                });
                break;
            default:
                break;
        }
    }

    handleToggleDone(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        const key = LS_PREFIX + this._edition + ':' + id;
        const next = new Set(this._doneIds);
        if (next.has(id)) {
            next.delete(id);
            try { localStorage.removeItem(key); } catch { /* ignore */ }
        } else {
            next.add(id);
            try { localStorage.setItem(key, '1'); } catch { /* ignore */ }
        }
        this._doneIds = next;
    }
}

function actionLabelFor(recipe) {
    switch (recipe?.action?.type) {
        case 'navigation': return 'Go there';
        case 'walkthrough': return 'Start walkthrough';
        case 'upgrade': return 'Explore upgrades';
        case 'url': return 'Open';
        default: return 'Open';
    }
}
