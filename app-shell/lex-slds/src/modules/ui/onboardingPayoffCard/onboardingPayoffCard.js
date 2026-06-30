import { LightningElement, api } from 'lwc';

/**
 * ui-onboarding-payoff-card — the inline "result" artifact posted after a
 * headless skill executes (03 §3.3-3.4; prior-prototype §5.5 payoff views). The
 * A4S-returned artifact rendered as a conversational card. Polymorphic by
 * payoff.type: 'activity-timeline' | 'call-summary' | 'pipeline' | 'team'.
 *
 * Carries a faithful source/citation line (real Coworker cites sources — §8.8).
 *
 * @api payoff { type, title, message, items?|summary?|stages?|members? }
 */
export default class OnboardingPayoffCard extends LightningElement {
    _payoff = {};

    @api
    get payoff() {
        return this._payoff;
    }
    set payoff(val) {
        this._payoff = val || {};
    }

    get type() {
        return this._payoff.type;
    }

    get isTimeline() {
        return this.type === 'activity-timeline';
    }
    get isCallSummary() {
        return this.type === 'call-summary';
    }
    get isPipeline() {
        return this.type === 'pipeline';
    }
    get isTeam() {
        return this.type === 'team';
    }

    get items() {
        return this._payoff.items || [];
    }

    get summary() {
        return this._payoff.summary || null;
    }

    get nextSteps() {
        return (this.summary && this.summary.nextSteps) || [];
    }

    get mentions() {
        return (this.summary && this.summary.mentions) || [];
    }

    get stages() {
        return (this._payoff.stages || []).map((label, i) => ({ key: `st-${i}`, label }));
    }

    get members() {
        return (this._payoff.members || []).map((m, i) => ({
            key: `mem-${i}`,
            name: m.name,
            role: m.role,
        }));
    }
}
