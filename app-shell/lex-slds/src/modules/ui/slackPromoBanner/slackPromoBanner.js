import { LightningElement } from 'lwc';
import SlackSalesModal from 'ui/slackSalesModal';

export default class SlackPromoBanner extends LightningElement {
    isVisible = true;

    async handleCtaClick() {
        await SlackSalesModal.open({
            size: 'medium',
            label: 'A simpler way to sell',
        });
    }

    handleDismiss() {
        this.isVisible = false;
        this.dispatchEvent(new CustomEvent('dismiss'));
    }
}
