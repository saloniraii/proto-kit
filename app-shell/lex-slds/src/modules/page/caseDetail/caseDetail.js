import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate, linkHref } from '../../../router';
import { getCaseById } from 'data/cases';
import { getAccountById } from 'data/accounts';
import { getContactById } from 'data/contacts';
import { getTasksByAccountId, splitTasksForTimeline } from 'data/tasks';

const TODAY_ISO = '2026-05-05';

const DETAILS_SECTIONS = [
    {
        key: 'case-info',
        label: 'Case Information',
        fields: [
            { key: 'caseNumber', label: 'Case Number', fieldName: 'caseNumber' },
            { key: 'subject', label: 'Subject', fieldName: 'subject' },
            { key: 'status', label: 'Status', fieldName: 'status' },
            { key: 'priority', label: 'Priority', fieldName: 'priority' },
            { key: 'origin', label: 'Case Origin', fieldName: 'origin' },
            { key: 'owner', label: 'Owner', fieldName: 'owner' },
        ],
    },
    {
        key: 'related',
        label: 'Related',
        fields: [
            { key: 'accountName', label: 'Account', fieldName: 'accountName' },
            { key: 'contactName', label: 'Contact', fieldName: 'contactName' },
        ],
    },
    {
        key: 'system',
        label: 'System Information',
        fields: [
            { key: 'createdDate', label: 'Opened', fieldName: 'createdDate' },
            { key: 'lastModifiedDate', label: 'Last Modified', fieldName: 'lastModifiedDate' },
        ],
    },
];

export default class CaseDetail extends LightningElement {
    caseRecord = null;
    account = null;
    contact = null;
    isFollowing = false;
    activeTab = 'related';

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.caseRecord = getCaseById(id);
            if (this.caseRecord?.accountId) this.account = getAccountById(this.caseRecord.accountId);
            if (this.caseRecord?.contactId) this.contact = getContactById(this.caseRecord.contactId);
        }
    }

    get hasCase() { return this.caseRecord !== null; }

    get headerTitle() {
        return this.caseRecord?.subject ?? '';
    }

    get einsteinRecordName() {
        return this.caseRecord?.caseNumber ?? '';
    }

    get breadcrumb() {
        return [
            { label: 'Cases', href: linkHref('/cases') },
            { label: this.caseRecord?.caseNumber, href: '#' },
        ];
    }

    get pinnedFields() {
        if (!this.caseRecord) return [];
        return [
            { label: 'Case Number', value: this.caseRecord.caseNumber },
            { label: 'Status', value: this.caseRecord.status },
            { label: 'Priority', value: this.caseRecord.priority },
            { label: 'Origin', value: this.caseRecord.origin },
            { label: 'Owner', value: this.caseRecord.owner },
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
        if (!this.caseRecord) return [];
        const enriched = {
            ...this.caseRecord,
            accountName: this.account?.name ?? '',
            contactName: this.contact?.name ?? '',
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

    get contactCardTitle() { return `Contact (${this.relatedContactItems.length})`; }

    get relatedAccountItems() {
        if (!this.account) return [];
        return [{
            id: this.account.id,
            primary: this.account.name,
            secondary: this.account.industry,
            tertiary: `${(this.account.employees ?? 0).toLocaleString()} employees`,
            href: linkHref(`/accounts/${this.account.id}`),
        }];
    }

    get accountCardTitle() { return 'Account'; }

    /** Empty list for the Incidents teaser's slot fallback. */
    get emptyList() { return []; }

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
    handleNavigateBack() { navigate('/cases'); }
}
