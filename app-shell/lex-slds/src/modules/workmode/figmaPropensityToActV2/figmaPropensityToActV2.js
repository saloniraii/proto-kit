import { LightningElement, api, wire } from 'lwc';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import PRIORITY_CHANNEL from '@salesforce/messageChannel/PrioritySelection__c';

const RUBRIC = [
    { id: 'r1', kind: 'intent',     points: 40, label: 'Inbound form / demo request' },
    { id: 'r2', kind: 'engagement', points: 35, label: 'Reply on any channel' },
    { id: 'r3', kind: 'intent',     points: 25, label: 'Pricing / docs page visit' },
    { id: 'r4', kind: 'fit',        points: 15, label: 'Job change into buying role' },
    { id: 'r5', kind: 'fit',        points: 12, label: 'Funding / exec change' },
    { id: 'r6', kind: 'engagement', points: 10, label: 'Email opened recently' },
    { id: 'r7', kind: 'fit',        points:  8, label: 'ICP fit match' },
    { id: 'r8', kind: 'fit',        points:  5, label: 'Champion in account' }
];

function decorateSignal(s) {
    const sign = s.points >= 0 ? '+' : '−';
    return {
        ...s,
        pointsLabel: `${sign}${Math.abs(s.points)}`,
        pillClass: `signal-pill signal-pill-${s.kind}`,
        rowClass: `signal-row signal-row-${s.kind}`
    };
}

function scoreBand(score) {
    if (score >= 90) return 'hot';
    if (score >= 75) return 'warm';
    return 'neutral';
}

const COLLAPSED_COUNT = 3;

export default class FigmaPropensityToActV2 extends LightningElement {
    @wire(MessageContext) messageContext;
    @api version = 1;
    _subscription = null;
    _selection = null;
    isExpanded = false;

    get isVersion2() {
        const v = Number(this.version);
        return v === 2 || v === 3 || v === 4;
    }

    get propCardClass() {
        return this.isVersion2 ? 'prop-card prop-card-v2' : 'prop-card';
    }

    @api
    get selection() {
        return this._selection;
    }
    set selection(value) {
        this._selection = value;
        this.isExpanded = false;
    }

    renderedCallback() {
        if (!this._subscription && this.messageContext) {
            this._subscription = subscribe(this.messageContext, PRIORITY_CHANNEL, (msg) => {
                this._selection = msg;
                this.isExpanded = false;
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
        return !!(this._selection && Array.isArray(this._selection.signals) && this._selection.signals.length > 0);
    }

    get leadName() {
        return this._selection?.name || '';
    }

    get score() {
        return this._selection?.score ?? null;
    }

    get scoreClass() {
        const band = this._selection?.scoreBand || scoreBand(this.score || 0);
        return `prop-score prop-score-${band}`;
    }

    get decoratedSignals() {
        if (!this.hasSelection) return [];
        const all = this._selection.signals.map(decorateSignal);
        return this.isExpanded ? all : all.slice(0, COLLAPSED_COUNT);
    }

    get hiddenSignalCount() {
        if (!this.hasSelection) return 0;
        return Math.max(0, this._selection.signals.length - COLLAPSED_COUNT);
    }

    get canToggle() {
        return this.hiddenSignalCount > 0;
    }

    get toggleLabel() {
        return this.isExpanded ? 'Show less' : `Show ${this.hiddenSignalCount} more`;
    }

    get decoratedRubric() {
        return RUBRIC.map(decorateSignal);
    }

    handleToggle() {
        this.isExpanded = !this.isExpanded;
    }
}