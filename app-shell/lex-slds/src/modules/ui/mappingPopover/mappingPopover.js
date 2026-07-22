import { LightningElement, api } from 'lwc';

/**
 * Mapping-status popover — a warning-branded popover attached to the "Needs
 * Attention" mapping indicators in the Call Library's Related To column.
 *
 * Two variants, selected by `kind`:
 *   'needs-mapping' → trigger is the "Record Needs Mapping" badge; the card
 *                     explains no CRM record is mapped and offers "Map It".
 *   'uncertain'     → trigger is a 32x32 warning icon (the record link stays in
 *                     the table cell); the card asks whether the low-confidence
 *                     match is correct and offers "Change It" + "Looks Right".
 *
 * Opens on hover + keyboard focus; closes on mouseleave/focusout (with a grace
 * delay so the pointer can bridge the gap to the card), Esc, close button, and
 * outside click. CTA clicks dispatch a `mappingaction` event and close the card
 * — the buttons are not yet wired to real behavior.
 *
 * PORTAL: the card renders in this component's shadow but, while open, its DOM
 * node is moved to document.body. The table lives inside a scroll container
 * (.commonListContainer, overflow:auto) whose <tbody> carries a runtime
 * transform — that transform makes the tbody the containing block for any
 * position:fixed descendant, so a card left in place is both trapped and
 * clipped. Moving the node to <body> lets position:fixed resolve against the
 * viewport and escape the clip. This mirrors attendeePopover, which solves the
 * same problem for the Invitees/Participants column. Synthetic-shadow style
 * scoping is attribute-based on the node itself, so the card keeps its scoped
 * CSS after the move.
 */
export default class MappingPopover extends LightningElement {
    @api kind = 'needs-mapping';
    // Passed straight through on the dispatched CTA event so a future page
    // handler can identify which call the action applies to.
    @api callId;

    _isOpen = false;
    _graceDismissTimeout;
    _boundDocClick;
    _boundReposition;
    _boundCardEnter;
    _boundCardLeave;
    _boundCardKeydown;

    // Portal bookkeeping — where the card lived in the shadow before it was
    // moved to <body>, so we can put it back before LWC removes it.
    _portaledCard = null;
    _cardHome = null;
    _cardNextSibling = null;

