import { LightningElement } from 'lwc';

const MOCK_BEFORE = '/images/digital-wallet-mock.png';
const MOCK_AFTER = '/images/digital-wallet-mock-after.png';

export default class DigitalWallet extends LightningElement {
    // In-memory only — a hard refresh restores the "before" mock so each
    // demo run starts clean.
    mockSrc = MOCK_BEFORE;

    connectedCallback() {
        document.addEventListener('purchasecomplete', this._handlePurchaseComplete);
    }

    disconnectedCallback() {
        document.removeEventListener('purchasecomplete', this._handlePurchaseComplete);
    }

    _handlePurchaseComplete = () => {
        this.mockSrc = MOCK_AFTER;
    };

    handleOpenPanel() {
        this.dispatchEvent(
            new CustomEvent('panelselect', {
                detail: { name: 'purchase_panel' },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
