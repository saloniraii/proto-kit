import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go "Template Section" — per-template setup card that
 * lives inside the Agentforce feature page's Background Section.
 *
 * Figma references:
 *   Collapsed, no PEC, ready to turn on : 22344-858886
 *   Expanded, no PEC, ready to turn on  : 22341-857447
 *   Turned on, no PEC                   : 22341-856592
 *   Collapsed, with PEC (incomplete)    : 22341-856461
 *   Expanded, with PEC (incomplete)     : 22341-857601
 *   Expanded, PEC complete, ready       : 22344-859038
 *
 * Structure per template:
 *
 *   ┌──────────────────────────────────────────┐
 *   │  PEC block (yellow warning surface)     │  ← only when hasPec
 *   │    "Complete Prerequisite Steps to      │    && !pecCompleted
 *   │     Enable {templateName}"              │
 *   │    <sfg-step>...</sfg-step>             │
 *   ├──────────────────────────────────────────┤
 *   │  Header row                              │
 *   │    ›  Turn on {templateName}   [toggle] │
 *   │       description                        │
 *   │       Preview · Considerations · Help    │
 *   ├──────────────────────────────────────────┤  ← only when expanded
 *   │  Post-turn-on steps                      │    && turnOnActivated
 *   │    <slot name="steps"/>                  │
 *   ├──────────────────────────────────────────┤
 *   │  Mini "Prerequisite Steps" collapsible  │  ← only when expanded
 *   │  (once PEC has been completed)          │    && pecCompleted
 *   │                                          │    && hasPec
 *   ├──────────────────────────────────────────┤
 *   │  Resource row                            │  ← only when expanded
 *   │    <slot name="resources"/>              │
 *   └──────────────────────────────────────────┘
 *
 * State model (owned by the parent; this component is a controlled
 * component that fires events on user intent and reads current
 * values from props):
 *
 *   expanded          — bool. Chevron/body open/closed.
 *   turnOnActivated   — bool. Toggle has been flipped on. Once true,
 *                       the toggle is visually locked "On" and
 *                       stops firing turnon events per product rule
 *                       ("once turned on, cannot be turned off").
 *   pecCompleted      — bool. Computed by the parent from the
 *                       template's PEC-step completion state. When
 *                       false and hasPec is true, the yellow PEC
 *                       container renders and the toggle is
 *                       "Disabled".
 *   pecExpanded       — bool. Controls the mini "Prerequisite
 *                       Steps" chevron once PEC has been completed.
 *                       Defaults to false (collapsed) since PEC is
 *                       done and no longer needs attention.
 *   hasPec            — bool. True when the template has a PEC
 *                       requirement (parent supplies via prop).
 *
 * Events (all bubble + composed so page/feature can listen at the
 * article level):
 *
 *   toggle           — user clicked the main chevron. detail = {}.
 *   pectoggle        — user clicked the mini PEC chevron (only fires
 *                      when pecCompleted && hasPec). detail = {}.
 *   turnon           — user flipped the toggle on. Fired once per
 *                      lifecycle since the toggle locks after the
 *                      first activation. detail = {}.
 *
 * @api templateId       : stable id used by parent for state keying.
 *                         Included in all event details as
 *                         detail.templateId.
 * @api sectionTitle     : template display name; rendered as
 *                         "Turn on {sectionTitle}" per Figma.
 * @api description      : 14px description under the title.
 * @api assets           : [{label, href, external?}] — asset link
 *                         row shown below the description. Matches
 *                         the sfg-section `assets` shape so
 *                         template records can pass through the
 *                         same data model.
 * @api hasPec           : template has a PEC block. When true the
 *                         yellow container is shown (until PEC
 *                         completes, at which point it collapses
 *                         to the mini "Prerequisite Steps" row).
 * @api pecTitle         : header text for the yellow PEC block.
 *                         Defaults to
 *                         "Complete Prerequisite Steps to Enable
 *                          {sectionTitle}" — parent can override.
 * @api pecCompleted     : true when every PEC step is done. Toggle
 *                         unlocks from Disabled → OFF, yellow
 *                         container disappears, mini "Prerequisite
 *                         Steps" collapsible appears inside the
 *                         expanded body.
 * @api expanded         : chevron/body open state.
 * @api pecExpanded      : mini PEC collapsible open state (only
 *                         relevant when pecCompleted && hasPec).
 * @api turnOnActivated  : template has been turned on. Toggle
 *                         visually locks to "On".
 * @api loading          : loading spinner overlay during the
 *                         turn-on animation (kept simple — the
 *                         parent runs the animation and flips this
 *                         off when done).
 * @api blocked          : parent-side gate. When true the toggle
 *                         renders as "Disabled" regardless of PEC
 *                         completion — used on Agentforce pages to
 *                         require the main feature Turn On section
 *                         to be activated before any per-template
 *                         Turn On is allowed. An already-activated
 *                         template stays "On" (the check runs
 *                         after the activated → 'on' short-circuit).
 */

// Chevron icon names — reused as-is from the standard SLDS utility
// set the rest of the app pulls from.
const CHEVRON_DOWN = 'utility:chevrondown';
const CHEVRON_RIGHT = 'utility:chevronright';

