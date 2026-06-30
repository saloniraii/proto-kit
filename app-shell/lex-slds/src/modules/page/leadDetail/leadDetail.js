import { LightningElement } from 'lwc';
import { getCurrentRoute, navigate, linkHref } from '../../../router';
import { getLeadById } from 'data/leads';

const DETAILS_SECTIONS = [
    {
        key: 'lead-info',
        label: 'Lead Information',
        fields: [
            { key: 'name', label: 'Name', fieldName: 'name' },
            { key: 'title', label: 'Title', fieldName: 'title' },
            { key: 'company', label: 'Company', fieldName: 'company' },
            { key: 'industry', label: 'Industry', fieldName: 'industry' },
            { key: 'email', label: 'Email', fieldName: 'email', type: 'email' },
            { key: 'phone', label: 'Phone', fieldName: 'phone', type: 'tel' },
        ],
    },
    {
        key: 'qualification',
        label: 'Qualification',
        fields: [
            { key: 'status', label: 'Status', fieldName: 'status' },
            { key: 'rating', label: 'Rating', fieldName: 'rating' },
            { key: 'leadSource', label: 'Lead Source', fieldName: 'leadSource' },
        ],
    },
    {
        key: 'system',
        label: 'System Information',
        fields: [
            { key: 'owner', label: 'Owner', fieldName: 'owner' },
            { key: 'createdDate', label: 'Created', fieldName: 'createdDate' },
        ],
    },
];

export default class LeadDetail extends LightningElement {
    lead = null;
    isFollowing = false;
    activeTab = 'details';

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) this.lead = getLeadById(id);
    }

    get hasLead() { return this.lead !== null; }

    get headerTitle() { return this.lead?.name ?? ''; }
    get einsteinRecordName() { return this.lead?.name ?? ''; }

    get currentStageName() {
        return this.lead?.status ?? 'New';
    }

    get pathSteps() {
        const stages = [
            'New',
            'Contacted',
            'Nurturing',
            'Unqualified',
            'Converted'
        ];
        const current = this.currentStageName;
        const currentIndex = Math.max(0, stages.indexOf(current));
        return stages.map((label, idx) => {
            let stateClass = 'slds-is-incomplete';
            let isSelected = 'false';
            let tabIndex = '-1';
            if (idx < currentIndex) {
                stateClass = 'slds-is-complete';
            } else if (idx === currentIndex) {
                stateClass = 'slds-is-current slds-is-active';
                isSelected = 'true';
                tabIndex = '0';
            }
            return {
                key: label,
                label,
                itemClass: `slds-path__item ${stateClass}`,
                isSelected,
                tabIndex,
                isCurrent: idx === currentIndex
            };
        });
    }

    get breadcrumb() {
        return [
            { label: 'Leads', href: linkHref('/leads') },
            { label: this.lead?.name, href: '#' },
        ];
    }

    get pinnedFields() {
        if (!this.lead) return [];
        return [
            { label: 'Title', value: this.lead.title },
            { label: 'Company', value: this.lead.company },
            { label: 'Phone', value: this.lead.phone, type: 'tel' },
            { label: 'Email', value: this.lead.email, type: 'email' },
            { label: 'Status', value: this.lead.status },
        ];
    }

    get tabs() {
        return [
            { name: 'details', label: 'Details' },
            { name: 'activity', label: 'Activity' },
            { name: 'news', label: 'News' },
            { name: 'chatter', label: 'Chatter' },
        ];
    }

    get detailsSections() {
        if (!this.lead) return [];
        return DETAILS_SECTIONS.map((section) => ({
            ...section,
            fields: section.fields.map((f) => ({
                ...f,
                value: this.lead[f.fieldName] ?? '',
                inputType: f.type ?? 'text',
                cssClass: 'details__field',
            })),
        }));
    }

    /* Leads have no related-object data in the prototype — activity/news/chatter empty */
    get upcomingActivity() { return []; }
    get pastActivity() { return []; }
    get newsItems() { return []; }
    get hasNews() { return false; }
    get chatterPosts() { return []; }
    get hasChatter() { return false; }

    handleFollowToggle(event) { this.isFollowing = event.detail.isFollowing; }
    handleEdit() { /* no-op */ }
    handleAction() { /* no-op */ }
    handleActivityAction() { /* no-op */ }
    handleNavigateBack() { navigate('/leads'); }
}
