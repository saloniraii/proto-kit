import { LightningElement, api, track } from 'lwc';

const BRIEFS = {
    'Ava Bennett': {
        themes: [
            { id: 't1', label: 'Warm Callback' },
            { id: 't2', label: 'CFO Mandate' },
            { id: 't3', label: 'ICP Fit' }
        ],
        whyNow: [
            {
                id: 'w1',
                segments: [
                    { text: 'Ava Bennett', token: true },
                    { text: ' called in 3 weeks ago about financial close automation — warm callback opportunity.' }
                ]
            },
            {
                id: 'w2',
                segments: [
                    { text: 'CFO mandated a ' },
                    { text: '50% reduction in close time', token: true },
                    { text: ' this quarter — urgency is real.' }
                ]
            },
            {
                id: 'w3',
                segments: [
                    { text: 'Finance Director at a ' },
                    { text: '200–500 headcount mid-market', token: true },
                    { text: ' company — strong ICP fit.' }
                ]
            }
        ],
        sources: [
            { id: 's1', label: 'S', title: 'Salesforce', style: 'background: #0070d2; color: #ffffff;' },
            { id: 's2', label: 'Z', title: 'ZoomInfo', style: 'background: #ea4335; color: #ffffff;' }
        ]
    },
    'Susan Chang': {
        themes: [
            { id: 't1', label: 'Async Preference' },
            { id: 't2', label: 'Budget Unlock' },
            { id: 't3', label: 'Team Scaling' }
        ],
        whyNow: [
            {
                id: 'w1',
                segments: [
                    { text: 'Susan Chang', token: true },
                    { text: ' declined two calendar invites — prefers async. Approach via email or LinkedIn.' }
                ]
            },
            {
                id: 'w2',
                segments: [
                    { text: 'Previous CFO sponsorship stalled during close cycle; ' },
                    { text: 'budget unlocks Q1', token: true },
                    { text: ' — timing is now favorable.' }
                ]
            },
            {
                id: 'w3',
                segments: [
                    { text: 'Team is scaling rapidly — ' },
                    { text: '40+ engineers hired', token: true },
                    { text: ' in the last two quarters, signaling investment capacity.' }
                ]
            }
        ],
        sources: [
            { id: 's1', label: 'Li', title: 'LinkedIn', style: 'background: #0a66c2; color: #ffffff;' },
            { id: 's2', label: 'Z', title: 'ZoomInfo', style: 'background: #ea4335; color: #ffffff;' }
        ]
    },
    'Orion Chiu': {
        themes: [
            { id: 't1', label: 'Re-Engagement' },
            { id: 't2', label: 'Capex Shift' },
            { id: 't3', label: 'SAP Ecosystem' }
        ],
        whyNow: [
            {
                id: 'w1',
                segments: [
                    { text: 'Orion Chiu', token: true },
                    { text: ' paused evaluation 3 months ago citing SAP TRM integration cost — re-engage window now open.' }
                ]
            },
            {
                id: 'w2',
                segments: [
                    { text: 'Kenton just announced a ' },
                    { text: 'capex reprioritization', token: true },
                    { text: ' on Q3 earnings — potential budget reallocation.' }
                ]
            },
            {
                id: 'w3',
                segments: [
                    { text: 'Procurement is risk-averse but ' },
                    { text: 'opened 3 of last 5 emails', token: true },
                    { text: ' — interest remains.' }
                ]
            }
        ],
        sources: [
            { id: 's1', label: 'B', title: 'Bloomberg', style: 'background: #000000; color: #ffffff;' },
            { id: 's2', label: 'N', title: 'News', style: 'background: #16804e; color: #ffffff;' }
        ]
    },
    'Peter Parker': {
        themes: [
            { id: 't1', label: 'Explicit Ask' },
            { id: 't2', label: 'Recent Funding' },
            { id: 't3', label: 'New Hire' }
        ],
        whyNow: [
            {
                id: 'w1',
                segments: [
                    { text: 'Peter Parker', token: true },
                    { text: ' publicly asked his network for treasury tech recommendations ' },
                    { text: '1 week ago', token: true },
                    { text: ' — active evaluation underway.' }
                ]
            },
            {
                id: 'w2',
                segments: [
                    { text: 'AeroGrid secured a ' },
                    { text: '$40M Series D', token: true },
                    { text: ' in June — treasury budget now unlocked.' }
                ]
            },
            {
                id: 'w3',
                segments: [
                    { text: 'Recently promoted to Financial Director — standing up a new finance ops team and setting tooling stack.' }
                ]
            }
        ],
        sources: [
            { id: 's1', label: 'Li', title: 'LinkedIn', style: 'background: #0a66c2; color: #ffffff;' },
            { id: 's2', label: 'B', title: 'Bloomberg', style: 'background: #000000; color: #ffffff;' }
        ]
    },
    'Jacob Webster': {
        themes: [
            { id: 't1', label: 'Expansion Event' },
            { id: 't2', label: 'Multi-Stakeholder' },
            { id: 't3', label: 'Strong Fundamentals' }
        ],
        whyNow: [
            {
                id: 'w1',
                segments: [
                    { text: 'Jacob Webster', token: true },
                    { text: ' at ' },
                    { text: 'Forest Trail', token: true },
                    { text: ' is expanding into Texas; regional team standing up this quarter.' }
                ]
            },
            {
                id: 'w2',
                segments: [
                    { text: 'Jacob requested a stakeholder map on the last call — ' },
                    { text: 'strong evaluation signal', token: true },
                    { text: '.' }
                ]
            },
            {
                id: 'w3',
                segments: [
                    { text: 'EBITDA margin expanded ' },
                    { text: '220bps YoY', token: true },
                    { text: ' — strong fundamentals supporting investment.' }
                ]
            }
        ],
        sources: [
            { id: 's1', label: 'Li', title: 'LinkedIn', style: 'background: #0a66c2; color: #ffffff;' },
            { id: 's2', label: 'N', title: 'News', style: 'background: #16804e; color: #ffffff;' }
        ]
    }
};

const DEFAULT_BRIEF = {
    themes: [{ id: 't0', label: 'Select a prospect' }],
    whyNow: [
        { id: 'w0', segments: [{ text: 'Select a prospect from the priority list to see their signal brief.' }] }
    ],
    sources: []
};

export default class FigmaSignalBriefV7 extends LightningElement {
    @api selection = null;
    @api latestActivity = null;
    @track isExpanded = true;

    handleToggle() {
        this.isExpanded = !this.isExpanded;
    }

    get chevronIcon() {
        return this.isExpanded ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get brief() {
        const name = this.selection?.name;
        return (name && BRIEFS[name]) || DEFAULT_BRIEF;
    }

    get themes() {
        return this.brief.themes;
    }

    get whyNowPoints() {
        return this.brief.whyNow.map((pt) => ({
            ...pt,
            segments: pt.segments.map((s, i) => ({
                key: `${pt.id}-${i}`,
                text: s.text,
                className: s.token ? 'token' : 'plain'
            }))
        }));
    }

    get sources() {
        return this.brief.sources;
    }

    get hasSources() {
        return this.brief.sources.length > 0;
    }

    get hasLatestActivity() {
        return !!this.latestActivity && this.latestActivityPoints.length > 0;
    }

    get latestActivityPoints() {
        return this.latestActivity?.points || [];
    }
}