export default class TemplateSection extends LightningElement {
    @api templateId = '';
    @api sectionTitle = '';
    @api description = '';
    @api assets;
    @api hasPec = false;
    @api pecTitle;
    @api expanded = false;
    @api pecExpanded = false;
    @api turnOnActivated = false;
    @api loading = false;
    // Surfacing approach for the PEC card. Two variants today:
    //
    //   'v1' (default) : Yellow warning surface. Once every PEC
    //                    step ticks over, the card holds for 800ms
    //                    then shrinks to zero over 600ms and
    //                    unmounts. A read-only mini "Prerequisite
    //                    Steps" collapsible then appears in the
    //                    main body. (Every existing template.)
    //
    //   'v2'           : White surface. Once every PEC step ticks
    //                    over, the card shrinks to a title-only
    //                    row over 600ms (max-height animation from
    //                    natural → header + 32px padding), holds
    //                    400ms, then swaps the header copy to
    //                    "Prerequisites Completed" and the amber
    //                    warning glyph to a green success check.
    //                    The card stays mounted forever; clicking
    //                    the collapsed header expands it back to
    //                    natural height to show the completed
    //                    steps in read-only form. Currently used
    //                    only on the Sales Emails template on the
    //                    Agentforce for Sales feature page.
    //
    // Parent supplies via the template record's `pecApproach`
    // field; sfg-templateSection reads via the pec-approach
    // attribute. Unrecognized values fall back to v1 behaviour.
    @api pecApproach = 'v1';
    // Parent-side gate. When true, the toggle reads as
    // "Disabled" no matter what PEC says — the parent has decided
    // this template isn't allowed to turn on yet. Used by the
    // Agentforce feature page to require the main feature Turn On
    // section to activate before any template can. An already-
    // activated template ignores this (`activated → 'on'` wins).
    @api blocked = false;

    // ─────────────────────────────────────────────────────────────
    // PEC-completion transition state (transient)
    //
    // `pecCompleted` is @api but implemented as a get/set pair so
    // the component can detect the false→true edge and run a
    // graceful collapse of the yellow PEC card rather than yanking
    // it out of the DOM the moment the parent flips the flag.
    //
    // Timeline (kicked off inside the setter — all offsets measured
    // from the last PEC step completing, i.e. from the setter fire):
    //   0ms    → 800ms  Pre-delay hold. Card unchanged, toggle
    //                   remains "Disabled". Gives the user a full
    //                   beat to see the last step tick complete
    //                   and register the "PEC done" moment before
    //                   the card starts moving.
    //   800ms          Collapse begins. The toggle simultaneously
    //                   unlocks ("Disabled" → "Off") so its
    //                   activation coincides with the first frame
    //                   of visible motion. The wrapper's inline
    //                   max-height animates from its measured
    //                   natural height → 0 over 600ms ease-in-out,
    //                   and the child card sits in normal top-
    //                   anchored flow so the wrapper's bottom edge
    //                   rolls upward through the content — clipping
    //                   from the bottom, title visible longest.
    //                   Header row below slides up in lockstep as
    //                   the wrapper shrinks.
    //   1400ms         Collapse complete. showPecContainer returns
    //                   false, wrapper unmounts.
    //
    // On the first setter call (initial hydration) we adopt the
    // parent value without animating — a revisit to a template
    // whose PEC was already completed on a prior visit shouldn't
    // play the collapse sequence.
    // ─────────────────────────────────────────────────────────────
    _pecCompletedInternal = false;
    _pecInitialized = false;
    _pecInPreDelay = false;
    _pecCollapsing = false;
    _needsPecHeightAnimation = false;
    _pecPreDelayTimer = null;
    _pecCollapseEndTimer = null;
    // Fires 400ms AFTER the v1 collapse ends. If the template is
    // still collapsed at that point, we auto-expand it by firing
    // the existing `toggle` event so the parent's
    // handleTemplateToggle handler opens the body. Rationale: the
    // user just watched the yellow PEC card slide away — surface
    // the newly-unlocked Turn On + step list right below without
    // making them hunt for the chevron.
    _pecAutoExpandTimer = null;

