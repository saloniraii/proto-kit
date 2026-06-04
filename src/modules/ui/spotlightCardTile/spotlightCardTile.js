import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';
import UpgradeModal from 'ui/upgradeModal';
import UnlockModal from 'ui/unlockModal';
import { getCurrentEdition } from '../../../build/editionContext';

/**
 * Spotlight Card Tile — small inline suggestion tile that appears INSIDE
 * the wide spotlight card banner on the Home page. Mirrors production's
 * runtime_sales_easy/spotlightTile (colored circular icon background,
 * bold blue title, short description, dismiss ×).
 *
 * @api recipe       : { recipeId, iconstyle, icon, title, description, action }
 *                      iconstyle maps to a CSS class for the colored icon bg
 *                      (educationIcon / settingsIcon / agentforceIcon / ...)
 *
 * Events:
 *   dismiss { recipeId } — bubbles + composed, after localStorage persist
 */
const LS_PREFIX = 'proto-kit:spotlightCardTile:dismissed:';

export default class SpotlightCardTile extends LightningElement {
    @api recipe;

    _dismissed = false;

    connectedCallback() {
        try {
            this._dismissed = !!localStorage.getItem(LS_PREFIX + (this.recipe?.recipeId ?? ''));
        } catch { /* ignore */ }
    }

    get isVisible() {
        return !this._dismissed && !!this.recipe;
    }

    /**
     * Production runtime_sales_easy/spotlightTile applies the iconstyle class
     * (e.g. "educationIcon") directly to <lightning-icon>. The class sets
     * --slds-c-icon-color-background + --slds-c-icon-radius-border: 50%, and
     * lightning-icon's shadow [part="boundary"] renders the colored circle
     * natively. White SVG fill comes from --slds-c-icon-color-foreground's
     * default — no variant="inverse" needed.
     */
    get iconClass() {
        return this.recipe?.iconstyle || 'educationIcon';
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
                bubbles: true, composed: true,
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
