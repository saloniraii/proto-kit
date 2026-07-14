import { LightningElement, api, wire } from 'lwc';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import PRIORITY_CHANNEL from '@salesforce/messageChannel/PrioritySelection__c';

// Narrative briefs per prospect. Tokens (names/companies/entities we want
// visually highlighted) are wrapped inline in the rendered bullets via
// simple markers so the seller can scan scrubbed-blue pieces quickly.
const BRIEFS = {
    'Ava Bennett': {
        filters: [
            { id: 'past', label: 'Past Engagement', active: true },
            { id: 'intent', label: 'Surging Intent' },
            { id: 'growth', label: 'Finance Team Growth' }
        ],
        bullets: [
            {
                id: 'b1',
                segments: [
                    { text: 'Ava Bennett', token: true },
                    { text: ' at ' },
                    { text: 'Cirrus', token: true },
                    { text: ' had ' },
                    { text: '1 email thread', token: true },
                    { text: ' with Acme.' }
                ]
            },
            {
                id: 'b2',
                segments: [
                    { text: 'They were previously involved in discussions with Acme several months ago, along with other stakeholders, about addressing ' },
                    { text: 'Cirrus\u2019', token: true },
                    { text: ' data challenges.' }
                ]
            },
            { id: 'b3', segments: [{ text: 'These challenges included slow reporting, data silos, and manual processes.' }] },
            { id: 'b4', segments: [{ text: 'While Acme proposed solutions like real-time dashboards, automated data integration, and self-service analytics, the deal did not progress due to budget constraints and limited resources.' }] },
            {
                id: 'b5',
                segments: [
                    { text: 'Ava Bennett', token: true },
                    { text: ' highlighted these challenges and constraints during their interaction.' }
                ]
            }
        ],
        sources: [
            { id: 'src1', label: 'LinkedIn', color: '#0a66c2', initials: 'Li' },
            { id: 'src2', label: 'Bloomberg', color: '#000000', initials: 'B' },
            { id: 'src3', label: 'News', color: '#16804e', initials: 'N' },
            { id: 'src4', label: 'Google', color: '#ea4335', initials: 'G' }
        ]
    },
    'Susan Chang': {
        filters: [
            { id: 'past', label: 'Past Engagement', active: true },
            { id: 'intent', label: 'Async Preference' },
            { id: 'growth', label: 'Team Scaling' }
        ],
        bullets: [
            {
                id: 'b1',
                segments: [
                    { text: 'Susan Chang', token: true },
                    { text: ' at ' },
                    { text: 'Connected Innovations', token: true },
                    { text: ' has engaged on 3 asynchronous channels with us.' }
                ]
            },
            { id: 'b2', segments: [{ text: 'She declined two calendar invites and prefers async updates.' }] },
            { id: 'b3', segments: [{ text: 'Previous CFO sponsorship stalled during a close cycle \u2014 budget locked until Q1.' }] },
            {
                id: 'b4',
                segments: [
                    { text: 'Team is scaling rapidly \u2014 ' },
                    { text: '40+ engineers hired', token: true },
                    { text: ' in the last two quarters.' }
                ]
            }
        ],
        sources: [
            { id: 'src1', label: 'LinkedIn', color: '#0a66c2', initials: 'Li' },
            { id: 'src3', label: 'News', color: '#16804e', initials: 'N' },
            { id: 'src4', label: 'Google', color: '#ea4335', initials: 'G' }
        ]
    },
    'Orion Chiu': {
        filters: [
            { id: 'past', label: 'Paused Evaluation' },
            { id: 'intent', label: 'Intent Rebuilding', active: true },
            { id: 'growth', label: 'SAP Ecosystem' }
        ],
        script: [
            'Open by referencing Kenton\u2019s Q3 capex reprioritization \u2014 congratulate the strategic shift.',
            'Acknowledge the SAP TRM integration concern that paused things last time.',
            'Reframe: show how peers handled a phased swap without a full-stack rip-and-replace.',
            'Close with a specific next step \u2014 offer to send a 2-page integration scoping doc.'
        ],
        bullets: [
            {
                id: 'b1',
                segments: [
                    { text: 'Orion Chiu', token: true },
                    { text: ' at ' },
                    { text: 'Kenton Energy', token: true },
                    { text: ' paused his previous evaluation 3 months ago citing integration cost with SAP TRM.' }
                ]
            },
            { id: 'b2', segments: [{ text: 'Kenton\u2019s procurement team is risk-averse on SaaS swaps, but opened 3 of our last 5 emails.' }] },
            {
                id: 'b3',
                segments: [
                    { text: 'Kenton just announced ' },
                    { text: 'capex reprioritization', token: true },
                    { text: ' on its Q3 earnings \u2014 potential opening for a reframe.' }
                ]
            }
        ],
        sources: [
            { id: 'src2', label: 'Bloomberg', color: '#000000', initials: 'B' },
            { id: 'src3', label: 'News', color: '#16804e', initials: 'N' },
            { id: 'src4', label: 'Google', color: '#ea4335', initials: 'G' }
        ]
    },
    'Peter Parker': {
        filters: [
            { id: 'intent', label: 'Explicit Ask', active: true },
            { id: 'growth', label: 'Team Build-Out' },
            { id: 'news', label: 'Recent Funding' }
        ],
        bullets: [
            {
                id: 'b1',
                segments: [
                    { text: 'Peter Parker', token: true },
                    { text: ' at ' },
                    { text: 'AeroGrid', token: true },
                    { text: ' publicly asked his network for treasury tech recommendations 1 week ago.' }
                ]
            },
            { id: 'b2', segments: [{ text: 'He was recently promoted to Financial Director and is standing up a new finance ops team.' }] },
            {
                id: 'b3',
                segments: [
                    { text: 'AeroGrid secured a ' },
                    { text: '$40M Series D', token: true },
                    { text: ' in June \u2014 treasury budget unlocked.' }
                ]
            }
        ],
        sources: [
            { id: 'src1', label: 'LinkedIn', color: '#0a66c2', initials: 'Li' },
            { id: 'src2', label: 'Bloomberg', color: '#000000', initials: 'B' },
            { id: 'src4', label: 'Google', color: '#ea4335', initials: 'G' }
        ]
    },
    'Jacob Webster': {
        filters: [
            { id: 'expansion', label: 'Expansion Event', active: true },
            { id: 'stakeholder', label: 'Multi-Stakeholder' },
            { id: 'timing', label: 'Regional Standup' }
        ],
        script: [
            'Lead with congrats on the Texas regional standup \u2014 reference the recent announcement.',
            'Callback Jacob\u2019s request for a stakeholder map; offer to walk through the draft.',
            'Anchor on the 220bps EBITDA expansion \u2014 position finance tooling as leverage.',
            'Ask who else on the regional leadership team should be in a 30-min working session.'
        ],
        bullets: [
            {
                id: 'b1',
                segments: [
                    { text: 'Jacob Webster', token: true },
                    { text: ' at ' },
                    { text: 'Forest Trail', token: true },
                    { text: ' is expanding into Texas; regional team is being stood up this quarter.' }
                ]
            },
            { id: 'b2', segments: [{ text: 'Multiple finance stakeholders; no single decision owner yet.' }] },
            { id: 'b3', segments: [{ text: 'Jacob requested a stakeholder map from us on the last call \u2014 signal of evaluation seriousness.' }] },
            {
                id: 'b4',
                segments: [
                    { text: 'Forest Trail EBITDA margin expanded ' },
                    { text: '220bps YoY', token: true },
                    { text: ' \u2014 strong fundamentals supporting the expansion.' }
                ]
            }
        ],
        sources: [
            { id: 'src1', label: 'LinkedIn', color: '#0a66c2', initials: 'Li' },
            { id: 'src3', label: 'News', color: '#16804e', initials: 'N' },
            { id: 'src4', label: 'Google', color: '#ea4335', initials: 'G' }
        ]
    }
};

