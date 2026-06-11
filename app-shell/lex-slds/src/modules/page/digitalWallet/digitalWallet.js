import { LightningElement } from 'lwc';

export default class DigitalWallet extends LightningElement {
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
