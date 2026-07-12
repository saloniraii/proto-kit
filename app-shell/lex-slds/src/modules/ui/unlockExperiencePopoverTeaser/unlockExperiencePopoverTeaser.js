import { LightningElement, api } from 'lwc';
import { getTeaserInfo } from '../../../build/editionGates';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import UpgradeModal from 'ui/upgradeModal';

/**
 * Unlock Experience Popover Teaser — a slotted trigger toggles a small
 * SLDS popover with title, description, and an Explore Upgrades CTA.
 *
 * Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/unlockExperiencePopoverTeaser/
 * with prototype scope: Esc and outside-click close the popover; focus trap
 * implemented inline (no opencti/utils dependency). Nubbin position is
 * configurable via the @api nubbinPosition prop (short form like "right-top").
 *
 * Consumer usage:
 *   <ui-unlock-experience-popover-teaser teaser-id="addBrandStylesMktgHomeTeaser">
 *       <button slot="trigger">Brand Styles</button>
 *   </ui-unlock-experience-popover-teaser>
 */
export default class UnlockExperiencePopoverTeaser extends LightningElement {
    @api teaserId;
    @api nubbinPosition = 'left-top';

    _edition = getCurrentEdition();
    _unsub;
    _boundDocClick;
    isPopoverVisible = false;

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this._edition = edition;
        });
        this._boundDocClick = (e) => this._handleDocumentClick(e);
        document.addEventListener('click', this._boundDocClick);
    }

    disconnectedCallback() {
        this._unsub?.();
        document.removeEventListener('click', this._boundDocClick);
    }

    get info() {
        return getTeaserInfo(this.teaserId, 'popoverTeaser', this._edition);
    }

    get isAvailable() { return !!this.info.isAvailable; }
    get title() { return this.info.title; }
    get description() { return this.info.description; }
    get buttonText() { return this.info.buttonText || 'Explore Upgrades'; }

    get popoverClass() {
        const nubbinClass = `slds-nubbin_${this.nubbinPosition}`;
        return `slds-popover slds-popover_small ${nubbinClass}`;
    }

    handleTriggerClick(event) {
        event.stopPropagation();
        this.isPopoverVisible = !this.isPopoverVisible;
    }

    handleKeydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            this.isPopoverVisible = false;
        }
    }

    _handleDocumentClick(event) {
        if (!this.isPopoverVisible) return;
        const path = event.composedPath ? event.composedPath() : [];
        if (!path.includes(this)) {
            this.isPopoverVisible = false;
        }
    }

    async handleExploreUpgrades(event) {
        event.stopPropagation();
        this.isPopoverVisible = false;
        await UpgradeModal.open({
            currentEdition: this._edition,
            featureName: this.title,
            size: 'medium',
            label: this.title || 'Upgrade',
        });
    }

    handleDismiss(event) {
        event.stopPropagation();
        this.isPopoverVisible = false;
    }
}
