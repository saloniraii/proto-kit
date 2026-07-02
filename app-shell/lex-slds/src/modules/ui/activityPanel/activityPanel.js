import { LightningElement } from 'lwc';

const COMPOSER_ACTIONS = [
    {
        value: 'log-a-call',
        label: 'Log a Call',
        iconName: 'standard:log_a_call',
        menuLabel: 'More Log a Call Actions',
        menuDisabled: false,
        menuItems: [
            { label: 'Log a Call', value: 'log_call_default' },
            { label: 'Quick Log', value: 'log_call_quick' }
        ]
    },
    {
        value: 'new-task',
        label: 'New Task',
        iconName: 'standard:task',
        menuLabel: 'No Additional New Task Actions',
        menuDisabled: true,
        menuItems: [
            { label: 'New Task', value: 'new_task_default' }
        ]
    },
    {
        value: 'email',
        label: 'Email',
        iconName: 'standard:email',
        menuLabel: 'More Email Actions',
        menuDisabled: false,
        menuItems: [
            { label: 'Send Email', value: 'send_email' },
            { label: 'Schedule Email', value: 'schedule_email' }
        ]
    },
    {
        value: 'new-event',
        label: 'New Event',
        iconName: 'standard:event',
        menuLabel: 'More New Event Actions',
        menuDisabled: false,
        menuItems: [
            { label: 'New Event', value: 'new_event_default' },
            { label: 'Book Meeting', value: 'book_meeting' }
        ]
    }
];

const UPCOMING_ACTIVITIES = [
    {
        id: 'act-1',
        type: 'email',
        iconName: 'standard:email',
        subject: 'Empowering Your Business with Cutting-Edge IT Solutions',
        badge: { label: '8 days to approve', themeClass: 'slds-badge slds-theme_warning' },
        summaryPrefix: '[Lead Nurturing Agent]',
        summaryAuthor: 'Derek Ag',
        summaryAuthorUrl: '#',
        summaryAction: 'drafted email outreach to',
        summaryTarget: 'Nico Lead',
        summaryTargetUrl: '#',
        dueDate: 'Not scheduled yet',
        isAgentforce: true,
        isExpanded: true,
        details: {
            fromAddress: 'Derek Ag',
            fromUrl: '#',
            toAddress: 'Nico Lead',
            toUrl: '#',
            bodyText:
                "Hi Nico,\n\nI hope this message finds you well. I'm reaching out from Welo, a premier provider of IT solutions and services specializing in hardware and data center management.\n\nWe understand the challenges businesses face in optimizing operations while maintaining efficiency and innovation. At Welo, we've helped organizations like yours achieve measurable results—such as a 30% increase in sales for a major retail chain and a 20% reduction in administrative costs for a healthcare provider.\n\nI'd love to explore how we can help your company, Pokemon, achieve similar success. Are you open to a quick call this week to discuss your current IT needs?\n\nLooking forward to hearing from you!\n\nBest,\nDerek Ag\nDigital Agent\nhuiyuan.li@salesforce.com\nSent by a digital agent from Welo.\nTo opt out of future emails, reply 'Opt out'."
        }
    },
    {
        id: 'act-2',
        type: 'task',
        iconName: 'standard:task',
        subject: 'Follow up with Nico Lead on integration questions',
        badge: null,
        summaryPrefix: '[Lead Nurturing Agent]',
        summaryAuthor: 'Derek Ag',
        summaryAuthorUrl: '#',
        summaryAction: 'scheduled follow-up task for',
        summaryTarget: 'Nico Lead',
        summaryTargetUrl: '#',
        dueDate: 'Tomorrow · 10:00 AM',
        isAgentforce: true,
        isExpanded: false,
        details: null
    },
    {
        id: 'act-3',
        type: 'call',
        iconName: 'standard:log_a_call',
        subject: 'Intro call with prospect',
        badge: null,
        summaryPrefix: '',
        summaryAuthor: 'Monica Ray',
        summaryAuthorUrl: '#',
        summaryAction: 'logged call with',
        summaryTarget: 'Nico Lead',
        summaryTargetUrl: '#',
        dueDate: 'Thu · 2:30 PM',
        isAgentforce: false,
        isExpanded: false,
        details: null
    }
];

export default class ActivityPanel extends LightningElement {
    composerActions = COMPOSER_ACTIONS;
    upcomingActivities = UPCOMING_ACTIVITIES;
    pastActivities = [];
    isUpcomingOpen = true;
    isPastOpen = true;

    get filterSummary() {
        return 'Filters: Within 2 months · All activities · Logged calls, Email, Events, List email, Tasks, and Web';
    }

    get upcomingSectionClass() {
        return this.isUpcomingOpen
            ? 'slds-section slds-is-open'
            : 'slds-section';
    }

    get pastSectionClass() {
        return this.isPastOpen
            ? 'slds-section slds-is-open slds-m-top_medium'
            : 'slds-section slds-m-top_medium';
    }

    get upcomingAriaExpanded() {
        return this.isUpcomingOpen ? 'true' : 'false';
    }

    get pastAriaExpanded() {
        return this.isPastOpen ? 'true' : 'false';
    }

    get upcomingAriaHidden() {
        return this.isUpcomingOpen ? 'false' : 'true';
    }

    get pastAriaHidden() {
        return this.isPastOpen ? 'false' : 'true';
    }

    get upcomingChevronIcon() {
        return this.isUpcomingOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get pastChevronIcon() {
        return this.isPastOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get processedUpcoming() {
        return this.upcomingActivities.map((a) => ({
            ...a,
            itemClass: `slds-timeline__item slds-timeline__item_expandable slds-timeline__item_${a.type}`,
            chevronIcon: a.isExpanded ? 'utility:chevrondown' : 'utility:chevronright',
            chevronAltText: a.isExpanded ? 'Hide details' : 'Show details',
            hasSummaryPrefix: !!a.summaryPrefix,
            hasDetails: !!a.details,
            showExpandedDetails: a.isExpanded && !!a.details
        }));
    }

    get hasPastActivities() {
        return this.pastActivities.length > 0;
    }

    handleRowToggle(event) {
        const id = event.currentTarget.dataset.id;
        this.upcomingActivities = this.upcomingActivities.map((a) =>
            a.id === id ? { ...a, isExpanded: !a.isExpanded } : a
        );
    }

    handleSectionToggle(event) {
        const section = event.currentTarget.dataset.section;
        if (section === 'upcoming') {
            this.isUpcomingOpen = !this.isUpcomingOpen;
        } else if (section === 'past') {
            this.isPastOpen = !this.isPastOpen;
        }
    }

    handleComposerClick(event) {
        event.stopPropagation();
    }

    handleNoop(event) {
        event.preventDefault();
    }
}
