import { LightningElement, api } from 'lwc';

export default class DoMoreWithPartnerCloud extends LightningElement {
    @api outcomes = [];
    @api subheading = '';

    get visibleCards() {
        return (this.outcomes || []).slice(0, 3);
    }

    get releaseNotesTab() {
        const allOutcomes = this.outcomes || [];
        const releasesCard = allOutcomes.find(o => o.id === 'releases') || allOutcomes[3];
        return releasesCard ? releasesCard.tabApiName : '';
    }

    handleCardClick(event) {
        event.preventDefault();
        const tabApiName = event.currentTarget.dataset.tab;
        if (tabApiName) {
            this.dispatchEvent(new CustomEvent('navigate', {
                detail: { tabApiName }
            }));
        }
    }

    handleReleaseNotesClick() {
        const tabApiName = this.releaseNotesTab;
        if (tabApiName) {
            this.dispatchEvent(new CustomEvent('navigate', {
                detail: { tabApiName }
            }));
        }
    }
}
