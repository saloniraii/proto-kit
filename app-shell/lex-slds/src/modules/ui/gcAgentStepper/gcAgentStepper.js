import { LightningElement, api } from 'lwc';

/**
 * Vertical progress stepper for the Agent Configuration flow.
 *
 * Matches the reference (Figma / gc-channels-revised): three visual states
 * per step — complete (filled circle + white check), active (empty ring
 * with brand-blue outline), and pending (small gray dot). Rows are
 * connected by a thin vertical line. Emits `stepchange` with the clicked
 * step id.
 *
 * @api pretitle    - Small overline label ("Agent Configuration")
 * @api title       - Bold headline ("Buyer Engagement Agent")
 * @api steps       - Array of `{ id, label }` in order
 * @api activeStep  - id of the currently-active step
 * @api completed   - Optional array of step ids treated as complete (renders
 *                    the checkmark). If omitted, everything before the active
 *                    step is treated as complete.
 */
export default class GcAgentStepper extends LightningElement {
    @api pretitle = 'Agent Configuration';
    @api title = 'Buyer Engagement Agent';
    @api steps = [];
    @api activeStep;
    @api completed;
    @api collapsed = false;

    get items() {
        const completedSet = new Set(
            Array.isArray(this.completed) ? this.completed : this._inferCompleted()
        );
        return this.steps.map((s, i) => {
            const isActive = s.id === this.activeStep;
            const isComplete = completedSet.has(s.id) && !isActive;
            const state = isActive ? 'active' : isComplete ? 'complete' : 'pending';
            const stepClass = [
                'gc-stepper__step',
                `gc-stepper__step_${state}`,
                isActive ? 'gc-stepper__step_current' : '',
            ].filter(Boolean).join(' ');
            return {
                ...s,
                state,
                isActive,
                isComplete,
                isPending: state === 'pending',
                isLast: i === this.steps.length - 1,
                stepClass,
                titleAttr: s.label,
            };
        });
    }

    get rootClass() {
        return this.collapsed ? 'gc-stepper gc-stepper_collapsed' : 'gc-stepper';
    }

    get collapseIcon() { return this.collapsed ? 'utility:forward' : 'utility:back'; }
    get collapseLabel() { return this.collapsed ? 'Expand' : 'Collapse'; }
    get collapseAria() { return this.collapsed ? 'Expand navigation' : 'Collapse navigation'; }
    get homeAria() { return this.collapsed ? 'Home' : ''; }

    _inferCompleted() {
        const idx = this.steps.findIndex((s) => s.id === this.activeStep);
        if (idx <= 0) return [];
        return this.steps.slice(0, idx).map((s) => s.id);
    }

    handleSelect(event) {
        const stepId = event.currentTarget.dataset.id;
        if (!stepId || stepId === this.activeStep) return;
        this.dispatchEvent(new CustomEvent('stepchange', {
            detail: { stepId },
        }));
    }

    handleHome() {
        this.dispatchEvent(new CustomEvent('home'));
    }

    handleCollapse() {
        this.dispatchEvent(new CustomEvent('collapse'));
    }
}
