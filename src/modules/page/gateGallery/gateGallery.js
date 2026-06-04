import { LightningElement } from 'lwc';
import { getCurrentEdition, setEditionFromApp, subscribe } from '../../../build/editionContext';
import UnlockModal from 'ui/unlockModal';
import UpgradeModal from 'ui/upgradeModal';
import HandRaiseModal from 'ui/handRaiseModal';

/**
 * Dev-only gate gallery. Exercises every Phase C primitive so a reviewer can
 * see all gate shapes at a glance WITHOUT needing to build out edition-gated
 * pages first. Lives at /app/gate-gallery behind the Standard app.
 *
 * The page temporarily force-sets the edition (via setEditionFromApp on a
 * fake app id) to 'freemium' so all teasers render with isAvailable=true.
 * An edition dropdown at the top lets a reviewer flip through states.
 */
const EDITION_OPTIONS = [
    { label: 'Full (no gates)', value: 'full' },
    { label: 'Starter', value: 'starter' },
    { label: 'Pro Suite', value: 'prosuite' },
    { label: 'Freemium', value: 'freemium' },
];

export default class GateGallery extends LightningElement {
    edition = getCurrentEdition();
    editionOptions = EDITION_OPTIONS;

    _unsub;
    _originalEditionApp = null;

    fakeAppBenefits = [
        {
            icon: 'standard:marketing_actions',
            title: 'Segmented campaigns',
            description: 'Build audiences from unified data and send targeted email, SMS, and WhatsApp.',
        },
        {
            icon: 'standard:product_required',
            title: 'Commerce storefronts',
            description: 'Launch a D2C store in minutes with PayNow and built-in tax/shipping.',
        },
        {
            icon: 'standard:sales_cadence_target',
            title: 'AI-powered sequences',
            description: 'Let Einstein prioritise outreach and suggest the next best step.',
        },
    ];

    connectedCallback() {
        this._unsub = subscribe((edition) => {
            this.edition = edition;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    handleEditionChange(event) {
        // Hack: use the existing apps.config edition of matching id so subscribers
        // fire normally. For an edition value that has an app (starter/prosuite/freemium)
        // this resolves cleanly; for 'full' we pass the standard app.
        const appIdByEdition = {
            full: 'standard',
            starter: 'starter',
            prosuite: 'prosuite',
            freemium: 'freemium',
        };
        const appId = appIdByEdition[event.detail.value];
        if (appId) setEditionFromApp(appId);
    }

    async handleOpenUnlock() {
        await UnlockModal.open({
            featureName: 'Quotes',
            title: 'Unlock Quotes',
            description: 'Close deals faster with professional quotes.',
            currentEdition: this.edition,
            size: 'small',
            label: 'Unlock Quotes',
        });
    }

    async handleOpenUpgrade() {
        await UpgradeModal.open({
            currentEdition: this.edition,
            featureName: 'Pro Suite',
            size: 'medium',
            label: 'Upgrade to Pro Suite',
        });
    }

    async handleOpenHandRaise() {
        await HandRaiseModal.open({
            productName: 'Pro Suite',
            featureName: 'Quotes',
            sku: '200008681',
            size: 'small',
            label: 'Contact us',
        });
    }
}