    // ─────────────────────────────────────────────────────────────
    // v2 PEC state
    //
    // Separate from the v1 fields so the two paths never step on
    // each other. Only meaningful when `pecApproach === 'v2'`.
    //
    // Timeline (v2, kicked off inside pecCompleted setter):
    //   0ms    → 600ms  Shrink animation. Inline max-height on
    //                   .sfg-tsec__pec-wrap runs from measured
    //                   natural height → (header + 32px padding).
    //                   Same CSS transition on max-height that v1
    //                   already declares — no CSS additions here.
    //   600ms          Shrink lands. Card is now title-only, but
    //                   still reads as the amber warning surface —
    //                   the label + icon swap hasn't happened yet.
    //                   Toggle stays "Disabled".
    //   1000ms         Label swap. `_v2Collapsed` flips true; the
    //                   header title becomes "Prerequisites
    //                   Completed" and the warning glyph becomes
    //                   a green success check. The toggle
    //                   simultaneously unlocks ("Disabled" → "Off")
    //                   so the "prerequisites done" moment reads
    //                   as one visual beat.
    //
    // After the collapse lands, clicking the header (now rendered
    // as a button) toggles `_v2Expanded`. Two more JS-driven
    // max-height animations (`_runV2ExpandAnimation` /
    // `_runV2ReCollapseAnimation`) carry those transitions home.
    //
    // Nothing in this block is persisted back to the parent — the
    // parent only owns `pecCompleted` (the fact of completion);
    // whether the v2 card is currently expanded is purely UI state
    // and resets to "collapsed" on refresh, which matches user
    // expectation for a completed prerequisites summary.
    // ─────────────────────────────────────────────────────────────
    _v2Collapsed = false;
    _v2Expanded = false;
    _needsV2ShrinkAnimation = false;
    // Hydration-only flag — set by connectedCallback when the
    // component mounts already in v2-collapsed state (e.g. user
    // reloaded a page where PEC was completed on a prior visit).
    // On the next render pass we clamp the wrap's max-height
    // WITHOUT a transition so the compact tile shows up on first
    // paint instead of momentarily rendering at full natural
    // height.
    _needsV2InitialClamp = false;
    _v2ShrinkEndTimer = null;
    _v2LabelSwapTimer = null;

    @api
    get pecCompleted() {
        return this._pecCompletedInternal;
    }
    set pecCompleted(value) {
        const next = this._bool(value);
        if (!this._pecInitialized) {
            // First set from the parent: adopt without animation.
            // This is the mount-time hydration path — a revisit
            // to a template that was already PEC-complete opens
            // straight into the compact "toggle ready" layout
            // instead of replaying the collapse.
            this._pecCompletedInternal = next;
            this._pecInitialized = true;
            return;
        }
        if (next === this._pecCompletedInternal) return;
        this._pecCompletedInternal = next;
        if (!this._bool(this.hasPec)) return;
        // v2 branch: run the shrink-to-title-row sequence instead
        // of the v1 unmount collapse. Kept as an early return so
        // the v1 timeline below stays untouched for every other
        // template. v2 doesn't have a defined "reset" (parent
        // never flips completed back to false) — if that ever
        // changes we can add a mirror-image restoration path.
        if (this.pecApproach === 'v2') {
            if (next) this._runV2CollapseSequence();
            return;
        }
        // v1 timeline (default): 800ms pre-delay hold → 600ms
        // shrink to zero → wrapper unmounts.  Kept in sync with
        // the transition duration in templateSection.css
        // (.sfg-tsec__pec-wrap) — if that duration changes, the
        // second setTimeout below has to change with it or
        // showPecContainer will unmount the wrapper mid-animation.
        if (next) {
            this._pecInPreDelay = true;
            this._pecCollapsing = false;
            clearTimeout(this._pecPreDelayTimer);
            clearTimeout(this._pecCollapseEndTimer);
            clearTimeout(this._pecAutoExpandTimer);
            this._pecPreDelayTimer = setTimeout(() => {
                // 800ms elapsed. Flip into the collapse phase in
                // one atomic tick: card starts shrinking AND the
                // toggle unlocks together. The needs-animation
                // flag defers the actual DOM measurement +
                // inline-height write until after LWC has
                // committed this render, at which point the
                // wrapper is guaranteed to be attached and
                // measurable.
                this._pecInPreDelay = false;
                this._pecCollapsing = true;
                this._needsPecHeightAnimation = true;
            }, 800);
            this._pecCollapseEndTimer = setTimeout(() => {
                this._pecCollapsing = false;
            }, 800 + 600);
            // 800 (pre-delay) + 600 (shrink) + 400 (settle) =
            // 1800ms. At this point the yellow PEC card has been
            // gone from the DOM for 400ms; auto-expand the
            // template body so the newly-unlocked Turn On row
            // and post-turn-on step preview slide into view. We
            // fire the same `toggle` event the chevron button
            // fires, so the parent's existing handler is the one
            // source of truth for expand state. Guard against
            // firing when the user has ALREADY expanded the
            // template themselves (say by clicking the chevron
            // while the collapse animation was running) — that
            // would collapse it and reverse their intent.
            this._pecAutoExpandTimer = setTimeout(() => {
                if (this.isExpanded) return;
                this.dispatchEvent(
                    new CustomEvent('toggle', {
                        detail: { templateId: this.templateId },
                        bubbles: true,
                        composed: true,
                    }),
                );
            }, 800 + 600 + 400);
        } else {
            // true → false: cancel any in-flight sequence and
            // snap back to the PEC-visible / toggle-disabled
            // baseline. Belts + suspenders — the current UX
            // never resets pecCompleted this way, but this keeps
            // the setter safe if a future parent decides to.
            this._pecInPreDelay = false;
            this._pecCollapsing = false;
            this._needsPecHeightAnimation = false;
            clearTimeout(this._pecPreDelayTimer);
            clearTimeout(this._pecCollapseEndTimer);
            clearTimeout(this._pecAutoExpandTimer);
        }
    }

