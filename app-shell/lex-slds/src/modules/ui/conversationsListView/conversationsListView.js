import { LightningElement } from 'lwc';

/**
 * ui-conversations-list-view — mocked "Conversations" card list used by the
 * Work2 tab. Each row shows:
 *   • round blue email chip
 *   • title (blue link) + "date · subject" meta line
 *   • company/person with a filled orange star prefix
 *   • priority pill (Poor / Moderate / Good / High)
 *   • outlined "Analyze" pill button + right chevron
 *
 * Header carries a title + two SLDS button-menus (priority + sort). The
 * menus emit `menuselect` from `<lightning-button-menu>`; we forward the
 * selected label into local state so the button label reflects the pick.
 * No wire-up beyond that — filter/sort logic is a follow-up.
 */

const PRIORITY_CLASS = {
    Poor:     'slds-badge cvl-priority cvl-priority_poor',
    Moderate: 'slds-badge cvl-priority cvl-priority_moderate',
    Good:     'slds-badge cvl-priority cvl-priority_good',
    High:     'slds-badge cvl-priority cvl-priority_high'
};

const CONVERSATIONS = [
    {
        id: 'cvl-1',
        title: 'Maine Trailer Inc Interest in Sight Ventures',
        dateLabel: 'Today',
        subject: 'Follow-up w/ Lei Chen',
        company: 'Simon Fraser',
        priority: 'Poor'
    },
    {
        id: 'cvl-2',
        title: 'Final follow up with Leadspace',
        dateLabel: 'Today',
        subject: 'Follow-up w/ Lei Chen',
        company: 'Global Media Renewal',
        priority: 'Moderate'
    },
    {
        id: 'cvl-3',
        title: 'Re: Customer onsite demo schedule',
        dateLabel: 'Yesterday',
        subject: 'Show demo w/ Amanda Simpson',
        company: 'Global Media Renewal',
        priority: 'Good'
    },
    {
        id: 'cvl-4',
        title: 'Final follow up with Leadspace',
        dateLabel: 'Yesterday',
        subject: 'List of inbound leads',
        company: 'Global Media Renewal',
        priority: 'High'
    },
    {
        id: 'cvl-5',
        title: 'Maine Trailer Inc Interest in Sight Ventures',
        dateLabel: '2 days ago',
        subject: 'List of stale leads',
        company: 'Mariah Carey',
        priority: 'Good'
    },
    {
        id: 'cvl-6',
        title: 'Re: Customer onsite demo schedule',
        dateLabel: '2 days ago',
        subject: '',
        company: 'Simon Fraser',
        priority: 'Good'
    },
    {
        id: 'cvl-7',
        title: 'Maine Trailer Inc Interest in Sight Ventures',
        dateLabel: '3 days ago',
        subject: '',
        company: 'Mariah Carey',
        priority: 'Moderate'
    }
];

export default class ConversationsListView extends LightningElement {
    priorityLabel = 'All Priority';
    sortLabel = 'Most Recent';

    get rows() {
        return CONVERSATIONS.map((c) => ({
            ...c,
            metaLabel: c.subject
                ? `${c.dateLabel} · ${c.subject}`
                : c.dateLabel,
            priorityClass:
                PRIORITY_CLASS[c.priority] || 'slds-badge cvl-priority'
        }));
    }

    handlePrioritySelect(event) {
        const val = event.detail?.value;
        const map = {
            all: 'All Priority',
            high: 'High',
            good: 'Good',
            moderate: 'Moderate',
            poor: 'Poor'
        };
        if (map[val]) this.priorityLabel = map[val];
    }

    handleSortSelect(event) {
        const val = event.detail?.value;
        const map = {
            recent: 'Most Recent',
            oldest: 'Oldest',
            priority: 'Priority'
        };
        if (map[val]) this.sortLabel = map[val];
    }

    handleAnalyzeClick(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        const row = CONVERSATIONS.find((c) => c.id === id);
        this.dispatchEvent(
            new CustomEvent('analyze', {
                detail: {
                    id,
                    title: row?.title,
                    company: row?.company,
                    priority: row?.priority
                },
                bubbles: true,
                composed: true
            })
        );
    }

    handleRowClick(event) {
        const id = event.currentTarget.dataset.id;
        const row = CONVERSATIONS.find((c) => c.id === id);
        this.dispatchEvent(
            new CustomEvent('rowopen', {
                detail: {
                    id,
                    title: row?.title,
                    company: row?.company,
                    priority: row?.priority
                },
                bubbles: true,
                composed: true
            })
        );
    }
}
