import { LightningElement, api } from 'lwc';
import { getCurrentEdition } from '../../../build/editionContext';
import UnlockModal from 'ui/unlockModal';

/**
 * Locked Tab — renders a tab label with a lock icon; clicking opens the
 * UnlockModal (optionally chained to UpgradeModal via "Explore Upgrades").
 *
 * This is the "P1 Locked Tab - Active" pattern from the WIP PLG Design
 * System (see plan §3.3). In production this lives inside a tab strip;
 * the prototype uses it inline or within a custom tabset where
 * lightning-tabset can't natively display lock affordances.
 *
 * @api label         — tab display label
 * @api featureName   — human-readable feature name for the unlock modal
 * @api description   — body copy shown inside the unlock modal
 * @api imageUrl      — optional image shown inside the unlock modal
 * @api isActive      — whether this tab is currently "active" (styling only)
 */
export default class LockedTab extends LightningElement {
    @api label;
    @api featureName;
    @api description;
    @api imageUrl;
    @api isActive = false;

    get tabClass() {
        return this.isActive ? 'locked-tab locked-tab_active' : 'locked-tab';
    }

    async handleClick(event) {
        event.preventDefault();
        await UnlockModal.open({
            featureName: this.featureName || this.label,
            title: `Unlock ${this.label}`,
            description: this.description,
            imageUrl: this.imageUrl,
            currentEdition: getCurrentEdition(),
            size: 'small',
            label: `Unlock ${this.label}`,
        });
    }
}
