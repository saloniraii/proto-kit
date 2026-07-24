import { LightningElement, api } from 'lwc';

/**
 * force-baseCard — production-lineage replacement for lightning-card.
 *
 * Mirrors the production force:baseCard contract (slot-based composition with
 * actionable mode + loading state) while staying drop-in compatible with the
 * lightning-card API surface (title, iconName, variant, default + title +
 * actions + footer slots).
 *
 * See plan section "force-baseCard" — Phase 5 of
 * /Users/sbutterfield/.claude/plans/you-need-to-start-sprightly-shell.md.
 *
 * @api title             - string title rendered in the card header.
 * @api iconName          - SLDS icon token (e.g. "standard:contact") shown in
 *                          the header media-figure.
 * @api variant           - "base" | "narrow" (kept for drop-in compatibility
 *                          with lightning-card; styling parity TBD in Phase 6).
 * @api headingLevel      - aria-level for the header h2; defaults to 2.
 * @api loading           - when true, render a brand spinner overlay above
 *                          the card body. Set true while mocking server
 *                          round-trips OR while a real backend call is in
 *                          flight. Default false.
 * @api loadingMinDurationMs - minimum visible duration of the spinner once
 *                             `loading` flips true → false. Used to enforce
 *                             "feels real" round-trip latency on otherwise
 *                             instant prototype data. Default 0 (no minimum).
 * @api loadingAltText    - alternative-text for the spinner (a11y).
 *
 * Slots: default (body), title (when no title string), actions (top-right),
 * footer (bottom).
 *
 * Events: none. Slot consumers wire their own handlers.
 */
export default class ForceBaseCard extends LightningElement {
    @api title;
    @api iconName;
    @api variant = 'base';
    @api headingLevel = 2;
    @api loadingAltText = 'Loading';

    _loading = false;
    _loadingMinDurationMs = 0;
    _loadingShownAt = null;
    _hideTimer = null;
    _internalLoading = false;

    @api
    get loading() {
        return this._loading;
    }
    set loading(value) {
        const next = Boolean(value);
        if (next === this._loading) return;
        this._loading = next;
        if (next) {
            this._loadingShownAt = Date.now();
            this._internalLoading = true;
            this._clearHideTimer();
        } else {
            this._scheduleHide();
        }
    }

    @api
    get loadingMinDurationMs() {
        return this._loadingMinDurationMs;
    }
    set loadingMinDurationMs(value) {
        const n = Number(value);
        this._loadingMinDurationMs = Number.isFinite(n) && n > 0 ? n : 0;
    }

    get showLoadingState() {
        return this._internalLoading;
    }

    get hasTitleString() {
        return typeof this.title === 'string' && this.title.length > 0;
    }

    get hasIcon() {
        return typeof this.iconName === 'string' && this.iconName.length > 0;
    }

    /**
     * Always render the header structure — production force:baseCard.cmp
     * does the same. Conditional rendering based on slot.assignedElements()
     * has a chicken-and-egg problem: the slot stays empty until the header
     * mounts, so a getter-based check incorrectly reports "no slot content"
     * on first paint and the header never renders.
     *
     * If consumers want a header-less card, they can omit title/iconName
     * and pass nothing into the title/actions slots; the header will render
     * but be visually empty.
     */
    get hasHeader() {
        return true;
    }

    get hasTitleSlot() {
        return this._slotHasNodes('title');
    }
    get hasActionsSlot() {
        return this._slotHasNodes('actions');
    }
    get hasFooter() {
        return this._hasFooter;
    }

    _hasFooter = true;
    _hasTitleSlotNodes = false;
    _hasActionsSlotNodes = false;

    get headingAriaLevel() {
        const n = Number(this.headingLevel);
        return Number.isInteger(n) && n >= 1 && n <= 6 ? String(n) : '2';
    }

    get ariaLabel() {
        return this.hasTitleString ? this.title : null;
    }

    get rootClass() {
        const base = 'slds-card slds-card_boundary force-baseCard';
        const v = this.variant === 'narrow' ? ' slds-card_narrow' : '';
        return base + v;
    }

    renderedCallback() {
        // Mirror the LBC pattern: hide footer when no slotted content.
        const footerSlot = this.template.querySelector('slot[name="footer"]');
        if (footerSlot) {
            this._hasFooter = footerSlot.assignedElements().length !== 0;
        }
    }

    disconnectedCallback() {
        this._clearHideTimer();
    }

    _slotHasNodes(name) {
        if (!this.template) return false;
        const slot = this.template.querySelector(`slot[name="${name}"]`);
        if (!slot) return false;
        return slot.assignedElements().length > 0;
    }

    _scheduleHide() {
        const min = this._loadingMinDurationMs;
        if (min <= 0 || !this._loadingShownAt) {
            this._internalLoading = false;
            this._loadingShownAt = null;
            return;
        }
        const elapsed = Date.now() - this._loadingShownAt;
        const remaining = Math.max(0, min - elapsed);
        if (remaining === 0) {
            this._internalLoading = false;
            this._loadingShownAt = null;
            return;
        }
        this._clearHideTimer();
        this._hideTimer = setTimeout(() => {
            this._internalLoading = false;
            this._loadingShownAt = null;
            this._hideTimer = null;
        }, remaining);
    }

    _clearHideTimer() {
        if (this._hideTimer) {
            clearTimeout(this._hideTimer);
            this._hideTimer = null;
        }
    }
}