    /**
     * v2 collapse sequence — mirrors the v1 timeline but shrinks to
     * a header-only row instead of zero, and holds the amber-warning
     * surface for the full 600ms shrink before flipping the label +
     * icon to their "completed" variants.
     *
     * Split into two setTimeouts so the shrink and the label swap
     * can be adjusted independently, and so the renderedCallback
     * dispatcher runs the JS-driven max-height animation on the
     * very next commit rather than blocking the setter.
     */
    _runV2CollapseSequence() {
        this._needsV2ShrinkAnimation = true;
        clearTimeout(this._v2ShrinkEndTimer);
        clearTimeout(this._v2LabelSwapTimer);
        // 600ms is the shrink duration; matches the same CSS
        // transition on .sfg-tsec__pec-wrap that v1 already uses.
        this._v2ShrinkEndTimer = setTimeout(() => {
            // No-op today — kept as a hook in case a future
            // variant wants to fire an event right when the
            // shrink lands (e.g. to focus the collapsed header
            // for keyboard users).
        }, 600);
        // 600ms shrink + 400ms hold = 1000ms total before the
        // "Prerequisites Completed" copy lands and the toggle
        // simultaneously unlocks (see toggleState).
        this._v2LabelSwapTimer = setTimeout(() => {
            this._v2Collapsed = true;
        }, 600 + 400);
    }

    connectedCallback() {
        // v2 hydration: a template that was already PEC-completed
        // on a prior visit lands here with pecCompleted=true
        // already set on the FIRST setter call, which the
        // _pecInitialized guard silences (no animation). Once the
        // element is connected and every @api prop has settled,
        // check the (v2, hasPec, pecCompleted) triple and jump
        // straight to the fully-collapsed visual so revisits open
        // in the "Prerequisites Completed" summary — no animation
        // replay. Kept in connectedCallback (not the setter) so
        // we don't have to worry about the @api attribute order
        // in the parent's template.
        if (
            this.pecApproach === 'v2' &&
            this._bool(this.hasPec) &&
            this._bool(this.pecCompleted)
        ) {
            this._v2Collapsed = true;
            this._needsV2InitialClamp = true;
        }
    }

    renderedCallback() {
        // Kick off the JS-driven height animation exactly once,
        // on the render that follows the pre-delay timer flipping
        // _pecCollapsing = true. Anything else re-runs the check
        // cheaply (single boolean read).
        if (this._needsPecHeightAnimation) {
            this._needsPecHeightAnimation = false;
            this._runPecHeightAnimation();
        }
        // v2 dispatchers — same pattern as v1: setters set a flag,
        // the next render commits, then we measure + animate.
        // Deferring the measurement to renderedCallback guarantees
        // the wrapper is attached and its offsetHeight reflects
        // the current visual state.
        //
        // The initial clamp must run BEFORE the shrink dispatcher
        // so the hydration path (mount already collapsed) doesn't
        // race with a same-tick completion event.
        //
        // The expand / re-collapse animations are dispatched
        // directly from handlePecV2HeaderClick (not via flags on
        // this callback), because that mutation doesn't affect
        // any getter the template reads and therefore doesn't
        // reliably trigger a re-render.
        if (this._needsV2InitialClamp) {
            this._needsV2InitialClamp = false;
            this._runV2InitialClamp();
        }
        if (this._needsV2ShrinkAnimation) {
            this._needsV2ShrinkAnimation = false;
            this._runV2ShrinkAnimation();
        }
    }

    /**
     * Kick off the CSS max-height transition on the PEC wrapper.
     * Two-step pattern required by CSS: transitions only fire
     * between two explicit length values, so we first freeze
     * the wrapper at its measured natural height (max-height =
     * offsetHeight), force a reflow to commit that as the
     * transition start, then flip to `0px` on the next animation
     * frame. The linear 800ms transitions on `max-height` +
     * `margin-bottom` (declared in CSS) carry the animation home.
     *
     * The margin-bottom target of -16px hand-cancels the parent
     * .sfg-tsec's 16px flex gap — without it the header row
     * would sit on a 16px stub at the end of the collapse
     * because CSS gaps are held constant between adjacent flex
     * items regardless of item size. Kept in sync with the
     * `gap` value on .sfg-tsec in templateSection.css.
     *
     * The child card sits in normal (top-anchored) flow, so the
     * card content stays visually pinned to the top of the
     * wrapper the entire time — it's the wrapper's bottom edge
     * that rolls upward as max-height decreases. The header row
     * below the wrapper slides up in lockstep because the
     * wrapper's total occupied height shrinks.
     */
    _runPecHeightAnimation() {
        const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
        if (!wrap) return;
        const h = wrap.offsetHeight;
        wrap.style.maxHeight = `${h}px`;
        wrap.style.marginBottom = '0px';
        // Force reflow so the browser commits the explicit
        // max-height as the transition's starting point BEFORE
        // we set the target on the next frame.
        void wrap.offsetHeight;
        requestAnimationFrame(() => {
            if (!wrap.isConnected) return;
            wrap.style.maxHeight = '0px';
            wrap.style.marginBottom = '-16px';
        });
    }

