import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate, linkHref } from '../../../router';
import { getAccountById } from 'data/accounts';
import { getContactsByAccountId } from 'data/contacts';
import { getOpportunitiesByAccountId } from 'data/opportunities';
import { getCasesByAccountId } from 'data/cases';
import { getTasksByAccountId, splitTasksForTimeline } from 'data/tasks';
import { getNewsForAccount } from 'data/news';
import { getChatterForRecord } from 'data/chatter';

const TODAY_ISO = '2026-05-05';

const DETAILS_SECTIONS = [
    {
        key: 'account-info',
        label: 'Account Information',
        fields: [
            { key: 'name', label: 'Account Name', fieldName: 'name' },
            { key: 'website', label: 'Website', fieldName: 'website' },
            { key: 'industry', label: 'Industry', fieldName: 'industry' },
            { key: 'type', label: 'Type', fieldName: 'type' },
            { key: 'phone', label: 'Phone', fieldName: 'phone', type: 'tel' },
            { key: 'annualRevenue', label: 'Annual Revenue', fieldName: 'annualRevenue' },
            { key: 'employees', label: 'Employees', fieldName: 'employees' },
            { key: 'rating', label: 'Rating', fieldName: 'rating' },
        ],
    },
    {
        key: 'billing',
        label: 'Billing Address',
        fields: [
            { key: 'billingStreet', label: 'Billing Street', fieldName: 'billingStreet' },
            { key: 'billingCity', label: 'Billing City', fieldName: 'billingCity' },
            { key: 'billingState', label: 'Billing State', fieldName: 'billingState' },
            { key: 'billingZip', label: 'Billing Zip', fieldName: 'billingZip' },
        ],
    },
    {
        key: 'system',
        label: 'System Information',
        fields: [
            { key: 'owner', label: 'Owner', fieldName: 'owner' },
        ],
    },
];

export default class AccountDetail extends LightningElement {
    account = null;
    isFollowing = false;
    activeTab = 'related';

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) this.account = getAccountById(id);
    }

    get hasAccount() { return this.account !== null; }

    get headerTitle() { return this.account?.name ?? ''; }
    get einsteinRecordName() { return this.account?.name ?? ''; }
    get newsAccountName() { return this.account?.name ?? ''; }

    get breadcrumb() {
        return [
            { label: 'Accounts', href: linkHref('/accounts') },
            { label: this.account?.name, href: '#' },
        ];
    }

    get pinnedFields() {
        if (!this.account) return [];
        return [
            { label: 'Industry', value: this.account.industry },
            { label: 'Type', value: this.account.type },
            { label: 'Annual Revenue', value: `$${(this.account.annualRevenue ?? 0).toLocaleString()}` },
            { label: 'Employees', value: (this.account.employees ?? 0).toLocaleString() },
            { label: 'Owner', value: this.account.owner },
        ];
    }

    get tabs() {
        return [
            { name: 'related', label: 'Related' },
            { name: 'details', label: 'Details' },
            { name: 'news', label: 'News' },
            { name: 'activity', label: 'Activity' },
            { name: 'chatter', label: 'Chatter' },
        ];
    }

    get detailsSections() {
        if (!this.account) return [];
        return DETAILS_SECTIONS.map((section) => ({
            ...section,
            fields: section.fields.map((f) => ({
                ...f,
                value: formatValue(this.account[f.fieldName], f.fieldName),
                isTextarea: false,
                isFullWidth: false,
                inputType: f.type ?? 'text',
                cssClass: 'details__field',
            })),
        }));
    }

    get relatedContactItems() {
        if (!this.account) return [];
        return getContactsByAccountId(this.account.id).map((c) => ({
            id: c.id,
            primary: c.name,
            secondary: c.title,
            tertiary: c.email,
            href: linkHref(`/contacts/${c.id}`),
        }));
    }

    get contactCardTitle() {
        return `Contacts (${this.relatedContactItems.length})`;
    }

    get relatedOpportunityItems() {
        if (!this.account) return [];
        return getOpportunitiesByAccountId(this.account.id).map((o) => ({
            id: o.id,
            primary: o.name,
            secondary: `${o.stage} · $${(o.amount ?? 0).toLocaleString()}`,
            tertiary: `Closes ${o.closeDate}`,
            href: linkHref(`/opportunities/${o.id}`),
        }));
    }

    get opportunityCardTitle() {
        return `Opportunities (${this.relatedOpportunityItems.length})`;
    }

    get relatedCaseItems() {
        if (!this.account) return [];
        return getCasesByAccountId(this.account.id).map((c) => ({
            id: c.id,
            primary: `${c.caseNumber} — ${c.subject}`,
            secondary: `${c.status} · ${c.priority}`,
            tertiary: c.createdDate,
            href: linkHref(`/cases/${c.id}`),
        }));
    }

    get caseCardTitle() {
        return `Cases (${this.relatedCaseItems.length})`;
    }

    get activitySplit() {
        if (!this.account) return { upcoming: [], past: [] };
        return splitTasksForTimeline(getTasksByAccountId(this.account.id), TODAY_ISO);
    }

    get upcomingActivity() { return this.activitySplit.upcoming; }
    get pastActivity() { return this.activitySplit.past; }

    get newsItems() {
        return getNewsForAccount(this.account?.id).map((n) => ({ ...n, key: n.id }));
    }

    get hasNews() { return this.newsItems.length > 0; }

    get chatterPosts() {
        if (!this.account) return [];
        return getChatterForRecord(`account:${this.account.id}`).map((p) => ({ ...p, key: p.id }));
    }

    get hasChatter() { return this.chatterPosts.length > 0; }

    handleFollowToggle(event) { this.isFollowing = event.detail.isFollowing; }
    handleEdit() { /* no-op */ }
    handleAction(event) { /* eslint-disable-next-line no-console */ console.info('[accountDetail] action', event.detail); }
    handleActivityAction(event) { /* eslint-disable-next-line no-console */ console.info('[accountDetail] activity action', event.detail); }
    handleRelatedItemClick(event) {
        const id = event.detail.id;
        const kind = event.currentTarget.dataset.kind;
        if (kind === 'contact') navigate(`/contacts/${id}`);
        else if (kind === 'opportunity') navigate(`/opportunities/${id}`);
        else if (kind === 'case') navigate(`/cases/${id}`);
    }
    handleViewAll() { /* no-op */ }
    handleNavigateBack() { navigate('/accounts'); }
}

function formatValue(value, fieldName) {
    if (value == null) return '';
    if (fieldName === 'annualRevenue') {
        return `$${Number(value).toLocaleString()}`;
    }
    if (fieldName === 'employees') {
        return Number(value).toLocaleString();
    }
    return value;
}
