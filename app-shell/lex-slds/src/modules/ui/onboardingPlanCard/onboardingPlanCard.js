import { LightningElement, api } from 'lwc';

/**
 * ui-onboarding-plan-card — the journey/plan card, rendered as a SentOS-native
 * collapsible first-turn (03 §8.1: NOT pinned top-chrome). Shows the step
 * counter "{n} of {N}", circular step nodes (complete/current/future/skipped)
 * with dashed connectors, and a fold to a one-line summary. Derived state —
 * single source is onboardingEngine.getPlanModel().
 *
 * @api plan { steps:[{id,label,badge,status}], completeCount, total }
 * @api collapsed  fold to one-line ("Step n of N · <active label>").
 */
export default class OnboardingPlanCard extends LightningElement {
    _plan = { steps: [], completeCount: 0, total: 0 };
    @api collapsed = false;
    // When true, show the momentary post-step controls (offered right after a
    // step completes and the plan re-streams in; withdrawn once the user
    // proceeds). Two actions: "Change the plan" (emits `changeplan`) and the
    // primary "Continue" (emits `continueplan`) — the plan card is the single
    // place to decide, so there is no stray advance button on the payoff above.
    @api editable = false;
    // Label for the primary continue button (e.g. "On to Step 2"); defaults sane.
    @api continueLabel = 'Continue';

    @api
    get plan() {
        return this._plan;
    }
    set plan(val) {
        this._plan = val || { steps: [], completeCount: 0, total: 0 };
    }

    get counterText() {
        return `${this._plan.completeCount} of ${this._plan.total} steps complete`;
    }

    get foldText() {
        const active = this._plan.steps.find((s) => s.status === 'in_progress')
            || this._plan.steps.find((s) => s.status === 'not_started');
        const idx = active ? this._plan.steps.indexOf(active) + 1 : this._plan.total;
        const label = active ? active.label : 'All steps complete';
        return `Step ${idx} of ${this._plan.total} · ${label}`;
    }

    get toggleLabel() {
        return this.collapsed ? 'Show plan' : 'Hide plan';
    }

    /** For aria-expanded on the toggle (state is stored as `collapsed`). */
    get expanded() {
        return !this.collapsed;
    }

    /** Step view-models with node-state classes + connector flags. */
    get displaySteps() {
        const steps = this._plan.steps || [];
        return steps.map((s, i) => {
            const isLast = i === steps.length - 1;
            const done = s.status === 'complete';
            const skipped = s.status === 'skipped';
            const current = s.status === 'in_progress';
            return {
                id: s.id,
                label: s.label,
                badge: s.badge,
                number: i + 1,
                isLast,
                nodeClass: done
                    ? 'plan-node plan-node_done'
                    : skipped
                      ? 'plan-node plan-node_skipped'
                      : current
                        ? 'plan-node plan-node_current'
                        : 'plan-node plan-node_future',
                connectorClass: isLast ? 'plan-connector plan-connector_hidden' : 'plan-connector',
                showCheck: done,
                showSkip: skipped,
                showNumber: !done && !skipped,
                labelClass: done || skipped
                    ? 'plan-step__label plan-step__label_done'
                    : current
                      ? 'plan-step__label plan-step__label_current'
                      : 'plan-step__label',
            };
        });
    }

    handleToggle() {
        this.collapsed = !this.collapsed;
    }

    handleChangePlan() {
        this.dispatchEvent(new CustomEvent('changeplan', { bubbles: true, composed: true }));
    }

    handleContinue() {
        this.dispatchEvent(new CustomEvent('continueplan', { bubbles: true, composed: true }));
    }
}