    /**
     * Compute the wrap's target max-height for the v2 collapsed
     * ("Prerequisites Completed" tile) state.
     *
     * We measure the header's bottom edge relative to the pec
     * container's top edge — that captures the pec container's
     * own border-top (1px) + padding-top (16px) + header height
     * accurately, no matter how the CSS pads/borders evolve —
     * then add 20px of bottom breathing so the tile reads as a
     * balanced row.
     *
     * The +20px is a deliberate over-shoot vs. the natural 16px
     * of visual bottom padding: the header title has a text
     * underline (2px offset + 1px thickness, see
     * .sfg-tsec__pec-header_clickable in templateSection.css),
     * and browsers render underlines OUTSIDE the line-box for
     * 14px SF Pro at 24px line-height — the stroke lands right
     * at pixels 24-26 of the 24px-tall line-box.  Clipping at
     * pec.padding-top + header.offsetHeight + 16 would shave
     * the underline; +20 keeps it fully visible with a couple of
     * pixels to spare.
     */
    _computeV2CollapsedHeight(wrap) {
        const pec = wrap.querySelector('.sfg-tsec__pec');
        const header = wrap.querySelector('.sfg-tsec__pec-header');
        if (!pec || !header) return null;
        const pecTop = pec.getBoundingClientRect().top;
        const headerBottom = header.getBoundingClientRect().bottom;
        return headerBottom - pecTop + 20;
    }

    /**
     * v2 initial clamp — hydration path only. Runs on the first
     * render after connectedCallback flags this template as
     * "mounted already collapsed" (e.g. user reloaded a page
     * where PEC was completed on a prior visit within this
     * session). Freezes the wrap at the collapsed target height
     * WITHOUT running the CSS transition, so first paint shows
     * the compact tile instead of momentarily rendering at full
     * natural height and then snapping down.
     */
    _runV2InitialClamp() {
        const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
        if (!wrap) return;
        const target = this._computeV2CollapsedHeight(wrap);
        if (target == null) return;
        // Suppress the transition for exactly one commit — we
        // want a hard clamp, not an animated one. Restore the
        // stylesheet's declared transition afterward so
        // subsequent user-driven expand / collapse still animate.
        const prev = wrap.style.transition;
        wrap.style.transition = 'none';
        wrap.style.maxHeight = `${target}px`;
        void wrap.offsetHeight;
        wrap.style.transition = prev;
    }

    /**
     * v2 shrink — max-height animation from the wrap's current
     * natural height down to the header-only "Prerequisites
     * Completed" tile height. Uses the same 600ms ease-in-out
     * CSS transition on .sfg-tsec__pec-wrap that v1 uses — no
     * CSS additions needed for the animation itself.
     *
     * Unlike v1, we do NOT collapse the sibling flex gap via a
     * negative margin-bottom: the v2 card stays mounted forever
     * and the 16px gap between it and the header row below is
     * exactly what we want.
     */
    _runV2ShrinkAnimation() {
        const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
        if (!wrap) return;
        const target = this._computeV2CollapsedHeight(wrap);
        if (target == null) return;
        const full = wrap.offsetHeight;
        wrap.style.maxHeight = `${full}px`;
        void wrap.offsetHeight;
        requestAnimationFrame(() => {
            if (!wrap.isConnected) return;
            wrap.style.maxHeight = `${target}px`;
        });
    }

    /**
     * v2 expand — user clicked the collapsed header. Animate the
     * inline max-height from its current (collapsed) value up to
     * the wrap's natural full height, then leave max-height set
     * so subsequent renders don't jump. Standard "measure while
     * momentarily unclamped, restore, transition" accordion
     * pattern.
     */
    _runV2ExpandAnimation() {
        const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
        if (!wrap) return;
        const startHeight = wrap.offsetHeight;
        // Snapshot the starting height as the transition origin;
        // temporarily unclamp to measure natural; restore.
        wrap.style.maxHeight = `${startHeight}px`;
        wrap.style.maxHeight = 'none';
        const natural = wrap.offsetHeight;
        wrap.style.maxHeight = `${startHeight}px`;
        void wrap.offsetHeight;
        requestAnimationFrame(() => {
            if (!wrap.isConnected) return;
            wrap.style.maxHeight = `${natural}px`;
        });
    }

    /**
     * v2 re-collapse — user clicked the expanded header. Animate
     * back from natural height down to the same collapsed target
     * the initial shrink lands on.
     */
    _runV2ReCollapseAnimation() {
        const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
        if (!wrap) return;
        const target = this._computeV2CollapsedHeight(wrap);
        if (target == null) return;
        const full = wrap.offsetHeight;
        wrap.style.maxHeight = `${full}px`;
        void wrap.offsetHeight;
        requestAnimationFrame(() => {
            if (!wrap.isConnected) return;
            wrap.style.maxHeight = `${target}px`;
        });
    }

    disconnectedCallback() {
        // Clear collapse-sequence timers so a mid-flight navigate
        // away doesn't fire a state mutation against a detached
        // component and leave a stale timer running.
        clearTimeout(this._pecPreDelayTimer);
        clearTimeout(this._pecCollapseEndTimer);
        clearTimeout(this._pecAutoExpandTimer);
        clearTimeout(this._v2ShrinkEndTimer);
        clearTimeout(this._v2LabelSwapTimer);
    }
    // Post-turn-on completion — parent flips this to true when
    // every post-turn-on step for this template has been marked
    // complete. Swaps the header badge from "In Progress" (neutral
    // outline pill) to "Completed" (green success pill). Cheap
    // one-way flag: parent recomputes it on every step tick.
    @api completed = false;

