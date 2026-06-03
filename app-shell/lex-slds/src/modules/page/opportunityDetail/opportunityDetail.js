import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate, linkHref } from '../../../router';
import { getOpportunityById } from 'data/opportunities';
import { getAccountById } from 'data/accounts';
import { getContactById } from 'data/contacts';
import { getTasksByAccountId, splitTasksForTimeline } from 'data/tasks';

const TODAY_ISO = '2026-05-05';

const DETAILS_SECTIONS = [
    {
        key: 'opp-info',
        label: 'Opportunity Information',
        fields: [
            { key: 'name', label: 'Opportunity Name', fieldName: 'name' },
            { key: 'accountName', label: 'Account', fieldName: 'accountName' },
            { key: 'contactName', label: 'Primary Contact', fieldName: 'contactName' },
            { key: 'stage', label: 'Stage', fieldName: 'stage' },
            { key: 'amount', label: 'Amount', fieldName: 'amountFormatted' },
            { key: 'probability', label: 'Probability', fieldName: 'probabilityFormatted' },
            { key: 'closeDate', label: 'Close Date', fieldName: 'closeDate' },
        ],
    },
    {
        key: 'system',
        label: 'System Information',
        fields: [
            { key: 'owner', label: 'Owner', fieldName: 'owner' },
            { key: 'lastModifiedDate', label: 'Last Modified', fieldName: 'lastModifiedDate' },
        ],
    },
];

export default class OpportunityDetail extends LightningElement {
    opportunity = null;
    account = null;
    contact = null;
    isFollowing = false;
    activeTab = 'related';

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.opportunity = getOpportunityById(id);
            if (this.opportunity?.accountId) this.account = getAccountById(this.opportunity.accountId);
            if (this.opportunity?.contactId) this.contact = getContactById(this.opportunity.contactId);
        }
    }

    get hasOpportunity() { return this.opportunity !== null; }

    get headerTitle() { return this.opportunity?.name ?? ''; }
    get einsteinRecordName() { return this.opportunity?.name ?? ''; }

    get breadcrumb() {
        return [
            { label: 'Opportunities', href: linkHref('/opportunities') },
            { label: this.opportunity?.name, href: '#' },
        ];
    }

    get pinnedFields() {
        if (!this.opportunity) return [];
        const amount = `$${(this.opportunity.amount ?? 0).toLocaleString()}`;
        return [
            { label: 'Account', value: this.account?.name ?? '' },
            { label: 'Stage', value: this.opportunity.stage },
            { label: 'Amount', value: amount },
            { label: 'Close Date', value: this.opportunity.closeDate },
            { label: 'Owner', value: this.opportunity.owner },
        ];
    }

    get tabs() {
        return [
            { name: 'related', label: 'Related' },
            { name: 'details', label: 'Details' },
            { name: 'activity', label: 'Activity' },
            { name: 'chatter', label: 'Chatter' },
        ];
    }

    get detailsSections() {
        if (!this.opportunity) return [];
        const enriched = {
            ...this.opportunity,
            accountName: this.account?.name ?? '',
            contactName: this.contact?.name ?? '',
            amountFormatted: `$${(this.opportunity.amount ?? 0).toLocaleString()}`,
            probabilityFormatted: `${this.opportunity.probability ?? 0}%`,
        };
        return DETAILS_SECTIONS.map((section) => ({
            ...section,
            fields: section.fields.map((f) => ({
                ...f,
                value: enriched[f.fieldName] ?? '',
                inputType: 'text',
                cssClass: 'details__field',
            })),
        }));
    }

    /* Related lists: contact + account (as navigable cards) */

    get relatedContactItems() {
        if (!this.contact) return [];
        return [{
            id: this.contact.id,
            primary: this.contact.name,
            secondary: this.contact.title,
            tertiary: this.contact.email,
            href: linkHref(`/contacts/${this.contact.id}`),
        }];
    }

    get contactCardTitle() { return `Primary Contact (${this.relatedContactItems.length})`; }

    get relatedAccountItems() {
        if (!this.account) return [];
        return [{
            id: this.account.id,
            primary: this.account.name,
            secondary: this.account.industry,
            tertiary: `$${(this.account.annualRevenue ?? 0).toLocaleString()} revenue`,
            href: linkHref(`/accounts/${this.account.id}`),
        }];
    }

    get accountCardTitle() { return 'Account'; }

    /** Empty array for the Quotes teaser's slot fallback. */
    get emptyList() { return []; }

    /* Activity — reuse account tasks */

    get activitySplit() {
        if (!this.account) return { upcoming: [], past: [] };
        return splitTasksForTimeline(getTasksByAccountId(this.account.id), TODAY_ISO);
    }

    get upcomingActivity() { return this.activitySplit.upcoming; }
    get pastActivity() { return this.activitySplit.past; }

    handleFollowToggle(event) { this.isFollowing = event.detail.isFollowing; }
    handleEdit() { /* no-op */ }
    handleAction() { /* no-op */ }
    handleActivityAction() { /* no-op */ }
    handleRelatedItemClick(event) {
        const id = event.detail.id;
        const kind = event.currentTarget.dataset.kind;
        if (kind === 'contact') navigate(`/contacts/${id}`);
        else if (kind === 'account') navigate(`/accounts/${id}`);
    }
    handleViewAll() { /* no-op */ }
    handleNavigateBack() { navigate('/opportunities'); }
}