    connectedCallback() {
        this._boundDocClick = (e) => this._handleDocumentClick(e);
        document.addEventListener('click', this._boundDocClick);
        this._boundReposition = () => this._positionCard();
        // Handlers wired onto the portaled card node (which, once in <body>, is
        // no longer a DOM descendant of the host, so the host's template-bound
        // mouseleave/focusout/keydown no longer see it).
        this._boundCardEnter = () => this._clearGraceDismiss();
        this._boundCardLeave = () => this._startGraceDismiss();
        this._boundCardKeydown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                this._close();
            }
        };
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._boundDocClick);
        this._removeRepositionListeners();
        this._clearGraceDismiss();
        // If the card is still portaled, return it home so LWC's teardown of
        // the host subtree removes it cleanly instead of hitting an orphan.
        this._unportalCard();
    }

    renderedCallback() {
        if (this._isOpen && !this._portaledCard) {
            this._portalCard();
        }
        if (this._isOpen && this._portaledCard) {
            this._positionCard();
        }
    }

    get isOpen() {
        return this._isOpen;
    }

    get isNeedsMapping() {
        return this.kind === 'needs-mapping';
    }

    get isUncertain() {
        return this.kind === 'uncertain';
    }

    // ---- Variant copy -----------------------------------------------------
    get heading() {
        return this.isUncertain
            ? 'Is this call mapped correctly?'
            : 'Record Needs Mapping';
    }

    get message() {
        return this.isUncertain
            ? "We weren't confident in this match. Select a different Account, Opportunity, or Lead, if needed."
            : "We couldn't find a good match to an Account, Opportunity, or Lead.";
    }

    get cardAriaLabel() {
        return this.heading;
    }

    // ---- Open / close lifecycle ------------------------------------------
    handleTriggerMouseEnter() {
        this._clearGraceDismiss();
        this._open();
    }

    handleTriggerFocusIn() {
        this._clearGraceDismiss();
        this._open();
    }

    handleHostMouseLeave() {
        this._startGraceDismiss();
    }

    handleHostFocusOut() {
        this._startGraceDismiss();
    }

    handleKeydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            this._close();
        }
    }

    handleClose(event) {
        event.stopPropagation();
        this._close();
    }

    // CTA stubs — dispatch the action for a future page handler, then close.
    // bubbles + composed so the event crosses the shadow boundary up to the
    // page. Not yet wired to real behavior.
    handleMap() {
        this._dispatchAction('map');
    }

    handleChange() {
        this._dispatchAction('change');
    }

    handleLooksRight() {
        this._dispatchAction('looks-right');
    }

    _dispatchAction(action) {
        this.dispatchEvent(
            new CustomEvent('mappingaction', {
                detail: { action, callId: this.callId },
                bubbles: true,
                composed: true
            })
        );
        this._close();
    }

    _handleDocumentClick(event) {
        if (!this._isOpen) return;
        const path = event.composedPath ? event.composedPath() : [];
        // Clicks inside the host (trigger) or inside the portaled card (now in
        // <body>, so not part of the host's path) must not dismiss.
        if (path.includes(this)) return;
        if (this._portaledCard && path.includes(this._portaledCard)) return;
        this._close();
    }

    _open() {
        if (this._isOpen) return;
        this._isOpen = true;
        // Keep the card pinned to its trigger as the page/table scrolls.
        // Capture=true so it also catches the inner .app-main scroll region.
        window.addEventListener('scroll', this._boundReposition, true);
        window.addEventListener('resize', this._boundReposition);
    }

    _close() {
        this._removeRepositionListeners();
        this._clearGraceDismiss();
        // Return the card to its shadow home BEFORE flipping _isOpen — that flip
        // schedules a re-render in which LWC removes the lwc:if subtree, and it
        // must find the node where it left it.
        this._unportalCard();
        this._isOpen = false;
    }

    _removeRepositionListeners() {
        window.removeEventListener('scroll', this._boundReposition, true);
        window.removeEventListener('resize', this._boundReposition);
    }

    _portalCard() {
        const card = this.template.querySelector('.c-mapping-card');
        if (!card) return;
        // Remember the exact slot so we can restore it before LWC removes it.
        this._cardHome = card.parentNode;
        this._cardNextSibling = card.nextSibling;
        document.body.appendChild(card);
        this._portaledCard = card;
        card.addEventListener('mouseenter', this._boundCardEnter);
        card.addEventListener('mouseleave', this._boundCardLeave);
        card.addEventListener('focusin', this._boundCardEnter);
        card.addEventListener('focusout', this._boundCardLeave);
        card.addEventListener('keydown', this._boundCardKeydown);
        this._positionCard();
    }

    _unportalCard() {
        const card = this._portaledCard;
        if (!card) return;
        card.removeEventListener('mouseenter', this._boundCardEnter);
        card.removeEventListener('mouseleave', this._boundCardLeave);
        card.removeEventListener('focusin', this._boundCardEnter);
        card.removeEventListener('focusout', this._boundCardLeave);
        card.removeEventListener('keydown', this._boundCardKeydown);
        if (this._cardHome) {
            this._cardHome.insertBefore(card, this._cardNextSibling);
        }
        this._portaledCard = null;
        this._cardHome = null;
        this._cardNextSibling = null;
    }

    _positionCard() {
        const trigger = this.template.querySelector('.c-mapping-trigger');
        const card = this._portaledCard;
        if (!trigger || !card) return;
        const rect = trigger.getBoundingClientRect();
        const cardW = card.offsetWidth || 320;
        const cardH = card.offsetHeight || 0;
        const GAP = 8; // spacing-2 gap between trigger and card
        // Use clientWidth/Height (excludes scrollbars) so we never place the
        // card such that it creates page overflow.
        const vw = document.documentElement.clientWidth;
        const vh = document.documentElement.clientHeight;

        // Horizontal: align the card's left edge with the trigger, but clamp so
        // the card stays fully on-screen.
        let left = Math.min(rect.left, vw - cardW - GAP);
        left = Math.max(GAP, left);

        // Vertical: open below the trigger; if it won't fit and there's room
        // above, flip above. Track which so the nubbin points the right way.
        let top = rect.bottom + GAP;
        let flippedAbove = false;
        if (top + cardH > vh - GAP && rect.top - GAP - cardH >= GAP) {
            top = rect.top - GAP - cardH;
            flippedAbove = true;
        }
        card.classList.toggle('c-mapping-card_above', flippedAbove);
        card.classList.toggle('c-mapping-card_below', !flippedAbove);

        card.style.left = `${left}px`;
        card.style.top = `${top}px`;

        // Dynamic nubbin: point it at the trigger's horizontal center. The
        // nubbin is drawn by a ::before whose `left` reads the --c-nubbin-left
        // custom property; clamp so the caret's base stays clear of the card's
        // rounded corners rather than overlapping them. The caret is centered
        // (translateX(-50%)) and 20px wide, so its base spans ±10px of
        // --c-nubbin-left; the inset is the 12px corner radius + the 10px
        // half-caret so the base never intrudes on the radius.
        const NUBBIN_INSET = 22;
        const triggerCenterX = rect.left + rect.width / 2;
        let nubbinLeft = triggerCenterX - left;
        nubbinLeft = Math.max(NUBBIN_INSET, Math.min(nubbinLeft, cardW - NUBBIN_INSET));
        card.style.setProperty('--c-nubbin-left', `${nubbinLeft}px`);

        // Safety net: if some ancestor ever re-establishes a containing block
        // (a transform/filter/contain), a fixed element lands offset from the
        // requested coordinates. Measure and correct by the delta; the offset
        // is a constant translation, so a single pass converges. In <body> the
        // delta is normally ~0.
        const landed = card.getBoundingClientRect();
        const deltaX = left - landed.left;
        const deltaY = top - landed.top;
        if (deltaX || deltaY) {
            card.style.left = `${left + deltaX}px`;
            card.style.top = `${top + deltaY}px`;
        }
    }

    _startGraceDismiss() {
        this._clearGraceDismiss();
        this._graceDismissTimeout = setTimeout(() => {
            this._close();
        }, 150);
    }

    _clearGraceDismiss() {
        if (this._graceDismissTimeout) {
            clearTimeout(this._graceDismissTimeout);
            this._graceDismissTimeout = null;
        }
    }
}
