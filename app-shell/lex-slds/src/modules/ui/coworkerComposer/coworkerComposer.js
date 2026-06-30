import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-composer — the fixed-bottom composer (SentOS chatInput,
 * codesearch §2c, §7-5). A textarea + send, an optional row of recommended
 * quick-reply chips, and a GenAI disclaimer footer. Reproduces the
 * "RecommendationsLoading" state (§8.8) and disables input while the agent
 * responds.
 *
 * @api recommendations [{ id, label, value, iconName }] quick-reply chips.
 * @api loadingRecommendations  show the sparkle "thinking of suggestions" state.
 * @api disabled  freeze input while the agent is responding (§8.5 gating).
 * @api placeholder
 *
 * Emits: 'send' { value, isRecommendation }.
 */
export default class CoworkerComposer extends LightningElement {
    @api recommendations = [];
    @api loadingRecommendations = false;
    @api disabled = false;
    @api placeholder = 'Message Agentforce…';

    value = '';

    get hasRecommendations() {
        return Array.isArray(this.recommendations) && this.recommendations.length > 0;
    }

    get sendDisabled() {
        return this.disabled || !this.value.trim();
    }

    get textareaDisabled() {
        return this.disabled;
    }

    handleInput(event) {
        this.value = event.target.value;
    }

    handleKeydown(event) {
        // Enter sends; Shift+Enter newline (prior-prototype §2 PromptWell).
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this._send(this.value, false);
        }
    }

    handleSendClick() {
        this._send(this.value, false);
    }

    handleChip(event) {
        const value = event.currentTarget.dataset.value;
        this._send(value, true);
    }

    _send(value, isRecommendation) {
        const v = (value || '').trim();
        if (!v || this.disabled) return;
        this.dispatchEvent(new CustomEvent('send', {
            detail: { value: v, isRecommendation },
            bubbles: true,
            composed: true,
        }));
        this.value = '';
    }
}