const DEFAULT_BRIEF = {
    filters: [{ id: 'default', label: 'No signals yet', active: true }],
    bullets: [
        { id: 'd1', segments: [{ text: 'Select a prospect from the priority list to see their outreach brief.' }] }
    ],
    sources: []
};

export default class FigmaOutreachBriefV3 extends LightningElement {
    @wire(MessageContext) messageContext;
    @api version = 1;
    _subscription = null;

    _selection = null;

    get isVersion2() {
        const v = Number(this.version);
        return v === 2 || v === 3 || v === 4;
    }

    get briefCardClass() {
        return this.isVersion2 ? 'brief-card brief-card-v2' : 'brief-card';
    }

    @api
    get selection() {
        return this._selection;
    }
    set selection(value) {
        this._selection = value;
    }

    renderedCallback() {
        if (!this._subscription && this.messageContext) {
            this._subscription = subscribe(this.messageContext, PRIORITY_CHANNEL, (msg) => {
                this._selection = msg;
            });
        }
    }

    disconnectedCallback() {
        if (this._subscription) {
            unsubscribe(this._subscription);
            this._subscription = null;
        }
    }

    get brief() {
        const name = this._selection?.name;
        return (name && BRIEFS[name]) || DEFAULT_BRIEF;
    }

    get filters() {
        return this.brief.filters.map((f) => ({
            ...f,
            className: 'pill'
        }));
    }

    get bullets() {
        return this.brief.bullets.map((b) => ({
            ...b,
            segments: b.segments.map((s, i) => ({
                key: `${b.id}-${i}`,
                text: s.text,
                className: s.token ? 'token' : 'plain'
            }))
        }));
    }

    get sources() {
        return this.brief.sources.map((s) => ({
            ...s,
            styleAttr: `background: ${s.color};`
        }));
    }

    get hasSources() {
        return this.brief.sources.length > 0;
    }

    get isCallStep() {
        return this._selection?.actionChannel === 'Call';
    }

    get showScript() {
        return this.isCallStep && Array.isArray(this.brief.script) && this.brief.script.length > 0;
    }

    get scriptItems() {
        if (!this.showScript) return [];
        return this.brief.script.map((text, i) => ({ id: `script-${i}`, text }));
    }

    get bulletsHeading() {
        return this.isCallStep ? 'Key context' : 'Why now';
    }
}