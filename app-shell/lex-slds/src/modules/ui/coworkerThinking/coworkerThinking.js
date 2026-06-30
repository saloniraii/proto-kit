import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-thinking — the streaming "thinking steps" surface. Reproduces
 * SentOS thinkingSteps (codesearch §4f): a "Show thinking" toggle, a live
 * status label, and a checklist of steps that tick complete as they stream.
 *
 * Renders in TWO modes to make the Predictable Execution Boundary VISIBLE
 * (03 §8.2):
 *  - variant 'planning'  → probabilistic LLM idiom (sparkles, muse-like).
 *  - variant 'execution' → bounded "setup skill" run, grounded in SentOS tool-use
 *                          (toolMessage): tool icon, skill name, bordered
 *                          container that reads as machine, not muse. (The
 *                          deterministic side of the Predictable Execution
 *                          Boundary — a real Agentforce setup skill, executed
 *                          headlessly via A4S.)
 *
 * @api variant   'planning' | 'execution'
 * @api label     the live status line ("Looking at your org…")
 * @api skillName the skill being executed (execution variant only)
 * @api steps     [{ label, done, active }] — the viewport advances done/active.
 * @api expanded  whether the checklist is shown.
 */
export default class CoworkerThinking extends LightningElement {
    @api variant = 'planning';
    @api label = '';
    @api skillName;
    _steps = [];
    @api expanded = false;

    @api
    get steps() {
        return this._steps;
    }
    set steps(val) {
        this._steps = Array.isArray(val) ? val : [];
    }

    get isExecution() {
        return this.variant === 'execution';
    }

    get rootClass() {
        return this.isExecution
            ? 'coworker-thinking coworker-thinking_execution'
            : 'coworker-thinking coworker-thinking_planning';
    }

    get headerIcon() {
        return this.isExecution ? 'utility:ai_search' : 'utility:sparkles';
    }

    get toggleLabel() {
        return this.expanded ? 'Hide thinking' : 'Show thinking';
    }

    get displaySteps() {
        return this._steps.map((s, i) => ({
            key: `ts-${i}`,
            label: s.label,
            done: !!s.done,
            active: !!s.active,
            itemClass: s.done
                ? 'coworker-thinking__step coworker-thinking__step_done'
                : s.active
                  ? 'coworker-thinking__step coworker-thinking__step_active'
                  : 'coworker-thinking__step',
            iconName: s.done ? 'utility:check' : s.active ? 'utility:spinner' : 'utility:routing_offline',
        }));
    }

    handleToggle() {
        this.expanded = !this.expanded;
    }
}
