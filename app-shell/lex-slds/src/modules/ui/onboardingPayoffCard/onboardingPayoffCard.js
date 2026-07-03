import { LightningElement, api } from 'lwc';

/**
 * ui-onboarding-payoff-card — the inline "result" artifact posted after a
 * headless skill executes (03 §3.3-3.4; prior-prototype §5.5 payoff views). The
 * A4S-returned artifact rendered as a conversational card. Polymorphic by
 * payoff.type: 'activity-timeline' | 'call-summary' | 'pipeline' | 'team' |
 * 'glossary' | 'demo-recap' | 'coachmark-checklist' | 'agenda'.
 *
 * Carries a faithful source/citation line (real Coworker cites sources — §8.8).
 *
 * The four onboarding-step payoff types ('glossary', 'demo-recap',
 * 'coachmark-checklist', 'agenda') each end with an "advance" button that emits
 * a bubbling+composed `payoffadvance` event so the host viewport can move the
 * onboarding to the next step.
 *
 * @api payoff { type, title, message,
 *   items?|summary?|stages?|members?|terms?|points?|meetings? }
 */
const TICK_INTERVAL_MS = 450;

export default class OnboardingPayoffCard extends LightningElement {
    _payoff = {};

    // coachmark-checklist tick state: how many items have ticked to "done".
    _tickedCount = 0;
    _ticking = false;
    _tickTimers = [];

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
    get isGlossary() {
        return this.type === 'glossary';
    }
    get isDemoRecap() {
        return this.type === 'demo-recap';
    }
    get isCoachmarkChecklist() {
        return this.type === 'coachmark-checklist';
    }
    get isAgenda() {
        return this.type === 'agenda';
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

    // -- glossary --------------------------------------------------------
    get terms() {
        return (this._payoff.terms || []).map((t, i) => ({
            key: `term-${i}`,
            term: t.term,
            definition: t.definition,
            iconName: t.iconName,
        }));
    }

    // -- demo-recap ------------------------------------------------------
    get points() {
        return (this._payoff.points || []).map((p, i) => ({ key: `pt-${i}`, text: p }));
    }

    // -- coachmark-checklist ---------------------------------------------
    // Each row carries its own done-state so the template needs no per-item
    // index math; a row is done once the tick counter has passed it.
    get checklistItems() {
        return (this._payoff.items || []).map((label, i) => {
            const done = i < this._tickedCount;
            return {
                key: `chk-${i}`,
                label,
                done,
                iconName: done ? 'utility:check' : 'utility:record',
                rowClass: done
                    ? 'payoff-check__row payoff-check__row_done'
                    : 'payoff-check__row',
            };
        });
    }

    get allTicked() {
        const total = (this._payoff.items || []).length;
        return total > 0 && this._tickedCount >= total;
    }

    // -- agenda ----------------------------------------------------------
    get meetings() {
        return (this._payoff.meetings || []).map((m, i) => ({
            key: `mtg-${i}`,
            title: m.title,
            time: m.time,
            badge: m.badge,
            note: m.note,
        }));
    }

    get advanceLabel() {
        return this._payoff.advanceLabel;
    }

    // When true, the payoff's own advance button is suppressed because the
    // re-streamed plan card owns the continue action (single decision point).
    @api hideAdvance = false;

    /** Show an advance button when the payoff has a label AND it isn't suppressed. */
    get hasAdvance() {
        return !!this._payoff.advanceLabel && !this.hideAdvance;
    }

    /**
     * Attribution line — data-driven, NOT hardcoded. Only genuine setup-execution
     * payoffs carry a `source` (e.g. EAC, team-provision); learn/tour payoffs
     * (glossary/demo-recap/coachmark) have none, so no misleading "executed in
     * your org" stamp. See plays.js payoff.source.
     */
    get sourceLine() {
        return this._payoff.source || '';
    }

    // Kick off the checklist auto-tick once the coachmark type has rendered.
    // renderedCallback fires on every re-render (including the ones our own
    // timers trigger), so the _ticking guard ensures we only schedule once.
    renderedCallback() {
        if (!this.isCoachmarkChecklist || this._ticking) {
            return;
        }
        this._ticking = true;

        const total = (this._payoff.items || []).length;
        const reduceMotion =
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduceMotion) {
            this._tickedCount = total;
            return;
        }

        for (let i = 1; i <= total; i += 1) {
            const timer = setTimeout(() => {
                this._tickedCount = i;
            }, TICK_INTERVAL_MS * i);
            this._tickTimers.push(timer);
        }
    }

    disconnectedCallback() {
        this._tickTimers.forEach((t) => clearTimeout(t));
        this._tickTimers = [];
    }

    // Advance affordance shared by all four onboarding-step payoff types.
    handleAdvance() {
        this.dispatchEvent(
            new CustomEvent('payoffadvance', { bubbles: true, composed: true })
        );
    }
}