    // Message shown next to the spinner during the turn-on
    // animation. Default matches sfg-section's default so both
    // surfaces read the same during activation. Parent can override
    // via the `turn-on-loading-message` attribute.
    @api turnOnLoadingMessage = 'This may take several minutes...';

    // ─────────────────────────────────────────────────────────────
    // Coercion helpers — @api booleans in LWC are string-ish when
    // set via attribute; the standard coerce-to-real-bool pattern
    // used elsewhere in this codebase (see sfg/pageHeader.flush).
    // ─────────────────────────────────────────────────────────────

    _bool(value) {
        return value !== false && value != null && value !== 'false';
    }

    get isHasPec() {
        return this._bool(this.hasPec);
    }

    get isPecCompleted() {
        return this._bool(this.pecCompleted);
    }

    get isExpanded() {
        return this._bool(this.expanded);
    }

    get isPecExpanded() {
        return this._bool(this.pecExpanded);
    }

    get isTurnOnActivated() {
        return this._bool(this.turnOnActivated);
    }

    get isLoading() {
        return this._bool(this.loading);
    }

    get isCompleted() {
        return this._bool(this.completed);
    }

    get isBlocked() {
        return this._bool(this.blocked);
    }

    /** True when this template uses the v2 (white surface, shrink-
     *  to-title) PEC surfacing pattern. Every other value falls
     *  back to the classic v1 timeline. */
    get isV2() {
        return this.pecApproach === 'v2';
    }

    /** True once the v2 sequence has fully landed: shrink + 400ms
     *  hold complete, header copy has swapped to "Prerequisites
     *  Completed" and the icon to a green check. Toggle unlocks
     *  at this same moment. */
    get isV2Collapsed() {
        return this.isV2 && this._v2Collapsed;
    }

    /** True when the v2 collapsed card has been clicked open to
     *  reveal the read-only completed steps. False by default —
     *  the card opens collapsed after completion (and stays
     *  collapsed on refresh). */
    get isV2Expanded() {
        return this.isV2Collapsed && this._v2Expanded;
    }

    // ─────────────────────────────────────────────────────────────
    // Header badge — mirrors sfg-pageHeader's In Progress /
    // Completed pill vocabulary so both surfaces read as one
    // system. Figma reference: 22175:74631 (Agent Template
    // Section States, "In Progress" and "Completed" variants).
    //
    //   activated && !completed → "In Progress" (neutral outline)
    //   activated &&  completed → "Completed"   (green filled)
    //   not activated           → no badge
    //
    // Kept as three getters (showBadge / badgeLabel / badgeClass)
    // to keep the template thin and avoid re-computing class strings
    // in HTML.
    // ─────────────────────────────────────────────────────────────
    get showBadge() {
        return this.isTurnOnActivated;
    }

    get badgeLabel() {
        return this.isCompleted ? 'Completed' : 'In Progress';
    }

    get badgeClass() {
        return this.isCompleted
            ? 'sfg-tsec__badge sfg-tsec__badge_success'
            : 'sfg-tsec__badge';
    }

    // ─────────────────────────────────────────────────────────────
    // PEC container visibility.
    //
    // The yellow warning surface with active PEC steps shows when
    // the template has a PEC requirement AND either:
    //   • PEC hasn't been completed yet, OR
    //   • the completion transition is still in flight (either
    //     the 800ms pre-delay hold or the 600ms collapse) — see
    //     the pecCompleted setter for the timeline.
    // Once the whole 1400ms sequence finishes, the container is
    // replaced by the mini "Prerequisite Steps" collapsible
    // inside the expanded body (see showPecMini below).
    // ─────────────────────────────────────────────────────────────
    get showPecContainer() {
        if (!this.isHasPec) return false;
        // v2 keeps the PEC card mounted for the entire lifetime
        // of the template — the "completed" state is a visual
        // transform of the same card (title-only row with the
        // swapped copy + icon), not an unmount.
        if (this.isV2) return true;
        if (!this.isPecCompleted) return true;
        return this._pecInPreDelay || this._pecCollapsing;
    }

    /** CSS class list for the outer PEC container. `_v2` swaps the
     *  amber warning tint for a white surface (Sales Emails only).
     *  Collapsed vs. expanded body visibility is driven entirely
     *  by the wrapper's max-height clipping (declared inline by
     *  the JS animation), so we don't need per-state modifier
     *  classes here — the class only differentiates v1 vs. v2. */
    get pecContainerClass() {
        const classes = ['sfg-tsec__pec'];
        if (this.isV2) classes.push('sfg-tsec__pec_v2');
        return classes.join(' ');
    }

    /** Header for the yellow PEC container. Consumers can override
     *  via `pec-title`; otherwise falls back to the Figma pattern
     *  "Complete Prerequisite Steps to Enable {templateName}". Used
     *  as the a11y label for the whole section — the visible title is
     *  rendered from `pecTitleLead` + `pecTitleEmphasis` so we can
     *  bold only the trailing clause (Figma 22374:865300). */
    get resolvedPecTitle() {
        return (
            this.pecTitle ||
            `Complete Prerequisite Steps to Enable ${this.sectionTitle}`
        );
    }

