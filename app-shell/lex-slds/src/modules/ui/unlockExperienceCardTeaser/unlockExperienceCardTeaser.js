import { LightningElement, api } from 'lwc';
import { getTeaserInfo } from '../../../build/editionGates';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import UnlockModal from 'ui/unlockModal';
import UpgradeModal from 'ui/upgradeModal';

/**
 * Unlock Experience Card Teaser — cloud-blue gradient card with diamond
 * badge, title, description, and an Explore Upgrades CTA that opens the
 * UnlockModal -> UpgradeModal -> HandRaiseModal chain.
 *
 * Mirrors core/ui-easy-components/modules/runtime_sales_easy/unlockExperienceCardTeaser/
 * for the prototype. Reads its data from editionGates.TEASER_DATA via
 * getTeaserInfo(teaserId, 'cardTeaser', currentEdition). Renders <slot/>
 * fallback when isAvailable=false so consumers can wrap their real content.
 *
 * Consumer usage:
 *   <ui-unlock-experience-card-teaser teaser-id="quotesTeaser">
 *       <!-- real Quotes UI here, shown when teaser is NOT available -->
 *   </ui-unlock-experience-card-teaser>
 */
export default class UnlockExperienceCardTeaser extends LightningElement {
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
        return getTeaserInfo(this.teaserId, 'cardTeaser', this._edition);
    }

    get isAvailable() {
        return !!this.info.isAvailable;
    }

    get title() { return this.info.title; }
    get description() { return this.info.description; }
    get badgeText() { return this.info.badgeText; }
    get badgeIcon() { return this.info.icon || 'utility:diamond'; }
    get buttonText() { return this.info.buttonText; }
    get buttonVariant() { return this.info.buttonVariant || 'brand'; }
    get hasIcon() { return !!this.info.hasIcon; }
    get ctaIconName() { return this.hasIcon ? 'utility:lock' : ''; }
    get cardStyleVariant() {
        // brand teasers get the full cloud-blue gradient; base variants sit in a flatter card
        return this.buttonVariant === 'base'
            ? 'unlock-card unlock-card_subtle'
            : 'unlock-card';
    }

    async handleAction() {
        const action = this.info.action || { type: 'modal' };
        switch (action.type) {
            case 'url':
                if (action.params?.url) {
                    window.location.assign(action.params.url);
                }
                break;
            case 'modal':
                if (action.modal === 'upgradeModal') {
                    await UpgradeModal.open({
                        currentEdition: this._edition,
                        featureName: this.title,
                        sku: action.params?.sku,
                        size: 'medium',
                        label: this.title || 'Upgrade',
                    });
                } else {
                    await UnlockModal.open({
                        featureName: this.title,
                        title: this.title,
                        description: this.description,
                        currentEdition: this._edition,
                        size: 'small',
                        label: this.title || 'Unlock',
                    });
                }
                break;
            default:
                // eslint-disable-next-line no-console
                console.warn('[unlockExperienceCardTeaser] unknown action type', action.type);
        }
    }
}
