import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-diagnostic — one question of the structured onboarding diagnostic
 * (beat 2). Renders the question prompt, a "Question N of 5" progress line, and
 * the answer options as selectable rows (the nested-card idiom, consistent with
 * ui-coworker-goal-card).
 *
 * Grounding (vault 11 reference flow + vault 13 primitives): the diagnostic is a
 * largely-deterministic branching interview; the Agent Script engine (shipping)
 * captures each answer into a variable and branches later questions on earlier
 * answers. Here options are rendered as HXL-native Buttons/cards (GA-stable over
 * BETA form-input tiles) and selection drives an agent re-render to the next
 * question.
 *
 * @api question  { id, key, prompt, stepNumber, total, options[] } from
 *                data/coworkerOnboarding.getDiagnosticQuestion.
 * Emits: 'answer' { key, value, label }.
 */
export default class CoworkerDiagnostic extends LightningElement {
    _question = {};

    @api
    get question() {
        return this._question;
    }
    set question(val) {
        this._question = val || {};
    }

    get prompt() {
        return this._question.prompt;
    }

    get options() {
        return this._question.options || [];
    }

    /** "Question 2 of 5" — the diagnostic progress line. */
    get progressLabel() {
        if (!this._question.total) return '';
        return `Question ${this._question.stepNumber} of ${this._question.total}`;
    }

    handleSelect(event) {
        const value = event.currentTarget.dataset.value;
        const opt = this.options.find((o) => o.value === value);
        this.dispatchEvent(new CustomEvent('answer', {
            detail: { key: this._question.key, value, label: opt ? opt.label : value },
            bubbles: true,
            composed: true,
        }));
    }
}
