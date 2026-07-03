import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-wrap-card — the completion / wrap-up beat that closes the
 * onboarding-in-Coworker story. It recaps everything the user accomplished,
 * then offers a grid of "what next" re-entry cards so the session loops back
 * into the surface rather than dead-ending.
 *
 * Two surfaces, one card:
 *   1. Accomplishments recap — a headline + a checklist of the steps the user
 *      completed. Each item renders a green utility:success check (they're all
 *      done by the time this beat shows), reinforcing the "you did it all" tone.
 *   2. What-next grid — the same ⚡ nested-card idiom as coworkerGoalCard (accent
 *      disc + bold title + muted description, selectable), laid out 2-up wide /
 *      1-up narrow like coworkerViewport's .coworker-intake__goals. Selecting a
 *      card emits a bubbling+composed 'wrapselect' the viewport listens for to
 *      re-enter the chosen flow.
 *
 * @api headline  string — recap lead-in ("You've done it all. Here's everything…").
 * @api recap     [{ label, done }] — the accomplishment checklist (all done=true here).
 * @api prompt    string — the re-entry question ("What would you like to do next?").
 * @api options   [{ id, title, description, iconName }] — the what-next cards.
 * Emits (bubbles+composed): 'wrapselect' { id }.
 */
export default class CoworkerWrapCard extends LightningElement {
    @api headline = '';
    @api prompt = '';

    _recap = [];
    _options = [];

    @api
    get recap() {
        return this._recap;
    }
    set recap(val) {
        this._recap = Array.isArray(val) ? val : [];
    }

    @api
    get options() {
        return this._options;
    }
    set options(val) {
        this._options = Array.isArray(val) ? val : [];
    }

    handleSelect(event) {
        const { id } = event.currentTarget.dataset;
        this.dispatchEvent(new CustomEvent('wrapselect', {
            detail: { id },
            bubbles: true,
            composed: true,
        }));
    }

    handleKeydown(event) {
        // Enter/Space activate the option card (it carries a button role).
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleSelect(event);
        }
    }
}
