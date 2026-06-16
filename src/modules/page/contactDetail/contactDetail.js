import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate, linkHref } from '../../../router';
import { getContactById } from 'data/contacts';
import { getAccountById } from 'data/accounts';
import { getOpportunitiesByContactId } from 'data/opportunities';
import { getCasesByContactId } from 'data/cases';
import { getTasksByContactId, splitTasksForTimeline } from 'data/tasks';
import { getNewsForAccount } from 'data/news';
import { getChatterForContact } from 'data/chatter';
import { getFilesForContact } from 'data/files';

const TODAY_ISO = '2026-05-05';

/**
 * Field groups shown on the Details tab, modeled on the Dynamic Forms
 * sections on a production contact page: Contact Information, About,
 * Address, System Information.
 */
const DETAILS_SECTIONS = [
    {
        key: 'contact-info',
        label: 'Contact Information',
        fields: [
            { key: 'name', label: 'Name', fieldName: 'name' },
            { key: 'title', label: 'Title', fieldName: 'title' },
            { key: 'accountName', label: 'Account Name', fieldName: 'company' },
            { key: 'department', label: 'Department', fieldName: 'department' },
            { key: 'email', label: 'Email', fieldName: 'email', type: 'email' },
            { key: 'phone', label: 'Business Phone', fieldName: 'phone', type: 'tel' },
            { key: 'mobile', label: 'Mobile', fieldName: 'mobile', type: 'tel' },
        ],
    },
    {
        key: 'address',
        label: 'Address',
        fields: [
            { key: 'mailingStreet', label: 'Mailing Street', fieldName: 'mailingStreet' },
            { key: 'mailingCity', label: 'Mailing City', fieldName: 'mailingCity' },
            { key: 'mailingState', label: 'Mailing State', fieldName: 'mailingState' },
            { key: 'mailingZip', label: 'Mailing Zip', fieldName: 'mailingZip' },
        ],
    },
    {
        key: 'about',
        label: 'About',
        fields: [
            { key: 'description', label: 'Description', fieldName: 'description', fullWidth: true, component: 'textarea' },
        ],
    },
    {
        key: 'system',
        label: 'System Information',
        fields: [
            { key: 'owner', label: 'Owner', fieldName: 'owner' },
            { key: 'createdDate', label: 'Created', fieldName: 'createdDate' },
            { key: 'lastModifiedDate', label: 'Last Modified', fieldName: 'lastModifiedDate' },
        ],
    },
];

