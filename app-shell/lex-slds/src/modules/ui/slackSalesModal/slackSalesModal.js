import LightningModal from 'lightning/modal';

const VALUE_PROPS = [
    {
        id: 'leads',
        headline: 'Never let a lead slip through the cracks',
        detail: 'Every conversation, follow-up, and next step — tracked automatically so nothing gets lost.',
    },
    {
        id: 'team',
        headline: 'Keep your whole team on the same page',
        detail: 'Share updates, hand off deals, and collaborate in real time — no more digging through emails.',
    },
    {
        id: 'mobile',
        headline: 'Close deals from anywhere — even your phone',
        detail: 'Check your pipeline, respond to prospects, and move deals forward wherever you are.',
    },
];

export default class SlackSalesModal extends LightningModal {
    get valueProps() {
        return VALUE_PROPS;
    }

    handleGetStarted() {
        this.close('get-started');
    }
}
