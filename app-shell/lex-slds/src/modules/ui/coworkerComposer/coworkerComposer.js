import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-composer — the chat input box, reproducing SentOS chatInput +
 * chatInputTextarea + connectedSourcesList (verbatim source extraction):
 *  - rounded box, borderless textarea ("Ask a follow-up question..."),
 *    circular send button that flips to blue when there's text.
 *  - footer row: Connected data sources (icon chips) · GenAI disclaimer ·
 *    Share feedback.
 *  - optional recommended quick-reply chips above the box.
 *
 * @api recommendations [{ id, label, value, iconName }] quick-reply chips.
 * @api loadingRecommendations  show the "Gathering recommendations…" state.
 * @api disabled  freeze input while the agent is responding.
 * @api placeholder  defaults to the SentOS placeholder.
 * @api connectedSources [{ apiName, label, iconName }] footer source chips.
 * @api bare  drop the composer's own white surface fill + top padding. The
 *            surface fill is correct for the sticky chat-well composer (it
 *            occludes messages scrolling behind it), but wrong on the Ask-home
 *            landing, where the composer floats over the page gradient — SentOS
 *            chatLandingPage's .chat-input has no background (262-patch verified).
 *
 * Emits: 'send' { value, isRecommendation }, 'feedback'.
 */
export default class CoworkerComposer extends LightningElement {
    @api recommendations = [];
    @api loadingRecommendations = false;
    @api disabled = false;
    // SentOS Sentos_ResultsPage.ChatInputPlaceholder
    @api placeholder = 'Ask a follow-up question...';
    @api connectedSources = [];
    @api bare = false;

    get rootClass() {
        return this.bare ? 'composer composer_bare' : 'composer';
    }

    // SentOS Sentos_ResultsPage.GenerativeAIDisclaimer
    disclaimer = 'Generative AI can produce inaccurate responses. Review responses carefully.';

    _hasText = false;

    get hasRecommendations() {
        return Array.isArray(this.recommendations) && this.recommendations.length > 0;
    }

    get hasConnectedSources() {
        return Array.isArray(this.connectedSources) && this.connectedSources.length > 0;
    }

    get sendDisabled() {
        return this.disabled || !this._hasText;
    }

    /** Send button flips to the active (blue) treatment once there's text. */
    get sendButtonClass() {
        return this._hasText && !this.disabled
            ? 'composer__send composer__send_active'
            : 'composer__send';
    }

    get textareaDisabled() {
        return this.disabled;
    }

    handleInput(event) {
        this._hasText = !!event.target.value.trim();
    }

    handleKeydown(event) {
        // Enter sends; Shift+Enter newline.
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this._sendFromTextarea();
        }
    }

    handleSendClick() {
        this._sendFromTextarea();
    }

    handleChip(event) {
        const value = event.currentTarget.dataset.value;
        this._emit(value, true);
    }

    handleFeedback() {
        this.dispatchEvent(new CustomEvent('feedback', { bubbles: true, composed: true }));
    }

    handleManageConnections() {
        this.dispatchEvent(new CustomEvent('manageconnections', { bubbles: true, composed: true }));
    }

    _sendFromTextarea() {
        const ta = this.refs?.textarea;
        const value = ta ? ta.value : '';
        if (this._emit(value, false) && ta) {
            // Clear imperatively — a native <textarea> holds its value as a DOM
            // property the user mutated, so resetting a tracked field won't
            // reliably clear it. SentOS clears its lwc:ref textarea the same way.
            ta.value = '';
            this._hasText = false;
        }
    }

    _emit(value, isRecommendation) {
        const v = (value || '').trim();
        if (!v || this.disabled) return false;
        this.dispatchEvent(new CustomEvent('send', {
            detail: { value: v, isRecommendation },
            bubbles: true,
            composed: true,
        }));
        return true;
    }
}
