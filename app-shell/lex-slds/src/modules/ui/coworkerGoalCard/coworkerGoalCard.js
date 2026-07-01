import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-goal-card — one selectable "goal" card in the onboarding intake
 * (beat 1). Reproduces the canonical Get-Started-Initiative Figma component
 * `⚡ Nested card` (node 15240:98338), which Code Connect maps to
 * `lightning-card`: an object-icon disc + bold title + description, selectable.
 *
 * Grounding (vault 12-onboarding-intake-figma-spec + 13-onboarding-primitives-
 * grounding): the intake's goal options ("Help me set up my org" / "Show me
 * around" / "Not sure") render as this nested-card idiom, NOT plain buttons.
 * A nested card is a Card composition (icon + Text + optional Button) — squarely
 * inside the HXL Desktop block allowlist, so this is NATIVE-HXL, not a badged
 * extension. Selection drives an agent re-render (Buttons+re-render pattern),
 * the GA-stable choice over BETA form-input tiles.
 *
 * Tokens from the Figma (get_variable_defs): accent-1 #066afe (icon disc +
 * hover border), on-surface-3 #001e5b (title navy), radius-border-3 12px.
 *
 * @api goalId    the goal identifier emitted on select.
 * @api iconName  the object/utility icon inside the disc (e.g. utility:sales_path).
 * @api title     the card title ("Help me Set Up").
 * @api description  the supporting copy.
 * Emits: 'goalselect' { goalId }.
 */
export default class CoworkerGoalCard extends LightningElement {
    @api goalId;
    @api iconName = 'utility:agent_astro';
    @api title = '';
    @api description = '';

    handleSelect() {
        this.dispatchEvent(new CustomEvent('goalselect', {
            detail: { goalId: this.goalId },
            bubbles: true,
            composed: true,
        }));
    }

    handleKeydown(event) {
        // Enter/Space activate the card (it's a button role).
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleSelect();
        }
    }
}
