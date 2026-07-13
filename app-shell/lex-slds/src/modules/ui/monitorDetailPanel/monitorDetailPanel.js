import { LightningElement, api } from 'lwc';
import AgentFeedbackModal from 'ui/agentFeedbackModal';

// Static per-record enrichment — signal score, fit, activity summary,
// timeline. Keyed by record id so each row in the Monitor datatable gets
// its own detail view. Falls back to a generic profile when no entry exists.
const DETAIL_DATA = {
    'be-001': {
        signalScore: 'Hot 🔥',
        fit: 'A+ 🚀',
        intentTags: ['Past Engagement', 'Surging Intent'],
        summaryItems: [
            { key: 's1', text: 'Rhea Patel at Acme Industries had 1 email thread with us.' },
            { key: 's2', text: 'They were previously involved in discussions several months ago, along with other stakeholders, about addressing data challenges.' },
            { key: 's3', text: 'Challenges included slow reporting, data silos, and manual processes.' },
            { key: 's4', text: 'While we proposed real-time dashboards and automated integration, the deal stalled on budget constraints.' },
            { key: 's5', text: 'Rhea highlighted these constraints during their interaction.' }
        ],
        sourceChips: [
            { key: 'sc1', label: 'D', chipClass: 'mdp-source-chip mdp-source-chip_blue' },
            { key: 'sc2', label: 'Z', chipClass: 'mdp-source-chip mdp-source-chip_red' },
            { key: 'sc3', label: '●', chipClass: 'mdp-source-chip mdp-source-chip_dark' },
            { key: 'sc4', label: 'G', chipClass: 'mdp-source-chip mdp-source-chip_google' }
        ],
        activityCards: [
            {
                key: 'ac1', type: 'email', iconName: 'utility:email', iconClass: 'mdp-act-icon mdp-act-icon_email',
                channel: 'Email', score: '43%',
                subject: 'Rhea, Let\'s Explore a Partnership with Acme Industries!',
                from: 'agent@salesforce.com', to: 'rhea.patel@acmeindustries.com',
                paragraphs: [
                    'Hi Rhea,',
                    'We\'re excited about the potential to collaborate with Acme Industries on your data modernization goals. We believe our real-time analytics platform could directly address the reporting delays and data silos your team has been navigating.',
                    'As your dedicated Digital Agent, I\'m here to understand how we can support your goals and enhance your team\'s capabilities.',
                    'Could we schedule a time to discuss how Salesforce can assist Acme Industries? We look forward to your response.'
                ],
                footer: 'Sent by Salesforce Agentforce Digital Agent.\nTo opt out of future emails, reply \'Opt out.\''
            },
            {
                key: 'ac2', type: 'email', iconName: 'utility:email', iconClass: 'mdp-act-icon mdp-act-icon_email',
                channel: 'Email', score: '67%',
                subject: 'Re: Sharing Product Catalogue',
                from: 'rhea.patel@acmeindustries.com', to: 'agent@salesforce.com',
                paragraphs: [
                    'Hi,',
                    'Thanks for sending over the catalogue. We\'ve reviewed the platform capabilities and they look promising for what we need.',
                    'Can we set up a call to walk through pricing and implementation timelines?',
                    'Best, Rhea'
                ],
                footer: null
            },
            {
                key: 'ac3', type: 'call', iconName: 'utility:call', iconClass: 'mdp-act-icon mdp-act-icon_call',
                channel: 'Call', score: null,
                subject: 'Introduction Call — 28 min',
                from: 'Monica Ray (AE)', to: 'Rhea Patel',
                paragraphs: [
                    'Discussed data modernization challenges and current stack limitations.',
                    'Rhea confirmed budget review is scheduled for Q3. Interested in a pilot on the analytics module.',
                    'Follow-up: send pricing deck and schedule technical deep-dive.'
                ],
                footer: 'Logged by Buyer Engagement Agent · 09/28'
            }
        ]
    },
    'be-002': {
        signalScore: 'Warm',
        fit: 'B',
        intentTags: ['Recent Activity'],
        summaryItems: [
            { key: 's1', text: 'Marcus Lee at Northwind Logistics was referred through a partner channel.' },
            { key: 's2', text: 'Previously engaged on logistics automation and route optimization topics.' },
            { key: 's3', text: 'Current conversation blocked — rep escalation pending.' }
        ],
        sourceChips: [
            { key: 'sc1', label: 'D', chipClass: 'mdp-source-chip mdp-source-chip_blue' },
            { key: 'sc2', label: 'G', chipClass: 'mdp-source-chip mdp-source-chip_google' }
        ],
        activityCards: [
            {
                key: 'ac1', type: 'email', iconName: 'utility:email', iconClass: 'mdp-act-icon mdp-act-icon_email',
                channel: 'Email', score: '51%',
                subject: 'Re: Logistics Automation Proposal',
                from: 'marcus.lee@northwindlogistics.com', to: 'agent@salesforce.com',
                paragraphs: [
                    'Hi,',
                    'Thanks for reaching out. We\'ve been evaluating a few vendors for our route optimization project — Salesforce is definitely on our shortlist.',
                    'Happy to reconnect this week if you have availability Thursday afternoon.',
                    '— Marcus'
                ],
                footer: null
            },
            {
                key: 'ac2', type: 'call', iconName: 'utility:call', iconClass: 'mdp-act-icon mdp-act-icon_call',
                channel: 'Call', score: null,
                subject: 'Discovery Call — 22 min',
                from: 'Priya Shah (AE)', to: 'Marcus Lee',
                paragraphs: [
                    'Explored logistics automation use case and current pain points with carrier integrations.',
                    'Marcus mentioned a Q3 procurement window. Decision involves 3 stakeholders.',
                    'Next step: send ROI calculator and schedule demo with technical team.'
                ],
                footer: 'Logged by Buyer Engagement Agent · 09/30'
            }
        ]
    }
};

