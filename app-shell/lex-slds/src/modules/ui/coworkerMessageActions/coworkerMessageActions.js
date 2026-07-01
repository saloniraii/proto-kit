import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-message-actions — the per-message action row under an agent
 * response, reproducing SentOS/ACC runtime_copilot_base/messageActions
 * (grounded p4/262-patch): Like / Dislike (a role="radiogroup" pair) + Copy
 * (outside the group). Labels grounded in Copilot.* ("Like"/"Dislike"/"Copy").
 *
 * DISLIKE behavior is the load-bearing fidelity point: it does NOT open a
 * separate modal. It flips the SAME button into an INLINE POPOVER anchored
 * below the row (shipped popoverPlacement 'block-end'), containing five reason
 * checkboxes (Inaccurate / Incomplete / Biased[value=harmful] / Inappropriate /
 * Other), a free-text textarea, and a Cancel / brand Submit footer. Submit is
 * disabled until at least one checkbox is selected OR the textarea is non-empty
 * (shipped isSubmitDisabled = tags.length===0 && text.trim()===''). Like submits
 * immediately with no popover; thumbs are mutually exclusive. Copy dispatches a
 * bubbling 'valuecopy' (as shipped) and also writes the clipboard locally so the
 * prototype's copy actually works.
 *
 * @api text  the agent message text (for copy).
 */
const FEEDBACK_REASONS = [
    { value: 'inaccurate', label: 'Inaccurate' },
    { value: 'incomplete', label: 'Incomplete' },
    { value: 'harmful', label: 'Biased' },
    { value: 'inappropriate', label: 'Inappropriate' },
    { value: 'other', label: 'Other' },
];

export default class CoworkerMessageActions extends LightningElement {
    @api text = '';

    _vote = null; // 'up' | 'down' | null
    _copied = false;
    _popoverOpen = false;
    _tags = [];
    _feedbackText = '';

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

    get showPopover() {
        return this._popoverOpen;
    }

    /** Submit enabled once ≥1 reason is checked OR the textarea has content. */
    get isSubmitDisabled() {
        return this._tags.length === 0 && this._feedbackText.trim().length === 0;
    }

    /** Reason rows with their live checked state for the template. */
    get displayReasons() {
        return FEEDBACK_REASONS.map((r) => ({
            value: r.value,
            label: r.label,
            checked: this._tags.includes(r.value),
        }));
    }

    handleLike() {
        // Toggle off if already liked; otherwise like + close any open popover.
        this._vote = this._vote === 'up' ? null : 'up';
        this._popoverOpen = false;
        // (Prototype: no real feedback transport — Like is fire-and-forget.)
    }

    handleDislike() {
        if (this._vote === 'down') {
            // Second click un-selects and dismisses the popover.
            this._vote = null;
            this._popoverOpen = false;
            return;
        }
        this._vote = 'down';
        this._popoverOpen = true;
    }

    handleReasonChange(event) {
        const value = event.target.dataset.value;
        if (event.target.checked) {
            if (!this._tags.includes(value)) this._tags = [...this._tags, value];
        } else {
            this._tags = this._tags.filter((t) => t !== value);
        }
    }

    handleFeedbackTextChange(event) {
        this._feedbackText = event.target.value;
    }

    handleClosePopover() {
        // Cancel/X dismisses and clears the in-flight dislike (nothing submitted).
        this._popoverOpen = false;
        this._vote = null;
        this._tags = [];
        this._feedbackText = '';
    }

    handleSubmitFeedback() {
        if (this.isSubmitDisabled) return;
        // Shipped routes USER_THUMBS_DOWN_DETAILS through chatBroker; the prototype
        // emits a bubbling event and keeps the dislike selected as confirmation.
        this.dispatchEvent(new CustomEvent('feedbackdetails', {
            detail: { vote: 'down', tags: [...this._tags], text: this._feedbackText },
            bubbles: true,
            composed: true,
        }));
        this._popoverOpen = false;
        this._tags = [];
        this._feedbackText = '';
    }

    handleCopy() {
        const text = this.text || '';
        // Shipped fires 'valuecopy' and lets the shell write the clipboard; we
        // emit it too, but also write locally so copy works in the prototype.
        this.dispatchEvent(new CustomEvent('valuecopy', {
            detail: { text },
            bubbles: true,
            composed: true,
        }));
        try {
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