    /** Lead (regular-weight) portion of the PEC title. If a custom
     *  `pec-title` was passed in we render it whole in the lead slot
     *  and leave the emphasis span empty — external overrides opt out
     *  of the split-weight treatment. */
    get pecTitleLead() {
        if (this.pecTitle) return this.pecTitle;
        // v2 collapsed: the whole title collapses to a single
        // "Prerequisites Completed" phrase, rendered in the lead
        // span only (emphasis stays empty).
        if (this.isV2Collapsed) return 'Prerequisites Completed';
        // Trailing space is intentional: the emphasis span sits
        // inline immediately after, and browsers collapse runs of
        // whitespace so this reads as one sentence.
        return 'Complete Prerequisite Steps to ';
    }

    /** Bold portion of the PEC title — "Enable {templateName}". Empty
     *  when a custom `pec-title` was provided or when the v2
     *  card has landed in its collapsed state (whole title lives
     *  in the lead span). */
    get pecTitleEmphasis() {
        if (this.pecTitle) return '';
        if (this.isV2Collapsed) return '';
        return `Enable ${this.sectionTitle}`;
    }

    /** True while the header should render the amber warning glyph
     *  (the default). Swaps to the green success check the instant
     *  v2 lands its collapsed state. */
    get showPecWarningIcon() {
        return !this.isV2Collapsed;
    }

    /** True once the v2 collapse has finished — the header renders
     *  a green filled-circle check to signal "prerequisites done"
     *  and reinforce the swapped copy. */
    get showPecCheckIcon() {
        return this.isV2Collapsed;
    }

    /** Root class for the .sfg-tsec__pec-header — when the v2 card
     *  is collapsed the whole header becomes clickable (button-like
     *  hover / focus treatment) so the user knows they can expand
     *  it. Non-v2 cards render the same header as a plain header
     *  row (no interactivity). */
    get pecHeaderClass() {
        const classes = ['sfg-tsec__pec-header'];
        if (this.isV2Collapsed) classes.push('sfg-tsec__pec-header_clickable');
        return classes.join(' ');
    }

    /** Mini "Prerequisite Steps" collapsible — shown inside the
     *  expanded body once PEC has been completed. Gives the user a
     *  read-only history of the prerequisite steps that were done.
     *  Suppressed for v2 since the PEC card itself never unmounts
     *  and takes on the "collapsed history" role directly. */
    get showPecMini() {
        if (this.isV2) return false;
        return this.isExpanded && this.isHasPec && this.isPecCompleted;
    }

    get pecMiniChevron() {
        return this.isPecExpanded ? CHEVRON_DOWN : CHEVRON_RIGHT;
    }

    // ─────────────────────────────────────────────────────────────
    // Main chevron / header.
    // ─────────────────────────────────────────────────────────────
    get chevronIcon() {
        return this.isExpanded ? CHEVRON_DOWN : CHEVRON_RIGHT;
    }

    get headerTitle() {
        // Figma renders the section title as "Turn on {templateName}"
        // in every state. Keeping the "Turn on " prefix here (rather
        // than baking it into the data) so the record's raw
        // templateName stays reusable in breadcrumbs, listings,
        // etc.
        return `Turn on ${this.sectionTitle}`;
    }

    get hasAssets() {
        return Array.isArray(this.assets) && this.assets.length > 0;
    }

    get computedAssets() {
        if (!this.hasAssets) return [];
        return this.assets.map((asset, idx) => ({
            key: `${asset.label}-${idx}`,
            label: asset.label,
            href: asset.href || '#',
            external: asset.external !== false, // default to external
        }));
    }

    // ─────────────────────────────────────────────────────────────
    // Toggle state machine.
    //
    // Three visual variants (the fourth "loading" case swaps the
    // toggle out entirely for a message + spinner row, matching
    // what sfg-section does — see showTurnOnLoading /
    // showTurnOnToggle below):
    //
    //   'off'      — grey track, thumb left, interactive, label "Off".
    //                Applies when template is ready to turn on
    //                (no PEC or PEC done) and hasn't been turned
    //                on yet.
    //   'on'       — blue track with check, thumb right, LOCKED,
    //                label "On". Applies once turnOnActivated. Per
    //                product rule the toggle can never leave this
    //                state.
    //   'disabled' — grey track, thumb left, LOCKED, label
    //                "Disabled". Applies when any of:
    //                  a) hasPec && !pecCompleted, or
    //                  b) parent flagged this template as
    //                     `blocked` (e.g. Agentforce Turn On not
    //                     yet activated on the feature page), or
    //                  c) PEC just completed and we're inside
    //                     the 800ms pre-delay hold — the toggle
    //                     unlocks exactly when the collapse
    //                     animation begins, so during the hold
    //                     it stays "Disabled".
    //                All three triggers share the same visual
    //                treatment so the user reads them as one
    //                "can't do this yet" state.
    // ─────────────────────────────────────────────────────────────
    get toggleState() {
        if (this.isTurnOnActivated) return 'on';
        if (this.isBlocked) return 'disabled';
        if (this.isHasPec && !this.isPecCompleted) return 'disabled';
        // v1 pre-delay hold: keep the toggle disabled until the
        // first frame of the collapse animation fires.
        if (this.isHasPec && this._pecInPreDelay) return 'disabled';
        // v2 shrink + label-swap hold: keep the toggle disabled
        // for the full 1000ms window that runs from "last PEC
        // step ticks over" to "'Prerequisites Completed' copy
        // lands". Unlocks the instant the header swap fires
        // (_v2Collapsed goes true), so the visual "prerequisites
        // done" moment and the toggle unlock read as one beat.
        if (
            this.isHasPec &&
            this.isV2 &&
            this.isPecCompleted &&
            !this._v2Collapsed
        ) {
            return 'disabled';
        }
        return 'off';
    }

