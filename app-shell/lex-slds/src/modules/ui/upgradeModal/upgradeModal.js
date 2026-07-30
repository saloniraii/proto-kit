import LightningModal from 'lightning/modal';
import { api } from 'lwc';
import HandRaiseModal from 'ui/handRaiseModal';
import { FEATURES, upgradeFor } from '../../../build/editionGates';
import { getCurrentEdition } from '../../../build/editionContext';

/**
 * Upgrade Modal — feature comparison table + "Contact sales" primary CTA.
 * Mirrors the shape of
 * core/ui-online-sales-components/modules/runtime_online_sales/starterUpgrade/
 * — an edition-compare row grid with checkmarks for included features, and
 * one call-to-action that opens the HandRaiseModal (contact-sales form).
 *
 * Imperative API:
 *   await UpgradeModal.open({ currentEdition, targetEdition, featureName, sku });
 *
 * Any of these are optional — omitted values fall back to the current edition
 * context and the FEATURES table's hardcoded ladder.
 */

const EDITION_LABELS = {
    freemium: 'Freemium',
    starter: 'Starter Suite',
    prosuite: 'Pro Suite',
    full: 'Enterprise',
};

const COMPARE_FEATURES = [
    { key: 'relatedLists', label: 'Related lists' },
    { key: 'quotes', label: 'Quotes' },
    { key: 'salesCadences', label: 'Sales cadences' },
    { key: 'eacInbox', label: 'Einstein Activity Capture + Inbox' },
    { key: 'brandStyles', label: 'Brand styles (Email Builder)' },
    { key: 'macros', label: 'Macros' },
    { key: 'incidents', label: 'Incident management' },
    { key: 'peopleScoring', label: 'People scoring' },
];

export default class UpgradeModal extends LightningModal {
    @api currentEdition;
    @api targetEdition;
    @api featureName;
    @api sku;

    get resolvedCurrent() {
        return this.currentEdition || getCurrentEdition() || 'freemium';
    }

    get resolvedTarget() {
        if (this.targetEdition) return this.targetEdition;
        const next = upgradeFor(this.resolvedCurrent);
        return next?.name?.toLowerCase()?.replace(/\s+/g, '') || 'prosuite';
    }

    get title() {
        const targetLabel = EDITION_LABELS[this.resolvedTarget] || this.resolvedTarget;
        return this.featureName
            ? `Unlock ${this.featureName} with ${targetLabel}`
            : `Upgrade to ${targetLabel}`;
    }

    get subtitle() {
        const currentLabel = EDITION_LABELS[this.resolvedCurrent] || this.resolvedCurrent;
        const targetLabel = EDITION_LABELS[this.resolvedTarget] || this.resolvedTarget;
        return `Compare ${currentLabel} and ${targetLabel}, then talk to a specialist when you're ready.`;
    }

    get compareRows() {
        const current = this.resolvedCurrent;
        const target = this.resolvedTarget;
        return COMPARE_FEATURES.map((f) => {
            const row = FEATURES[f.key] || {};
            return {
                key: f.key,
                label: f.label,
                inCurrent: isEnabled(row[current]),
                inTarget: isEnabled(row[target]),
            };
        });
    }

    get currentHeaderLabel() {
        return EDITION_LABELS[this.resolvedCurrent] || this.resolvedCurrent;
    }

    get targetHeaderLabel() {
        return EDITION_LABELS[this.resolvedTarget] || this.resolvedTarget;
    }

    handleClose() {
        this.close({ upgraded: false });
    }

    async handleContactSales() {
        this.close({ upgraded: false });
        await HandRaiseModal.open({
            productName: this.targetHeaderLabel,
            featureName: this.featureName,
            sku: this.sku,
            size: 'small',
            label: `Contact us about ${this.targetHeaderLabel}`,
        });
    }
}

function isEnabled(state) {
    // Anything other than "locked", "fake-app", or falsy counts as "included"
    // for the comparison table. 'limit-N' counts as enabled-with-cap (good enough
    // for the prototype's checkmark view).
    if (!state) return false;
    if (state === 'locked' || state === 'fake-app') return false;
    return true;
}
