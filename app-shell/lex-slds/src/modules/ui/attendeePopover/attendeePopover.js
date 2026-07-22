import { LightningElement, api } from 'lwc';
import { navigate } from '../../../router';

/**
 * Attendee popover — inline trigger text with a hover/focus popover showing
 * internal and external attendees grouped by section.
 *
 * Opens on hover + keyboard focus; closes on mouseleave/focusout (with grace
 * delay), Esc, close button click, and outside click.
 *
 * PORTAL: the card is rendered in this component's shadow but, while open, its
 * DOM node is moved to document.body. The table lives inside a scroll container
 * (.commonListContainer, overflow:auto) whose <tbody> carries a runtime
 * transform — that transform makes the tbody the containing block for any
 * position:fixed descendant, so a card left in place is both trapped and
 * clipped. Moving the node to <body> (which has neither a transform ancestor
 * nor a clipping overflow) lets position:fixed resolve against the viewport and
 * escape the clip. This mirrors how the platform's overlay/panel service
 * reparents datatable/menu overlays out of their scroll containers. Synthetic-
 * shadow style scoping is attribute-based on the node itself, so the card keeps
 * its scoped CSS after the move.
 */
export default class AttendeePopover extends LightningElement {
    @api summary = '';
    @api internalAttendees = [];
    @api externalAttendees = [];

    _isOpen = false;
    _graceDismissTimeout;
    _boundDocClick;
    _boundReposition;
    _boundCardEnter;
    _boundCardLeave;
    _boundCardKeydown;
    _boundCardClick;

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
        // The card is portaled to <body>, so template onclick bindings never
        // fire on it — intercept attendee-link clicks here and route through the
        // SPA router (a bare href would trigger a full page load). Only links
        // carrying a data-contact-path (external attendees) navigate; internal
        // attendees are link-styled but inert.
        this._boundCardClick = (e) => {
            const link = e.target.closest('[data-contact-path]');
            if (!link) return;
            e.preventDefault();
            const path = link.getAttribute('data-contact-path');
            if (path) {
                this._close();
                navigate(path);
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

    get hasInternalAttendees() {
        return this.internalAttendees && this.internalAttendees.length > 0;
    }

    get hasExternalAttendees() {
        return this.externalAttendees && this.externalAttendees.length > 0;
    }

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
        const card = this.template.querySelector('.c-attendee-card');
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
        card.addEventListener('click', this._boundCardClick);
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
        card.removeEventListener('click', this._boundCardClick);
        if (this._cardHome) {
            this._cardHome.insertBefore(card, this._cardNextSibling);
        }
        this._portaledCard = null;
        this._cardHome = null;
        this._cardNextSibling = null;
    }

    _positionCard() {
        const trigger = this.template.querySelector('.c-attendee-trigger');
        const card = this._portaledCard;
        if (!trigger || !card) return;
        const rect = trigger.getBoundingClientRect();
        const cardW = card.offsetWidth || 320;
        const cardH = card.offsetHeight || 0;
        const GAP = 8; // former spacing-2 gap between trigger and card
        // Use clientWidth/Height (excludes scrollbars) so we never place the
        // card such that it creates page overflow.
        const vw = document.documentElement.clientWidth;
        const vh = document.documentElement.clientHeight;

        // Horizontal: open at the trigger's left edge, but clamp so the 320px
        // card stays fully on-screen. The Invitees/Participants column sits far
        // right, so opening rightward would otherwise run off the viewport edge.
        let left = Math.min(rect.left, vw - cardW - GAP);
        left = Math.max(GAP, left);

        // Vertical: open below the trigger; if it won't fit and there's room
        // above, flip above instead. Track which so the nubbin points the right
        // way (up when below the trigger, down when flipped above it).
        let top = rect.bottom + GAP;
        let flippedAbove = false;
        if (top + cardH > vh - GAP && rect.top - GAP - cardH >= GAP) {
            top = rect.top - GAP - cardH;
            flippedAbove = true;
        }
        card.classList.toggle('c-attendee-card_above', flippedAbove);
        card.classList.toggle('c-attendee-card_below', !flippedAbove);

        card.style.left = `${left}px`;
        card.style.top = `${top}px`;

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
