import { LightningElement } from 'lwc';
import SlackSalesModal from 'ui/slackSalesModal';

export default class SlackPromoBanner extends LightningElement {
    isVisible = true;

    get headline() {
        return 'Introducing a new way to sell.';
    }

    get subtitle() {
        return 'Manage deals, collaborate with your team, and let AI handle the busywork — all in Slack.';
    }

    get ctaLabel() {
        return 'See how it works';
    }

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
