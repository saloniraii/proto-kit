import { LightningElement, api } from 'lwc';
import { getTeaserInfo } from '../../../build/editionGates';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import UnlockModal from 'ui/unlockModal';
import UpgradeModal from 'ui/upgradeModal';

/**
 * Unlock Experience Button Teaser — a single button with optional icon, used
 * inline inside feature UIs as a lighter-weight upgrade nudge. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/unlockExperienceButtonTeaser/.
 *
 * Reads data from TEASER_DATA via getTeaserInfo(teaserId, 'buttonTeaser', edition).
 * Renders <slot/> fallback when isAvailable=false so consumers keep their
 * real button when the feature is enabled.
 */
export default class UnlockExperienceButtonTeaser extends LightningElement {
    @api teaserId;

    _edition = getCurrentEdition();
    _unsub;

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get info() {
        return getTeaserInfo(this.teaserId, 'buttonTeaser', this._edition);
    }

    get isAvailable() { return !!this.info.isAvailable; }
    get buttonText() { return this.info.buttonText; }
    get buttonVariant() { return this.info.buttonVariant || 'brand'; }
    get hasIcon() { return !!this.info.hasIcon; }
    get iconName() { return this.info.icon || 'utility:lock'; }

    async handleClick() {
        const action = this.info.action || { type: 'modal' };
        if (action.type === 'modal' && action.modal === 'upgradeModal') {
            await UpgradeModal.open({
                currentEdition: this._edition,
                featureName: this.buttonText,
                sku: action.params?.sku,
                size: 'medium',
                label: this.buttonText || 'Upgrade',
            });
        } else if (action.type === 'modal') {
            await UnlockModal.open({
                featureName: this.buttonText,
                title: this.buttonText,
                description: this.info.description || '',
                currentEdition: this._edition,
                size: 'small',
                label: this.buttonText || 'Unlock',
            });
        } else if (action.type === 'url' && action.params?.url) {
            window.location.assign(action.params.url);
        }
    }
}
