import LightningModal from 'lightning/modal';
import { api } from 'lwc';
import UpgradeModal from 'ui/upgradeModal';

/**
 * Unlock Modal — the "Modal PLG Info Bubble" surface from the Unlock
 * Experiences library. Mirrors the Quotes two-path pattern: user clicks a
 * locked button / tab, a popover appears with "Learn More", which opens this
 * modal (image/GIF + description), whose primary CTA opens the UpgradeModal
 * (edition comparison + contact-sales).
 *
 * Imperative API:
 *   await UnlockModal.open({
 *     featureName, title, description, imageUrl, currentEdition, targetEdition
 *   });
 */
export default class UnlockModal extends LightningModal {
    @api featureName;
    @api title;
    @api description;
    @api imageUrl;
    @api currentEdition;
    @api targetEdition;

    get resolvedTitle() {
        return this.title || (this.featureName ? `Unlock ${this.featureName}` : 'Unlock this feature');
    }

    handleClose() {
        this.close({ upgraded: false });
    }

    async handleExploreUpgrades() {
        // Chain: unlock -> upgrade -> (if user clicks contact sales) -> handRaise.
        this.close({ upgraded: false });
        await UpgradeModal.open({
            currentEdition: this.currentEdition,
            targetEdition: this.targetEdition,
            featureName: this.featureName,
            size: 'medium',
            label: this.resolvedTitle,
        });
    }
}