    /** Label under the toggle. On/Off use title-case to match the
     *  sfg-step toggle vocabulary (the user asked for the two
     *  surfaces to render the same switch). Disabled is a
     *  template-section-only variant since sfg-step doesn't have
     *  an equivalent. */
    get toggleLabel() {
        switch (this.toggleState) {
            case 'on':
                return 'On';
            case 'disabled':
                return 'Disabled';
            case 'off':
            default:
                return 'Off';
        }
    }

    /** True when the toggle should read as user-actionable (only
     *  the 'off' variant). Every other variant renders the same
     *  visual chrome but ignores click events. */
    get toggleInteractive() {
        return this.toggleState === 'off';
    }

    get toggleClass() {
        return `sfg-tsec__toggle sfg-tsec__toggle_${this.toggleState}`;
    }

    /** During the 2s activation animation swap the toggle out for
     *  the same message + spinner row that sfg-section renders on
     *  the feature-page Turn On control. Keeps the two surfaces
     *  visually aligned so a user seeing both on the same page
     *  reads them as one system. */
    get showTurnOnLoading() {
        return this.isLoading;
    }

    /** Toggle button renders whenever we're NOT in loading. */
    get showTurnOnToggle() {
        return !this.isLoading;
    }

    // ─────────────────────────────────────────────────────────────
    // Body visibility.
    //
    // The body renders when the main chevron is expanded. Its
    // sub-blocks (post-turn-on steps + mini PEC + resource row)
    // decide their own visibility based on state.
    // ─────────────────────────────────────────────────────────────
    get showBody() {
        return this.isExpanded;
    }

    /** Post-turn-on step list — only visible once the toggle has
     *  flipped on. Before activation the body shows just optional
     *  links and the resource row per Figma 22341-857447. */
    get showPostTurnOnSteps() {
        return this.isExpanded && this.isTurnOnActivated;
    }

    /** Class for the outer card. Adds `_activated` once the
     *  template is on so consumers / CSS can react (e.g. dim the
     *  Turn On block, though we don't do that today). */
    get cardClass() {
        const classes = ['sfg-tsec'];
        if (this.isTurnOnActivated) classes.push('sfg-tsec_activated');
        if (this.isLoading) classes.push('sfg-tsec_loading');
        return classes.join(' ');
    }

    // ─────────────────────────────────────────────────────────────
    // Event handlers.
    // ─────────────────────────────────────────────────────────────

    handleToggleClick(event) {
        event.preventDefault();
        // Bubble the intent; parent decides how to update state
        // (typically flip `expanded` in its per-template map).
        this.dispatchEvent(
            new CustomEvent('toggle', {
                detail: { templateId: this.templateId },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handlePecMiniToggle(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('pectoggle', {
                detail: { templateId: this.templateId },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleTurnOnClick(event) {
        event.preventDefault();
        // Only fire when the toggle is currently interactive
        // (state 'off'). Every other state is a no-op — this
        // enforces the one-way rule inside the component itself,
        // so a stray click on the locked "On" toggle can't
        // accidentally re-fire the parent's animation.
        if (!this.toggleInteractive) return;
        this.dispatchEvent(
            new CustomEvent('turnon', {
                detail: { templateId: this.templateId },
                bubbles: true,
                composed: true,
            }),
        );
    }

    /**
     * v2 PEC header click — toggles the click-to-expand state of
     * the collapsed "Prerequisites Completed" tile, then runs
     * the matching max-height animation IMMEDIATELY (not via
     * renderedCallback).
     *
     * Direct-run rationale: the click fires only when the user
     * is interacting with a fully-rendered header, so we don't
     * need to defer measurement to the next render pass. And
     * because the template DOM doesn't currently read
     * `_v2Expanded` (all v2 state that affects rendering lives
     * on `_v2Collapsed` — see pecTitleLead / showPecCheckIcon),
     * LWC wouldn't reliably re-render on that mutation alone.
     * Running the animation here sidesteps the reactivity
     * question entirely.
     *
     * Kept as component-local state (no event to the parent) —
     * whether the completed PEC summary is currently expanded is
     * purely UI polish and resets to "collapsed" on refresh,
     * which matches the "done, out of the way" mental model.
     */
    handlePecV2HeaderClick(event) {
        event.preventDefault();
        if (!this.isV2Collapsed) return;
        if (this._v2Expanded) {
            this._v2Expanded = false;
            this._runV2ReCollapseAnimation();
        } else {
            this._v2Expanded = true;
            this._runV2ExpandAnimation();
        }
    }
}