export default class ContactDetail extends LightningElement {
    contact = null;
    account = null;
    isFollowing = false;
    activeTab = 'related';

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this.contact = getContactById(id);
            if (this.contact?.accountId) {
                this.account = getAccountById(this.contact.accountId);
            }
        }
    }

    get hasContact() {
        return this.contact !== null;
    }

    get headerTitle() {
        return this.contact?.name ?? '';
    }

    get einsteinRecordName() {
        return this.contact?.name ?? '';
    }

    get newsAccountName() {
        return this.contact?.company ?? '';
    }

    get breadcrumb() {
        return [
            { label: 'Contacts', href: linkHref('/contacts') },
            { label: this.contact?.name, href: '#' },
        ];
    }

    get pinnedFields() {
        if (!this.contact) return [];
        return [
            { label: 'Title', value: this.contact.title },
            { label: 'Account Name', value: this.contact.company },
            { label: 'Phone', value: this.contact.phone, type: 'tel' },
            { label: 'Email', value: this.contact.email, type: 'email' },
            { label: 'Owner', value: this.contact.owner },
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
        if (!this.contact) return [];
        return DETAILS_SECTIONS.map((section) => ({
            ...section,
            fields: section.fields.map((f) => ({
                ...f,
                value: this.contact[f.fieldName] ?? '',
                isTextarea: f.component === 'textarea',
                isFullWidth: !!f.fullWidth,
                inputType: f.type ?? 'text',
                cssClass: f.fullWidth ? 'details__field details__field_full' : 'details__field',
            })),
        }));
    }

    /* --- Related tab: opportunities, cases, files --- */

    get opportunityCardTitle() {
        const count = this.relatedOpportunityItems.length;
        return count ? `Opportunities (${count})` : 'Opportunities (0)';
    }

    get relatedOpportunityItems() {
        if (!this.contact) return [];
        return getOpportunitiesByContactId(this.contact.id).map((o) => ({
            id: o.id,
            primary: o.name,
            secondary: `${o.stage} · $${(o.amount ?? 0).toLocaleString()}`,
            tertiary: `Closes ${o.closeDate}`,
            href: linkHref(`/opportunities/${o.id}`),
        }));
    }

    get caseCardTitle() {
        const count = this.relatedCaseItems.length;
        return `Cases (${count})`;
    }

    get relatedCaseItems() {
        if (!this.contact) return [];
        return getCasesByContactId(this.contact.id).map((c) => ({
            id: c.id,
            primary: `${c.caseNumber} — ${c.subject}`,
            secondary: `${c.status} · ${c.priority}`,
            tertiary: c.createdDate,
            href: linkHref(`/cases/${c.id}`),
        }));
    }

    get fileCardTitle() {
        const count = this.relatedFileItems.length;
        return `Files (${count})`;
    }

    get relatedFileItems() {
        if (!this.contact) return [];
        return getFilesForContact(this.contact.id).map((f) => ({
            id: f.id,
            primary: f.name,
            secondary: `${f.sizeLabel} · ${f.type.toUpperCase()}`,
            tertiary: `Modified ${f.modifiedLabel}`,
            href: '#',
        }));
    }

    /* --- Activity tab: timeline fed by tasks data --- */

    get activitySplit() {
        if (!this.contact) return { upcoming: [], past: [] };
        const tasks = getTasksByContactId(this.contact.id);
        return splitTasksForTimeline(tasks, TODAY_ISO);
    }

    get upcomingActivity() {
        return this.activitySplit.upcoming;
    }

    get pastActivity() {
        return this.activitySplit.past;
    }

    /* --- News tab --- */

    get newsItems() {
        return getNewsForAccount(this.contact?.accountId).map((n) => ({ ...n, key: n.id }));
    }

    get hasNews() {
        return this.newsItems.length > 0;
    }

    /* --- Chatter tab --- */

    get chatterPosts() {
        if (!this.contact) return [];
        return getChatterForContact(this.contact.id).map((p) => ({ ...p, key: p.id }));
    }

    get hasChatter() {
        return this.chatterPosts.length > 0;
    }

    /* --- Event handlers --- */

    handleFollowToggle(event) {
        this.isFollowing = event.detail.isFollowing;
    }

    handleEdit() {
        // eslint-disable-next-line no-console
        console.info('[contactDetail] edit clicked');
    }

    handleAction(event) {
        // eslint-disable-next-line no-console
        console.info('[contactDetail] action', event.detail);
    }

    handleActivityAction(event) {
        // eslint-disable-next-line no-console
        console.info('[contactDetail] activity action', event.detail);
    }

    handleRelatedItemClick(event) {
        const id = event.detail.id;
        // Prototype — only opportunity/case URLs are wired in Phase D. Files
        // have no detail page; fall back to console.
        if (event.currentTarget.dataset.kind === 'opportunity') {
            navigate(`/opportunities/${id}`);
        } else if (event.currentTarget.dataset.kind === 'case') {
            navigate(`/cases/${id}`);
        } else {
            // eslint-disable-next-line no-console
            console.info('[contactDetail] file click', id);
        }
    }

    handleViewAll(event) {
        // eslint-disable-next-line no-console
        console.info('[contactDetail] view all', event.currentTarget.dataset.kind);
    }

    handleNavigateBack() {
        navigate('/contacts');
    }
}