const FALLBACK_DETAIL = {
    signalScore: 'Active',
    fit: '—',
    intentTags: ['Engaged'],
    summaryItems: [
        { key: 's1', text: 'Contact is currently being managed by the Buyer Engagement Agent.' },
        { key: 's2', text: 'No prior activity summary available.' }
    ],
    sourceChips: [
        { key: 'sc1', label: 'D', chipClass: 'mdp-source-chip mdp-source-chip_blue' }
    ],
    activityCards: [
        {
            key: 'ac1', type: 'email', iconName: 'utility:email', iconClass: 'mdp-act-icon mdp-act-icon_email',
            channel: 'Email', score: null,
            subject: 'Initial Outreach',
            from: 'agent@salesforce.com', to: 'contact@example.com',
            paragraphs: ['Agent sent an initial outreach email on your behalf.'],
            footer: 'Sent by Salesforce Agentforce Digital Agent.'
        }
    ]
};

const SIGNAL_SCORE_CLASS = {
    'Hot 🔥': 'slds-badge slds-theme_error mdp-badge',
    'Warm':   'slds-badge slds-theme_warning mdp-badge',
    'Active': 'slds-badge slds-theme_success mdp-badge'
};

const FIT_CLASS = {
    'A+ 🚀': 'slds-badge slds-theme_success mdp-badge',
    'A':     'slds-badge slds-theme_success mdp-badge',
    'B':     'slds-badge slds-theme_warning mdp-badge'
};

export default class MonitorDetailPanel extends LightningElement {
    @api rowData = null;

    _activeTab = 'overview';
    _activityIndex = 0;
    // keyed by card key: 'up' | 'down' | null
    _cardRatings = {};

    get record() {
        if (!this.rowData) return { name: '', signalScore: '—', fit: '—', intentTags: [], summaryItems: [], sourceChips: [], timelineItems: [] };
        const detail = DETAIL_DATA[this.rowData.id] || FALLBACK_DETAIL;
        return { ...this.rowData, ...detail };
    }

    get isOverviewActive() {
        return this._activeTab === 'overview';
    }
    get isAgentActivityActive() {
        return this._activeTab === 'agent-activity';
    }
    get overviewTabClass() {
        return `slds-tabs_default__item${this._activeTab === 'overview' ? ' slds-is-active' : ''}`;
    }
    get agentActivityTabClass() {
        return `slds-tabs_default__item${this._activeTab === 'agent-activity' ? ' slds-is-active' : ''}`;
    }
    get overviewTabIndex() {
        return this._activeTab === 'overview' ? '0' : '-1';
    }
    get agentActivityTabIndex() {
        return this._activeTab === 'agent-activity' ? '0' : '-1';
    }

    get signalScoreBadgeClass() {
        return SIGNAL_SCORE_CLASS[this.record.signalScore] || 'slds-badge slds-badge_lightest mdp-badge';
    }
    get fitBadgeClass() {
        return FIT_CLASS[this.record.fit] || 'slds-badge slds-badge_lightest mdp-badge';
    }

    get activityCards() {
        return this.record.activityCards || [];
    }
    get activityCard() {
        const cards = this.activityCards;
        const idx = Math.max(0, Math.min(this._activityIndex, cards.length - 1));
        const card = cards[idx];
        if (!card) return null;
        const rating = this._cardRatings[card.key] || null;
        return {
            ...card,
            paragraphItems: (card.paragraphs || []).map((p, i) => ({ key: `p${i}`, text: p })),
            footerLines: card.footer ? card.footer.split('\n').map((l, i) => ({ key: `f${i}`, text: l })) : [],
            hasFooter: !!card.footer,
            hasScore: !!card.score,
            countLabel: `${idx + 1} of ${cards.length}`,
            thumbsUpClass: `slds-button slds-button_icon mdp-thumb-btn${rating === 'up' ? ' mdp-thumb-btn_active-up' : ''}`,
            thumbsDownClass: `slds-button slds-button_icon mdp-thumb-btn${rating === 'down' ? ' mdp-thumb-btn_active-down' : ''}`
        };
    }
    get isPrevDisabled() {
        return this._activityIndex <= 0;
    }
    get isNextDisabled() {
        return this._activityIndex >= this.activityCards.length - 1;
    }

    handleTabOverview() {
        this._activeTab = 'overview';
        this._activityIndex = 0;
    }
    handleTabAgentActivity() {
        this._activeTab = 'agent-activity';
        this._activityIndex = 0;
    }
    handleActivityPrev() {
        if (this._activityIndex > 0) this._activityIndex -= 1;
    }
    handleActivityNext() {
        if (this._activityIndex < this.activityCards.length - 1) this._activityIndex += 1;
    }

    handleThumbsUp() {
        const card = this.activityCards[this._activityIndex];
        if (!card) return;
        const prev = this._cardRatings[card.key];
        this._cardRatings = { ...this._cardRatings, [card.key]: prev === 'up' ? null : 'up' };
    }

    async handleThumbsDown() {
        const card = this.activityCards[this._activityIndex];
        if (!card) return;
        const agentResponse = (card.paragraphs || []).join(' ');
        const result = await AgentFeedbackModal.open({
            size: 'medium',
            label: 'Agent Response Feedback',
            agentResponse
        });
        if (result) {
            this._cardRatings = { ...this._cardRatings, [card.key]: 'down' };
        }
    }
}
