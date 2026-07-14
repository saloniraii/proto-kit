import { LightningElement, api, wire } from 'lwc';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import PRIORITY_CHANNEL from '@salesforce/messageChannel/PrioritySelection__c';

const CHANNEL_TO_BADGE = {
    Email: { className: 'work-header-badge-email', label: 'Email Step' },
    Call: { className: 'work-header-badge-call', label: 'Call Step' },
    LinkedIn: { className: 'work-header-badge-linkedin', label: 'LinkedIn Step' },
    SMS: { className: 'work-header-badge-sms', label: 'Message Step' }
};

const MOCK_ANSWERS = {
    'Ava Bennett': [
        { match: /tech\s*stack|tools|platform|software/i, answer: 'Cirrus runs on NetSuite for ERP and Workday for HCM. Treasury is on manual spreadsheets — they recently evaluated Kyriba but declined on integration cost.' },
        { match: /pricing|budget|cost|contract/i, answer: 'Mid-cap FinServ; treasury software budgets in this segment typically land $120K–$280K ARR. Cirrus last signed SaaS contracts in Q4 FY.' },
        { match: /champion|buyer|decision|stakeholder/i, answer: 'Ava is likely the technical champion. Economic buyer is Robert Lin (CFO). Blocker risk: Priya Shah (Dev Ops) has historically resisted platform swaps.' }
    ],
    'Susan Chang': [
        { match: /tech\s*stack|tools|platform/i, answer: 'Connected Innovations uses Oracle Fusion + Adaptive Planning. No current treasury tooling — all manual.' }
    ],
    'Orion Chiu': [
        { match: /tech\s*stack|tools|platform/i, answer: 'Kenton Energy runs SAP S/4HANA. Treasury is on SAP TRM — tight integration, high switching cost.' }
    ]
};

const GENERIC_ANSWERS = [
    "Here's what I know: this prospect is a finance buyer, mid-market, with recent signals around treasury automation.",
    'Based on similar accounts in your book, expect a 6–8 week evaluation with a 2–3 person buying committee.',
    'Try narrowing your question — e.g., "tech stack", "pricing", or "decision makers".'
];

let entrySeed = 0;
function nextId() {
    entrySeed += 1;
    return `q${entrySeed}`;
}

export default class FigmaWorkHeaderV2 extends LightningElement {
    @wire(MessageContext) messageContext;
    @api version = 1;
    _subscription = null;
    _selection = null;

    queryInput = '';
    queryHistory = [];
    isGenerating = false;

    get isVersion2() {
        const v = Number(this.version);
        return v === 2 || v === 3 || v === 4;
    }

    get workHeaderClass() {
        return this.isVersion2 ? 'work-header work-header-v2' : 'work-header';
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

    get hasSelection() {
        return !!(this._selection && this._selection.name);
    }

    get leadName() {
        return this._selection?.name || 'Select a lead';
    }

    get engagementLabel() {
        if (!this.hasSelection) return 'No engagement selected';
        const ch = this._selection?.actionChannel;
        return (ch && CHANNEL_TO_BADGE[ch]?.label) || 'Outreach';
    }

    get actionIcon() {
        return this._selection?.actionIcon || 'utility:send';
    }

    get iconBadgeClass() {
        if (!this.hasSelection) return 'work-header-badge work-header-badge-empty';
        const ch = this._selection?.actionChannel;
        const variant = (ch && CHANNEL_TO_BADGE[ch]?.className) || 'work-header-badge-email';
        return `work-header-badge ${variant}`;
    }

    get titleSubline() {
        if (!this.hasSelection) return '';
        const { title, company } = this._selection;
        return [title, company].filter(Boolean).join(' · ');
    }

    get hasCadence() {
        // V2 hides the cadence breadcrumb above the contact name for a simpler header.
        if (this.isVersion2) return false;
        return !!this._selection?.cadence;
    }

    get cadenceCrumb() {
        const c = this._selection?.cadence;
        if (!c) return '';
        if (c.recurring) return `Recurring send · ${c.name}`;
        if (!c.step || !c.totalSteps) return c.name || '';
        return `Step ${c.step} of ${c.totalSteps} · ${c.name}`;
    }

    get isLastStep() {
        return !!this._selection?.cadence?.isLastStep;
    }

    get sourceLabel() {
        const src = this._selection?.source;
        if (!src) return '';
        return src.charAt(0).toUpperCase() + src.slice(1);
    }

    get sourcePillClass() {
        return this._selection?.source === 'inbound'
            ? 'wh-source-pill wh-source-pill-inbound'
            : 'wh-source-pill';
    }

    get showSourcePill() {
        return !!this._selection?.source;
    }

    get metaItems() {
        if (!this.hasSelection) return [];
        const m = this._selection?.meta || {};
        const items = [];
        if (m.industry || m.companySize) {
            const biz = [m.industry, m.companySize].filter(Boolean).join(' · ');
            items.push({ id: 'biz', icon: 'utility:company', text: biz, variant: 'plain' });
        }
        if (m.location) {
            items.push({ id: 'loc', icon: 'utility:location', text: m.location, variant: 'plain' });
        }
        if (m.localTime) {
            const time = m.timezone ? `${m.localTime} ${m.timezone}` : m.localTime;
            items.push({ id: 'time', icon: 'utility:clock', text: time, variant: 'badge' });
        }
        return items.map((it) => ({
            ...it,
            className: it.variant === 'badge' ? 'wh-meta-item wh-meta-item-badge' : 'wh-meta-item'
        }));
    }

    get hasMeta() {
        return this.metaItems.length > 0;
    }

    get researchPlaceholder() {
        const name = this._selection?.name;
        return name ? `Ask about ${name}…` : 'Ask about the selected prospect…';
    }

    get hasHistory() {
        return this.queryHistory.length > 0;
    }

    handleResearchInput(event) {
        this.queryInput = event.target.value;
    }

    handleResearchKey(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.handleResearchSend();
        }
    }

    handleResearchSend() {
        const prompt = (this.queryInput || '').trim();
        if (!prompt || this.isGenerating) return;

        const answer = this.lookupAnswer(prompt);
        this.queryInput = '';
        this.isGenerating = true;

        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.queryHistory = [
                {
                    id: nextId(),
                    prompt,
                    answer,
                    prospect: this._selection?.name || 'the selected prospect',
                    timestamp: 'just now'
                },
                ...this.queryHistory
            ];
            this.isGenerating = false;
        }, 600);
    }

    handleResearchClear() {
        this.queryHistory = [];
    }

    lookupAnswer(prompt) {
        const name = this._selection?.name;
        const bank = name ? MOCK_ANSWERS[name] || [] : [];
        for (const entry of bank) {
            if (entry.match.test(prompt)) return entry.answer;
        }
        return GENERIC_ANSWERS[this.queryHistory.length % GENERIC_ANSWERS.length];
    }
}