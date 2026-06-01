import { LightningElement, api } from 'lwc';
import UpgradeModal from 'ui/upgradeModal';
import { getCurrentEdition } from '../../../build/editionContext';

/**
 * Upgrade Banner — top-of-page banner used for edition-specific messaging
 * (e.g. Essentials → Pro Suite migration notice in production). Prototype
 * version is the thin-strip variant with a consent CTA that opens the
 * UpgradeModal chain.
 *
 * @api message : main copy (one sentence)
 * @api ctaLabel : optional CTA label (default "Review details")
 * @api state : 'warning' | 'confirmation' — drives styling
 */
const LS_PREFIX = 'proto-kit:upgradeBanner:dismissed:';

export default class UpgradeBanner extends LightningElement {
    @api message;
    @api ctaLabel = 'Review details';
    @api state = 'warning';
    @api persistenceKey;

    _dismissed = false;

    connectedCallback() {
        if (!this.persistenceKey) return;
        try {
            this._dismissed = !!localStorage.getItem(LS_PREFIX + this.persistenceKey);
        } catch { /* ignore */ }
    }

    get isVisible() {
        return !this._dismissed && !!this.message;
    }

    get bannerClass() {
        const base = 'slds-notify_alert';
        if (this.state === 'warning') return `${base} slds-alert_warning`;
        return base;
    }

    get assistiveText() {
        return this.state === 'warning' ? 'Warning' : 'Info';
    }

    get iconName() {
        return this.state === 'warning' ? 'utility:warning' : 'utility:info';
    }

    handleDismiss() {
        if (this.persistenceKey) {
            try { localStorage.setItem(LS_PREFIX + this.persistenceKey, '1'); } catch { /* ignore */ }
        }
        this._dismissed = true;
    }

    async handleCta() {
        await UpgradeModal.open({
            currentEdition: getCurrentEdition(),
            size: 'medium',
            label: this.message || 'Upgrade',
        });
    }
}
