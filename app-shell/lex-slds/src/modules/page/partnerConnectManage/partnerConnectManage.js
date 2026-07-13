import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';
import CreateConnectionModal from 'ui/createConnectionModal';

const STEPS = [
    {
        id: 'access-admins',
        title: 'Manage User Access for Channel Managers and Admins',
        description:
            'Give channel managers and admins access to update field mappings and create flows for data sync.',
        actionLabel: 'Manage',
        showAction: true,
    },
    {
        id: 'access-partners',
        title: 'Manage User Access for Partners',
        description: 'Give partners access to sync vendor records to their CRM.',
        actionLabel: 'Manage',
        showAction: true,
    },
    {
        id: 'create-connection',
        title: 'Create Connection for a Partner',
        description:
            'Create a Salesforce connection by using the integration user credentials shared by your partner.',
        actionLabel: 'Create Connection for a Partner',
        showAction: true,
        opensModal: 'create-connection',
    },
    {
        id: 'map-account',
        title: "Map Partner's Account to a Connection",
        description:
            'Map a partner account to a connection so objects and fields can be synced between vendor and partner CRMs.',
        actionLabel: 'Manage',
        showAction: true,
    },
    {
        id: 'review-mapping',
        title: 'Review Object and Field Mapping',
        description:
            'Review the object and field mapping between vendor and partner CRMs. To set up data sync between the CRMs, create a flow.',
        showAction: false,
    },
];

const TABLE_COLUMNS = [
    { key: 'partner', label: 'Partner Name' },
    { key: 'connection', label: 'Connection Name' },
    { key: 'lastModified', label: 'Last Modified' },
    { key: 'created', label: 'Created Date' },
    { key: 'status', label: 'Status' },
    { key: 'partnerCrm', label: 'Partner CRM' },
    { key: 'recordPages', label: 'Record Pages' },
    { key: 'mapping', label: 'Object and Field Mapping' },
];

const CONNECTIONS = [
    {
        id: 'row-1',
        rowNum: '1',
        partner: 'Partner 2',
        connection: 'Partner 2',
        lastModified: '10/01/2026',
        created: '10/07/2025',
        status: 'Completed',
        partnerCrm: 'Salesforce',
        recordPages: '—',
    },
    {
        id: 'row-2',
        rowNum: '2',
        partner: 'Partner 3',
        connection: 'Partner 3',
        lastModified: '10/01/2026',
        created: '10/07/2025',
        status: 'Completed',
        partnerCrm: 'Hubspot',
        recordPages: '—',
    },
    {
        id: 'row-3',
        rowNum: '3',
        partner: 'Partner 4',
        connection: 'Partner 4',
        lastModified: '10/01/2026',
        created: '10/07/2025',
        status: 'Completed',
        partnerCrm: 'Pipedrive',
        recordPages: '—',
    },
];

const BENEFITS = [
    {
        id: 'b-1',
        title: '[Benefit Title]',
        body:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    },
    {
        id: 'b-2',
        title: '[Benefit Title]',
        body:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    },
    {
        id: 'b-3',
        title: '[Benefit Title]',
        body:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    },
];

const PRICING_TIERS = [
    {
        id: 'tier-1',
        name: 'Upgrade',
        priceSymbol: '$',
        price: '100',
        cadence: 'USD/user/month',
        tagline:
            'Get the real-time insights you need to personalize every customer experience.',
        primaryLabel: 'Buy Now',
        secondaryLabel: 'Contact Sales',
        features: [
            'Revenue Milestones',
            'Guidance Center',
            'Enablement Analytics',
        ],
        showSeeMore: true,
    },
    {
        id: 'tier-2',
        name: 'Upgrade',
        priceSymbol: '$',
        price: '100',
        cadence: 'USD/user/month',
        tagline:
            'Get the real-time insights you need to personalize every customer experience.',
        primaryLabel: 'Buy Now',
        secondaryLabel: 'Contact Sales',
        features: [
            'Revenue Milestones',
            'Guidance Center',
            'Enablement Analytics',
        ],
        showSeeMore: true,
    },
    {
        id: 'tier-3',
        name: 'Upgrade',
        priceSymbol: '$',
        price: '500',
        cadence: 'USD/user/month',
        tagline:
            'The CRM for sales with intelligent automation and developer support built in.',
        primaryLabel: 'Contact Sales',
        secondaryLabel: 'Compare Editions',
        features: [
            'Everything in Unlimited plus Einstein Copilot Powered by Generative AI',
            'Performance Management, Sales Programs, and Team Collaboration with Slack',
            'Conversation Intelligence and Unify All Data with Data Cloud and Revenue Intelligence',
        ],
        showSeeMore: false,
    },
];

export default class PartnerConnectManage extends LightningElement {
    @track searchTerm = '';
    @track data = CONNECTIONS;

    get steps() {
        return STEPS;
    }

    get tableColumns() {
        return TABLE_COLUMNS;
    }

    get progressLabel() {
        return `0 of ${STEPS.length} Steps Completed`;
    }

    get filteredData() {
        const q = this.searchTerm.trim().toLowerCase();
        if (!q) return this.data;
        return this.data.filter(
            (c) =>
                c.partner.toLowerCase().includes(q) ||
                c.connection.toLowerCase().includes(q) ||
                c.partnerCrm.toLowerCase().includes(q)
        );
    }

    get metaText() {
        const count = this.filteredData.length;
        return `${count} Item${count !== 1 ? 's' : ''} • Sorted by Partner Name`;
    }

    get benefits() {
        return BENEFITS;
    }

    get pricingTiers() {
        return PRICING_TIERS;
    }

    handleSearch(event) {
        this.searchTerm = event.detail?.value ?? event.target?.value ?? '';
    }

    handleStepAction(event) {
        const stepId = event.currentTarget.dataset.stepId;
        const step = STEPS.find((s) => s.id === stepId);
        if (step?.opensModal === 'create-connection') {
            CreateConnectionModal.open({ size: 'medium', label: 'Setup New Connection' });
            return;
        }
        if (step?.navigatesTo) {
            navigate(step.navigatesTo);
            return;
        }
        if (stepId === 'review-mapping') {
            navigate('/partner-connect/mapping');
        }
    }

    handleReviewMapping(event) {
        event.preventDefault();
        navigate('/partner-connect/mapping');
    }
}
