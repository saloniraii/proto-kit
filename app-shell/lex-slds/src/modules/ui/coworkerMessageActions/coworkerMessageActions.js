import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-message-actions — the per-message action row under an agent
 * response, reproducing SentOS/ACC runtime_copilot_base/messageActions:
 * always-visible Like / Dislike / Copy icon buttons with tooltips. Labels
 * grounded in Copilot.* ("Like" / "Dislike" / "Copy").
 *
 * Prototype behavior: like/dislike toggle a local selected state; copy writes
 * the message text to the clipboard. No real feedback submission.
 *
 * @api text  the agent message text (for copy).
 */
export default class CoworkerMessageActions extends LightningElement {
    @api text = '';

    _vote = null; // 'up' | 'down' | null
    _copied = false;

    get likeClass() {
        return this._vote === 'up'
            ? 'msg-actions__btn msg-actions__btn_selected'
            : 'msg-actions__btn';
    }

    get dislikeClass() {
        return this._vote === 'down'
            ? 'msg-actions__btn msg-actions__btn_selected'
            : 'msg-actions__btn';
    }

    get copyIcon() {
        return this._copied ? 'utility:check' : 'utility:copy';
    }

    get copyAlt() {
        return this._copied ? 'Copied' : 'Copy';
    }

    handleLike() {
        this._vote = this._vote === 'up' ? null : 'up';
    }

    handleDislike() {
        this._vote = this._vote === 'down' ? null : 'down';
    }

    handleCopy() {
        const text = this.text || '';
        try {
            // navigator.clipboard may be unavailable in some contexts; guard it.
            if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(text);
            }
        } catch {
            /* clipboard unavailable in this context — non-fatal for the prototype */
        }
        this._copied = true;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this._copied = false;
        }, 1500);
    }
}
