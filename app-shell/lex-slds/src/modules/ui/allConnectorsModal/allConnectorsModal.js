import LightningModal from 'lightning/modal';
import { track } from 'lwc';

const CONNECTORS = [
    {
        id: '15five',
        name: '15Five',
        description:
            'Connect to an external 15Five account. Perform tasks like creating High Fives, editing users, and retrieving',
        icon: 'standard:feed',
        tone: 'orange',
        beta: false,
    },
    {
        id: 'ably-control',
        name: 'Ably Control',
        description: 'Universal Connectivity connector for the Ably Control REST API',
        icon: 'utility:up',
        tone: 'red',
        beta: true,
    },
    {
        id: 'ably-platform',
        name: 'Ably Platform',
        description: 'Universal Connectivity connector for the Ably Platform REST API',
        icon: 'utility:up',
        tone: 'red',
        beta: true,
    },
    {
        id: 'abstract-company',
        name: 'Abstract - Company Enrichment',
        description:
            'Connect to an external Abstract API account. Performs task to validate the company details from',
        icon: 'standard:account',
        tone: 'green',
        beta: false,
    },
    {
        id: 'abstract-email',
        name: 'Abstract - Email Validator',
        description:
            'Connect to an external Abstract API Email Validation account. Perform tasks like validating email',
        icon: 'standard:email',
        tone: 'green',
        beta: false,
    },
    {
        id: 'abstract-phone',
        name: 'Abstract - Phone Validator',
        description:
            'Connect to an external Abstract API Phone Validation account. Perform tasks like validating phone numbers.',
        icon: 'utility:call',
        tone: 'teal',
        beta: false,
    },
    {
        id: 'acronis',
        name: 'Acronis Cyber Protect',
        description:
            'Connect to an external Acronis Cyber Protect account. Perform tasks like managing agent updates or',
        icon: 'standard:shield',
        tone: 'indigo',
        beta: false,
    },
    {
        id: 'activecampaign',
        name: 'ActiveCampaign',
        description: 'Connect with ActiveCampaign SaaS to manage marketing and sales automation.',
        icon: 'utility:cart',
        tone: 'blue',
        beta: false,
    },
];

export default class AllConnectorsModal extends LightningModal {
    @track searchTerm = '';

    get connectors() {
        const q = this.searchTerm.trim().toLowerCase();
        const list = q
            ? CONNECTORS.filter(
                  (c) =>
                      c.name.toLowerCase().includes(q) ||
                      c.description.toLowerCase().includes(q)
              )
            : CONNECTORS;
        return list.map((c) => ({
            ...c,
            iconClass: `acm-card__icon acm-card__icon_${c.tone}`,
        }));
    }

    get countLabel() {
        return `${CONNECTORS.length} Connectors`;
    }

    handleSearch(event) {
        this.searchTerm = event.detail?.value ?? event.target?.value ?? '';
    }

    handleClose() {
        this.close();
    }

    handleConnectorClick(event) {
        const id = event.currentTarget.dataset.connectorId;
        this.close({ connectorId: id });
    }
}
