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
 * @api hasDependency    : render an amber warning icon next to the
 *                         section title. Click reveals an inline
 *                         SLDS tooltip explaining what's blocking the
 *                         template. Independent of `blocked` so the
 *                         parent can drive the two on different
 *                         conditions (e.g. `blocked` is a functional
 *                         gate on the toggle, `hasDependency` is the
 *                         visual explanation of why).
 * @api dependencyTooltip : plain-text label rendered inside the
 *                         tooltip pill. Default is a generic prompt;
 *                         parents supply feature-specific copy
 *                         (e.g. "Turn on Agentforce for Marketing to
 *                         activate this template.").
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
    @api pecExpanded = false;
    @api loading = false;

    // ─────────────────────────────────────────────────────────────
    // expanded — same edge-detection pattern as turnOnActivated
    // (see below). Implemented as a get/set pair so we can catch
    // the collapsed → expanded transition and slide the body open
    // instead of popping it in at full height. The primary trigger
    // is the main-feature Turn On auto-expanding the first
    // template (see feature.js _autoExpandFirstTemplate), but the
    // same animation covers manual chevron clicks too — one code
    // path handles both.
    //
    // Mount-time hydration (a revisit to an already-expanded
    // template) adopts silently via `_expandedInitialized` so we
    // don't replay the reveal on every page entry.
    // ─────────────────────────────────────────────────────────────
    _expandedInternal = false;
    _expandedInitialized = false;
    // Flag consumed by renderedCallback to run the body-appear
    // animation on the render after the false → true transition
    // — the .sfg-tsec__body element only mounts once `showBody`
    // (= isExpanded) commits, so we can't animate from the setter
    // directly. Cleared inside _runBodyAppearAnimation once it
    // finds the body element and kicks off the transition.
    _needsBodyAppearAnimation = false;
    _bodyAppearCleanupTimer = null;

    @api
    get expanded() {
        return this._expandedInternal;
    }
    set expanded(value) {
        const next = this._bool(value);
        if (!this._expandedInitialized) {
            // First set from the parent: adopt silently — a revisit
            // to an already-expanded template shouldn't replay the
            // reveal animation.
            this._expandedInternal = next;
            this._expandedInitialized = true;
            return;
        }
        if (next === this._expandedInternal) return;
        this._expandedInternal = next;
        // Only the collapsed → expanded transition triggers the
        // reveal; collapse is instant (a "put it away" gesture).
        // If we ever want a symmetric collapse animation we can
        // layer it here with a matching _needsBodyCollapseAnimation
        // flag + animation method.
        if (next) {
            this._needsBodyAppearAnimation = true;
        }
    }

    // ─────────────────────────────────────────────────────────────
    // turnOnActivated — same edge-detection pattern as pecCompleted
    // (see below). Implemented as a get/set pair so we can catch
    // the false → true transition and kick off a smooth slide-in
    // animation for the post-turn-on steps container instead of
    // popping it into the DOM at full height. Mount-time hydration
    // (revisit to an already-activated template) adopts silently
    // via the `_turnOnActivatedInitialized` guard.
    // ─────────────────────────────────────────────────────────────
    _turnOnActivatedInternal = false;
    _turnOnActivatedInitialized = false;
    // Flag consumed by renderedCallback to run the steps-appear
    // animation exactly once on the render after the false → true
    // transition. Set from the setter, cleared inside
    // _runStepsAppearAnimation once the animation kicks off.
    _needsStepsAppearAnimation = false;
    // Kept so disconnectedCallback can clear any pending cleanup
    // timer if the user navigates away mid-animation.
    _stepsAppearCleanupTimer = null;

    @api
    get turnOnActivated() {
        return this._turnOnActivatedInternal;
    }
    set turnOnActivated(value) {
        const next = this._bool(value);
        if (!this._turnOnActivatedInitialized) {
            // First set from the parent: adopt silently — a
            // revisit to a template that was already activated on
            // a prior visit shouldn't replay the reveal animation.
            this._turnOnActivatedInternal = next;
            this._turnOnActivatedInitialized = true;
            // v4 side effect: if the template is ALREADY activated
            // at mount time (page revisit), auto-expand the Enable
            // sub-section so the completed automation steps are
            // visible without an extra chevron click.  Doesn't
            // matter for non-v4 templates — `_v4EnableExpanded`
            // isn't read outside the v4 rendering path.
            if (next) this._v4EnableExpanded = true;
            return;
        }
        if (next === this._turnOnActivatedInternal) return;
        this._turnOnActivatedInternal = next;
        // Only the OFF → ON transition triggers the reveal. There
        // is no ON → OFF flow today (parent never flips activated
        // back to false); if that ever changes we can layer a
        // matching collapse animation in here.
        if (next) {
            this._needsStepsAppearAnimation = true;
            // v4: auto-expand the Enable sub-section on
            // activation so the newly-revealed steps aren't
            // hidden behind a collapsed chevron. Combines with
            // the steps-appear animation above so the sub-
            // section opens AND its steps slide in as one beat.
            this._v4EnableExpanded = true;
        }
    }
    // Surfacing approach for the PEC card. Six variants today:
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
    //   'v3'-'v5'      : See the individual `isV3`/`isV4`/`isV5`
    //                    getters further down for the DOM-position
    //                    and layout differences.
    //
    //   'v6'           : Borderless, flush-in-body PEC block.
    //                    Same v2 lifecycle (kept mounted, shrink
    //                    to title tile, click-to-expand) but with
    //                    no card chrome — no border, no
    //                    background fill, no border-radius. Just
    //                    the amber info-icon + title, a hairline
    //                    divider, and the step rows. Once every
    //                    PEC step completes, the block shrinks to
    //                    a title-only row ("Prerequisites
    //                    Completed" + neutral-grey filled-check
    //                    circle, no ready-badge). Currently used
    //                    on the Patient Triage template on the
    //                    Agentforce for Healthcare feature page
    //                    (Figma 22610:1060584 / 1061404 / 1062246).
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
    //
    // Implemented as a get/set pair so we can catch the true →
    // false edge (i.e. the feature-page main Turn On just
    // completed) and kick off a smooth slide-in reveal on the v7
    // PEC card, which is only mounted while `blocked` is false
    // (see `showPecContainer`). Without this, the PEC wrap pops
    // into the layout at full height the instant unblocking
    // renders, which reads as jarring to the eye. Mount-time
    // hydration (first setter call) adopts silently via
    // `_blockedInitialized` so a revisit to a page whose Feature
    // Turn On was already completed on a prior visit doesn't
    // replay the reveal.
    _blockedInternal = false;
    _blockedInitialized = false;
    // Flag consumed by renderedCallback to run the PEC unlock
    // animation on the render after `showPecContainer` commits
    // true. Cleared inside `_runPecUnlockAnimation` once the
    // wrap element is found and the transition is kicked off.
    _needsPecUnlockAnimation = false;
    _pecUnlockCleanupTimer = null;

    @api
    get blocked() {
        return this._blockedInternal;
    }
    set blocked(value) {
        const next = this._bool(value);
        if (!this._blockedInitialized) {
            this._blockedInternal = next;
            this._blockedInitialized = true;
            return;
        }
        if (next === this._blockedInternal) return;
        this._blockedInternal = next;
        // Only the true → false edge (unblocking) triggers the
        // reveal. Blocking (false → true) unmounts the PEC card
        // via showPecContainer; a symmetric collapse animation
        // would require freezing the wrap's height mid-flight
        // before the LWC unmount, which needs a matching
        // `_needsPecLockAnimation` + additional collapse method.
        // Not implemented because in normal use the Feature Turn
        // On is one-way (once completed, stays completed for the
        // session), so the reverse edge doesn't fire during
        // ordinary flow.
        if (!next && this.isV7) {
            this._needsPecUnlockAnimation = true;
        }
    }

    // Dependency-icon controls. `hasDependency` renders the amber
    // warning glyph next to the title; `dependencyTooltip` is the
    // plain-text label shown inside the sfg-tooltip pill that
    // appears on click. Default copy is intentionally generic —
    // Agentforce pages override with feature-specific wording via
    // the `dependency-tooltip` attribute.
    @api hasDependency = false;
    @api dependencyTooltip =
        'Turn on the main section first to activate this template.';

    // Click-toggle visibility state for the dependency tooltip.
    // Owned internally so consumers only need to supply the label;
    // click-away and Escape close via document listeners bound in
    // connectedCallback below.
    _showDependencyTip = false;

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
    // Re-render trigger for the v2/v6 "tile → re-expanded" flip.
    // The handler that mutates `_v2Expanded` (handlePecV2HeaderClick)
    // was originally written under the assumption that nothing in
    // the template reads `_v2Expanded`, so it doesn't try to force
    // a re-render — see the long-form comment on that handler.
    // v6's `pecWrapClass` NOW reads `_v2Expanded` (transitively via
    // isV2Expanded) to drop the `_tile` modifier class when the user
    // re-expands the completed tile, and dropping that class is what
    // restores the body's border-top divider between the title and
    // the completed steps (matches Figma 22610:1061674).
    // LWC's plain-class-field reactivity has proven unreliable for
    // that chained-getter read across HMR reloads, so we bump this
    // counter in the click handler and READ it inside pecWrapClass
    // as an explicit reactive dependency. Cost is one integer +.
    _v6RenderRev = 0;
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

    // ─────────────────────────────────────────────────────────────
    // v3 PEC — shares v2's state machine
    //
    // Approach 3 renders the same amber-warning PEC card as v1,
    // but INSIDE the template body (top of body, above post-turn-
    // on steps) rather than as a sibling above the template
    // header. On mount, the template auto-expands (via a `toggle`
    // event fired from connectedCallback) if it has pending PEC
    // — otherwise the disabled Turn On toggle would sit there
    // with no visible explanation.
    //
    // Post-completion behaviour is IDENTICAL to v2: the wrap
    // stays mounted forever and shrinks to a "Prerequisites
    // Completed" title-only tile that the user can click to
    // expand and see the completed steps. The two paths share:
    //   • `_v2Collapsed` / `_v2Expanded` state flags
    //   • `_runV2CollapseSequence` / `_runV2ShrinkAnimation` /
    //     `_runV2ExpandAnimation` / `_runV2ReCollapseAnimation`
    //   • `handlePecV2HeaderClick` handler
    // — all of which query `.sfg-tsec__pec-wrap`, a class that
    // the v3 inline wrap carries alongside its own `_v3`
    // modifier, so the same DOM query lands on either wrap
    // interchangeably.
    // ─────────────────────────────────────────────────────────────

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
        // v2, v3, and v6 share the same collapse-to-title-tile
        // sequence. v2 renders the tile as a sibling above the
        // template header; v3 renders it inside the template
        // body; v6 renders as a sibling above the header (like
        // v2) but with no card chrome. The DOM difference is
        // handled by whichever wrap (outer for v2/v6, inline for
        // v3) exists at query time — all three carry the
        // `.sfg-tsec__pec-wrap` class the animation methods look
        // for.
        if (
            this.pecApproach === 'v2' ||
            this.pecApproach === 'v3' ||
            this.pecApproach === 'v6' ||
            this.pecApproach === 'v7'
        ) {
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
        // Dependency-tooltip: bind window-level click + Escape
        // listeners so a click anywhere outside the trigger closes
        // an open tooltip, and Escape closes for keyboard users.
        // Mirrors the sfg-section dependency-tooltip pattern.
        window.addEventListener('click', this._handleWindowClick, true);
        window.addEventListener('keydown', this._handleWindowKeydown);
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
            (this.pecApproach === 'v2' ||
                this.pecApproach === 'v3' ||
                this.pecApproach === 'v6' ||
                this.pecApproach === 'v7') &&
            this._bool(this.hasPec) &&
            this._bool(this.pecCompleted)
        ) {
            // Same "already done on a prior visit" hydration as
            // v2 — mount straight into the collapsed
            // "Prerequisites Completed" tile without playing the
            // shrink animation. For v3 the actual initial-clamp
            // only runs if the body is currently expanded (the
            // inline wrap only exists in the DOM then); if the
            // body is collapsed the renderedCallback safety
            // re-clamp catches the wrap on the render pass
            // where the user expands it later.
            this._v2Collapsed = true;
            this._needsV2InitialClamp = true;
        }
        // v3 auto-expand: on mount, if a v3 template has pending
        // PEC and is currently collapsed, fire the same `toggle`
        // event the chevron would fire so the parent opens the
        // body. Deferred to microtask so the parent's initial
        // render commits before we ask it to mutate state.
        //
        // Rationale: without this the user sees a disabled Turn
        // On toggle with no visible reason. With auto-expand the
        // yellow PEC card is right there the instant the page
        // paints, making the "complete these first" ask obvious.
        //
        // Guard is one-shot per mount; if the user manually
        // collapses the template afterward we respect that.
        if (
            this.pecApproach === 'v3' &&
            this._bool(this.hasPec) &&
            !this._bool(this.pecCompleted) &&
            !this._bool(this.expanded)
        ) {
            Promise.resolve().then(() => {
                if (!this.isConnected) return;
                if (this._bool(this.expanded)) return;
                this.dispatchEvent(
                    new CustomEvent('toggle', {
                        detail: { templateId: this.templateId },
                        bubbles: true,
                        composed: true,
                    }),
                );
            });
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
        // v3 remount safety re-clamp — when the template body
        // was previously collapsed and the user re-expands it,
        // the inline PEC wrap remounts as a fresh DOM node with
        // no inline max-height. If we're already in the
        // collapsed-tile state (`_v2Collapsed=true`) but the
        // user hasn't clicked to expand the tile
        // (`_v2Expanded=false`), re-apply the clamp so the tile
        // renders at its collapsed height on this render pass
        // instead of momentarily flashing at natural height and
        // then snapping down.
        //
        // Only meaningful for v3 (v2's outer wrap never
        // unmounts), but the check is cheap and safe for v2 too:
        // v2's wrap already carries an inline max-height after
        // its first shrink, so the `!wrap.style.maxHeight` guard
        // short-circuits.
        if (this._v2Collapsed && !this._v2Expanded) {
            const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
            if (wrap && !wrap.style.maxHeight) {
                this._runV2InitialClamp();
            }
        }
        // Body-reveal animation. The setter flagged this on the
        // false → true edge of `expanded`; we run it here because
        // the .sfg-tsec__body element only mounts once `showBody`
        // (= isExpanded) commits. Dispatched BEFORE the steps
        // animation on purpose — if both flags happen to fire on
        // the same tick (rare: activated + expanded flipping
        // together), the outer body animation snapshots its
        // natural height while the inner steps are still at
        // their natural size, then the steps animation takes
        // over on the child. Running them in the wrong order
        // would have the body measure while the steps are
        // already clamped to zero, undersizing the body's
        // target.
        if (this._needsBodyAppearAnimation) {
            this._runBodyAppearAnimation();
        }
        // Steps-reveal animation. The setter flagged this on the
        // false → true edge of turnOnActivated; we run it here
        // because the .sfg-tsec__steps element only mounts once
        // the render triggered by that state change commits. The
        // method clears the flag itself (guarded on element
        // presence) so a same-tick re-render can't double-fire it.
        if (this._needsStepsAppearAnimation) {
            this._runStepsAppearAnimation();
        }
        // v7 PEC-unlock animation. The `blocked` setter flagged
        // this on the true → false edge (Feature Turn On just
        // completed); we run it here because the .sfg-tsec__pec-
        // wrap element only mounts once `showPecContainer`
        // commits true — which itself only flips true on this
        // render, since it reads `isBlocked` from the same
        // setter that fired the flag. Method clears the flag
        // internally when it finds the wrap so a same-tick re-
        // render can't double-fire it.
        if (this._needsPecUnlockAnimation) {
            this._runPecUnlockAnimation();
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
        // v2 = +20 to leave breathing room for the underlined
        // "Prerequisites Completed" title (2px underline-offset
        // + 1px thickness + text descenders).
        // v3 = +16 to match the v3 card's symmetric 16px
        // padding-bottom (see `.sfg-tsec__pec-wrap_v3 > .sfg-tsec__pec`
        // in templateSection.css).  Keeping buffer == padding-bottom
        // means max-height clamps to pec.offsetHeight exactly — the
        // tile shows the full 16px whitespace under the title without
        // clipping, and the natural + clamped heights match so no
        // sub-pixel rounding creates a visible seam.
        const buffer = this.isV3 ? 16 : 20;
        return headerBottom - pecTop + buffer;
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

    /**
     * Steps-reveal — post-turn-on. Runs on the render that
     * follows the turnOnActivated setter flipping the flag on the
     * false → true edge. Slides the .sfg-tsec__steps container
     * in from height 0 → natural + opacity 0 → 1 so the PEC card
     * (v3, sitting below it in visual order via CSS `order: 1`)
     * gets pushed down smoothly instead of jumping.
     *
     * Design:
     *   • Measures the container's natural offsetHeight + its
     *     computed padding-top / padding-bottom / border-top-width
     *     so we can clamp all four to zero on the starting frame
     *     and animate them back to natural on the target frame.
     *     Clamping padding + border too (not just max-height) is
     *     what makes the starting height _actually_ 0 — otherwise
     *     the padding-top (32px in the v3-activated layout) would
     *     hold the container open a fixed amount even with
     *     max-height: 0 and overflow: hidden.
     *   • Duration 400ms, ease-out. Long enough for the eye to
     *     track the push-down, short enough to stay snappy.
     *   • overflow: hidden during the animation keeps the
     *     children clipped as the container grows; cleaned up
     *     after so the finished layout can breathe normally
     *     (some sfg-step children have focus rings that
     *     legitimately extend beyond their box).
     *   • Cleanup runs on `transitionend` (with a setTimeout
     *     fallback) so we don't leave inline styles behind that
     *     would compete with the stylesheet's normal rules.
     */
    _runStepsAppearAnimation() {
        const steps = this.template.querySelector('.sfg-tsec__steps');
        // Guard: the flag can fire before the element is on the
        // page (e.g. body collapsed → post-turn-on steps aren't
        // slotted in this render). Keep the flag set so the next
        // renderedCallback (when the body opens) picks it up.
        if (!steps) return;
        this._needsStepsAppearAnimation = false;
        // Snapshot the natural layout so we can restore it on the
        // target frame. getComputedStyle reads the fully-resolved
        // values, so we correctly capture whatever the cascade
        // applied for this exact context (v3-activated is 32px
        // top; other layouts may differ).
        const cs = window.getComputedStyle(steps);
        const naturalHeight = steps.offsetHeight;
        const naturalPadTop = cs.paddingTop;
        const naturalPadBottom = cs.paddingBottom;
        const naturalBorderTopWidth = cs.borderTopWidth;
        // Start frame: clamp everything to zero and hide.
        // transition:none prevents the browser from animating the
        // implicit style change from "unset" to "0" — we only want
        // the second setter to be animated.
        steps.style.transition = 'none';
        steps.style.overflow = 'hidden';
        steps.style.maxHeight = '0px';
        steps.style.paddingTop = '0px';
        steps.style.paddingBottom = '0px';
        steps.style.borderTopWidth = '0px';
        steps.style.opacity = '0';
        // Force reflow so the browser commits the start frame as
        // the transition origin BEFORE we set the target below.
        void steps.offsetHeight;
        requestAnimationFrame(() => {
            if (!steps.isConnected) return;
            steps.style.transition =
                'max-height 400ms ease-out, ' +
                'padding-top 400ms ease-out, ' +
                'padding-bottom 400ms ease-out, ' +
                'border-top-width 400ms ease-out, ' +
                'opacity 300ms ease-out';
            steps.style.maxHeight = `${naturalHeight}px`;
            steps.style.paddingTop = naturalPadTop;
            steps.style.paddingBottom = naturalPadBottom;
            steps.style.borderTopWidth = naturalBorderTopWidth;
            steps.style.opacity = '1';
        });
        // Cleanup: strip every inline style once the animation
        // lands so the stylesheet takes over normally. The
        // fallback timer covers cases where the transitionend
        // never fires (element removed mid-animation, tab
        // backgrounded, etc.). 450ms = 400ms animation + 50ms
        // slack for the final paint.
        const cleanup = () => {
            if (!steps.isConnected) return;
            steps.style.transition = '';
            steps.style.overflow = '';
            steps.style.maxHeight = '';
            steps.style.paddingTop = '';
            steps.style.paddingBottom = '';
            steps.style.borderTopWidth = '';
            steps.style.opacity = '';
        };
        const onEnd = (event) => {
            if (event.propertyName !== 'max-height') return;
            steps.removeEventListener('transitionend', onEnd);
            cleanup();
        };
        steps.addEventListener('transitionend', onEnd);
        clearTimeout(this._stepsAppearCleanupTimer);
        this._stepsAppearCleanupTimer = setTimeout(() => {
            steps.removeEventListener('transitionend', onEnd);
            cleanup();
        }, 450);
    }

    /**
     * Body-reveal — collapsed → expanded. Runs on the render
     * that follows the `expanded` setter flipping the flag on
     * the false → true edge. Slides the whole `.sfg-tsec__body`
     * open from height 0 → natural, so the transition from
     * "closed" to "open" (whether triggered by a manual chevron
     * click, or by the main-feature Turn On auto-expanding the
     * first template) plays as a smooth accordion rather than
     * a pop.
     *
     * Same pattern as _runStepsAppearAnimation:
     *   • Snapshot natural offsetHeight + computed
     *     border-top-width so we can zero them on the starting
     *     frame and restore them on the target frame. Padding is
     *     always 0 on .sfg-tsec__body itself (children own their
     *     leading padding), so we don't animate padding here.
     *     margin-left is preserved (32px alignment to the header
     *     text column, per templateSection.css).
     *   • 400ms ease-out. Longer than a chevron-click accordion
     *     would need (300ms), but the body typically contains
     *     the PEC card + resources, so the extra 100ms gives the
     *     eye time to track everything opening at once without
     *     feeling laggy.
     *   • overflow: hidden clips children as the container
     *     grows; cleaned up on transitionend so focus rings and
     *     tooltips can extend past the box afterwards.
     */
    _runBodyAppearAnimation() {
        const body = this.template.querySelector('.sfg-tsec__body');
        // Guard: if the body isn't in the DOM yet (edge case:
        // parent gated the whole component behind a switch that
        // hasn't flipped on this render), keep the flag set so
        // the next renderedCallback picks it up.
        if (!body) return;
        this._needsBodyAppearAnimation = false;
        const cs = window.getComputedStyle(body);
        const naturalHeight = body.offsetHeight;
        const naturalBorderTopWidth = cs.borderTopWidth;
        // Start frame — clamp max-height + border to zero and
        // hide. transition:none prevents an implicit animation
        // from the "unset" prior value to the "0" we're setting.
        body.style.transition = 'none';
        body.style.overflow = 'hidden';
        body.style.maxHeight = '0px';
        body.style.borderTopWidth = '0px';
        body.style.opacity = '0';
        void body.offsetHeight;
        requestAnimationFrame(() => {
            if (!body.isConnected) return;
            body.style.transition =
                'max-height 400ms ease-out, ' +
                'border-top-width 400ms ease-out, ' +
                'opacity 300ms ease-out';
            body.style.maxHeight = `${naturalHeight}px`;
            body.style.borderTopWidth = naturalBorderTopWidth;
            body.style.opacity = '1';
        });
        const cleanup = () => {
            if (!body.isConnected) return;
            body.style.transition = '';
            body.style.overflow = '';
            body.style.maxHeight = '';
            body.style.borderTopWidth = '';
            body.style.opacity = '';
        };
        const onEnd = (event) => {
            if (event.propertyName !== 'max-height') return;
            body.removeEventListener('transitionend', onEnd);
            cleanup();
        };
        body.addEventListener('transitionend', onEnd);
        clearTimeout(this._bodyAppearCleanupTimer);
        this._bodyAppearCleanupTimer = setTimeout(() => {
            body.removeEventListener('transitionend', onEnd);
            cleanup();
        }, 450);
    }

    /**
     * v7-only PEC unlock slide-in.  Mirrors
     * `_runBodyAppearAnimation` — the wrap is only in the DOM
     * on the render AFTER `showPecContainer` flips true, so the
     * setter flags this on the true → false `blocked` edge and
     * we run it here from renderedCallback once the wrap has
     * mounted and its slot content (PEC steps projected by the
     * parent) has committed.
     *
     * Timeline:
     *   • Measure the wrap's natural height + margin-bottom.
     *   • Snap to `max-height: 0`, `margin-bottom: 0`, `opacity:
     *     0` with `transition: none` and force a reflow so the
     *     browser commits those as the start-of-transition
     *     values.
     *   • In the next animation frame, restore the natural
     *     max-height / margin-bottom / opacity with a matching
     *     transition. The wrap slides down into place while its
     *     content fades in.
     *   • overflow: hidden clips the growing content so nothing
     *     escapes the box mid-animation; cleared on transitionend.
     *
     * 400ms ease-out matches the body-appear animation so the
     * unlock reads as a single co-ordinated reveal when the
     * user hits "activate" on the Main Turn On and multiple
     * templates unlock at once.
     */
    _runPecUnlockAnimation() {
        const wrap = this.template.querySelector('.sfg-tsec__pec-wrap');
        if (!wrap) return;
        this._needsPecUnlockAnimation = false;
        const cs = window.getComputedStyle(wrap);
        const naturalHeight = wrap.offsetHeight;
        const naturalMarginBottom = cs.marginBottom;
        wrap.style.transition = 'none';
        wrap.style.overflow = 'hidden';
        wrap.style.maxHeight = '0px';
        wrap.style.marginBottom = '0px';
        wrap.style.opacity = '0';
        void wrap.offsetHeight;
        requestAnimationFrame(() => {
            if (!wrap.isConnected) return;
            wrap.style.transition =
                'max-height 400ms ease-out, ' +
                'margin-bottom 400ms ease-out, ' +
                'opacity 300ms ease-out';
            wrap.style.maxHeight = `${naturalHeight}px`;
            wrap.style.marginBottom = naturalMarginBottom;
            wrap.style.opacity = '1';
        });
        const cleanup = () => {
            if (!wrap.isConnected) return;
            wrap.style.transition = '';
            wrap.style.overflow = '';
            wrap.style.maxHeight = '';
            wrap.style.marginBottom = '';
            wrap.style.opacity = '';
        };
        const onEnd = (event) => {
            if (event.propertyName !== 'max-height') return;
            wrap.removeEventListener('transitionend', onEnd);
            cleanup();
        };
        wrap.addEventListener('transitionend', onEnd);
        clearTimeout(this._pecUnlockCleanupTimer);
        this._pecUnlockCleanupTimer = setTimeout(() => {
            wrap.removeEventListener('transitionend', onEnd);
            cleanup();
        }, 450);
    }

    disconnectedCallback() {
        // Detach dependency-tooltip window listeners so multiple
        // template sections don't leave stale click/keydown handlers
        // attached after route changes.
        window.removeEventListener('click', this._handleWindowClick, true);
        window.removeEventListener('keydown', this._handleWindowKeydown);
        // Clear collapse-sequence timers so a mid-flight navigate
        // away doesn't fire a state mutation against a detached
        // component and leave a stale timer running.
        clearTimeout(this._pecPreDelayTimer);
        clearTimeout(this._pecCollapseEndTimer);
        clearTimeout(this._pecAutoExpandTimer);
        clearTimeout(this._v2ShrinkEndTimer);
        clearTimeout(this._v2LabelSwapTimer);
        clearTimeout(this._stepsAppearCleanupTimer);
        clearTimeout(this._bodyAppearCleanupTimer);
        clearTimeout(this._pecUnlockCleanupTimer);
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

    /** True when this template uses the v3 (PEC inside body) PEC
     *  surfacing pattern. The outer sibling PEC card is
     *  suppressed and the same yellow card is rendered at the
     *  top of the template body instead. */
    get isV3() {
        return this.pecApproach === 'v3';
    }

    /** True when this template uses the v4 (flat PEC + nested
     *  "Enable {templateName}" sub-collapsible) pattern. In this
     *  variant:
     *    • The PEC card WRAPPER is dropped entirely — prerequisite
     *      steps sit directly under the template header between
     *      two hairline dividers, styled as regular sfg-step rows.
     *    • The template's Turn On toggle moves OUT of the main
     *      header row and INTO a nested sub-section titled "Enable
     *      {templateName}" that also hosts the post-turn-on
     *      automation steps.
     *    • Post-turn-on steps therefore render inside the sub-
     *      section (not as the standard `.sfg-tsec__steps` block),
     *      shown/hidden by the sub-section's own chevron. See
     *      Figma node 22051-65800 for the reference layout. */
    get isV4() {
        return this.pecApproach === 'v4';
    }

    /** True when this template uses the v5 (nested PEC
     *  collapsible with no card wrapper) pattern. In this
     *  variant:
     *    • The main header Turn On toggle is KEPT (unlike v4) —
     *      the toggle still owns activation.
     *    • Inside the template body the PEC renders as a nested
     *      "Complete the Prerequisites steps" collapsible with its
     *      own chevron + title + sub-description + step list. No
     *      coloured card wrapper — just the chevron row and the
     *      steps below.
     *    • The PEC collapsible defaults to EXPANDED before
     *      activation (so users can see what to complete) and
     *      auto-collapses to a chevron-only row after activation
     *      (so post-turn-on steps take visual focus). Users can
     *      toggle either way manually.
     *    • Post-turn-on steps render ABOVE the PEC collapsible
     *      after activation, so the "active work" list sits at the
     *      top of the body while the "history" of completed
     *      prereqs sits beneath it.
     *    See Figma node 22558-69283 for the three-state reference. */
    get isV5() {
        return this.pecApproach === 'v5';
    }

    /** True when this template uses the v6 (borderless, flush-in-
     *  body) PEC surfacing. v6 shares v2's lifecycle exactly (kept
     *  mounted, shrink-to-title-tile, click-to-expand) but drops
     *  the card chrome — no border, no fill, no radius — so the
     *  block reads as an in-flow section rather than a floating
     *  card. Also swaps the collapsed-state check icon to a
     *  neutral-grey filled circle and suppresses the "You can now
     *  turn on the template" ready badge. See Figma frames
     *  22610:1060584 (pending), 22610:1061404 (steps complete but
     *  still expanded), and 22610:1062246 (collapsed) for the
     *  three-state reference. */
    get isV6() {
        return this.pecApproach === 'v6';
    }

    /** True when this template uses the v7 (borderless, flush-in-
     *  body, NO info-icon on the pending title) PEC surfacing.
     *  v7 is a like-for-like copy of v6 with one visual delta:
     *  the amber `utility:info` glyph on the pending title is
     *  suppressed entirely, so the "Complete Prerequisite Steps
     *  to Enable {template}" copy stands alone in the header
     *  row.  The completed-state neutral-grey check icon still
     *  appears (v6's showPecCheckIcon branch also fires for v7),
     *  so the header still has an icon column once the tile
     *  collapses.
     *
     *  Everything else — lifecycle (kept mounted, shrink-to-
     *  title tile, click-to-re-expand), borderless flush-in-body
     *  wrap, no-ready-badge, and PEC step generation for slot 0
     *  — is inherited unchanged from v6.  Manufacturing's
     *  "Production Alert Triage" template is the first opt-in.
     */
    get isV7() {
        return this.pecApproach === 'v7';
    }

    /** True once the shrink-to-title-tile sequence has fully
     *  landed: shrink + 400ms hold complete, header copy has
     *  swapped to "Prerequisites Completed" and the icon to a
     *  green check. Toggle unlocks at this same moment.
     *
     *  Semantically "the PEC tile is in its collapsed
     *  Prerequisites-Completed form" — both v2 (outer sibling
     *  tile) and v3 (inline-in-body tile) share this state.
     *  Kept named `isV2Collapsed` to avoid churning every
     *  downstream getter reference; extended to also fire for
     *  v3, v6, and v7 via the shared `_v2Collapsed` flag. */
    get isV2Collapsed() {
        return (
            (this.isV2 || this.isV3 || this.isV6 || this.isV7) &&
            this._v2Collapsed
        );
    }

    /** True when the collapsed tile has been clicked open to
     *  reveal the read-only completed steps. False by default —
     *  the tile opens collapsed after completion (and stays
     *  collapsed on refresh). Applies to both v2 and v3 via
     *  isV2Collapsed above. */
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
        // v3 renders its PEC card INSIDE the template body via
        // `showPecInline` — the outer sibling wrap is always
        // suppressed. Bailing here is what visually distinguishes
        // v3 from v1: same yellow card, different DOM home.
        if (this.isV3) return false;
        // v4 has NO PEC card at all — prerequisite steps render
        // flatly inside the body via `showPecFlat`. Suppress the
        // outer wrap so neither the yellow (v1) nor white (v2)
        // card competes with the flat layout.
        if (this.isV4) return false;
        // v5 also has no outer PEC card — the PEC renders inside
        // the body as a nested collapsible via `showPecV5`.
        if (this.isV5) return false;
        // v2 keeps the PEC card mounted for the entire lifetime
        // of the template — the "completed" state is a visual
        // transform of the same card (title-only row with the
        // swapped copy + icon), not an unmount.
        if (this.isV2) return true;
        // v6 shares v2's "kept mounted forever" behaviour — the
        // only difference is the outer wrap has no card chrome
        // (see .sfg-tsec__pec-wrap_v6). Same shrink-to-title
        // tile, same click-to-expand on the collapsed header.
        if (this.isV6) return true;
        // v7 is a like-for-like copy of v6 (borderless wrap, kept
        // mounted forever, shrink-to-title tile) with the one
        // visual delta being the suppressed info icon on the
        // pending title — handled downstream via hasPecIcon /
        // showPecWarningIcon.
        //
        // Additional v7-only gate: hide the PEC card entirely
        // (title + step slot) while the parent's `blocked` flag
        // is true — i.e. while the feature-page main Turn On
        // section is still incomplete. This enforces a strict
        // ordering on Agentforce pages — Feature Turn On → PEC
        // steps → template Turn On — instead of the v6 default
        // of "show the PEC preview but disable interaction."
        // The parent (page/feature) already passes `blocked=
        // {templatesBlockedByFeatureTurnOn}` for every template
        // so this getter reads a live value; once the Feature
        // Turn On completes, `blocked` flips to false and the
        // wrap remounts on the next render cycle. The template
        // section body still renders the (disabled) Turn On
        // toggle row so users see the dependency icon /
        // tooltip guiding them back to the top-level section.
        if (this.isV7) return !this.isBlocked;
        if (!this.isPecCompleted) return true;
        return this._pecInPreDelay || this._pecCollapsing;
    }

    /** Mirror of showPecContainer but for the v3 inline PEC card
     *  that lives at the top of the template body. Only v3 uses
     *  this slot; v1/v2 always return false. Always true while
     *  hasPec is true — v3 shares v2's "kept mounted, shrinks
     *  to title tile" post-completion behaviour, so the same
     *  wrap needs to be around for the tile to render into. */
    get showPecInline() {
        if (!this.isHasPec) return false;
        if (!this.isV3) return false;
        return true;
    }

    /** CSS class list for the OUTER PEC wrap. v6 layers the
     *  `_v6` modifier so the wrap strips its border / fill /
     *  radius and reads as a flush-in-body block (per Figma
     *  22610:1060584). v1 / v2 keep the base bordered card
     *  chrome. v3 renders through a different wrap path (see
     *  showPecInline) and never lands here.
     *
     *  Additionally emits `_tile` when v6 is in its POST-
     *  COMPLETION collapsed-tile state AND the user hasn't
     *  clicked the tile open to review completed steps. This
     *  is the "just a title-only row visible" state, and CSS
     *  uses `_tile` to suppress the body's own top divider
     *  (declared on `.sfg-tsec__pec-body`) so the wrap's
     *  border-bottom is the SOLE hairline in view — otherwise
     *  the doubled dividers (body's `border-top` peeking above
     *  the fold + wrap's `border-bottom` right below the
     *  header) read as two lines a few pixels apart. When the
     *  user re-expands to review, `isV2Expanded` flips true,
     *  `_tile` drops off, and the body's top divider is
     *  restored (single divider between title and the
     *  completed steps, matching the Figma spec for the
     *  reopened state). */
    get pecWrapClass() {
        // Reactive-dependency sink — reading `_v6RenderRev` here
        // registers it as a template dependency, so bumping the
        // counter in handlePecV2HeaderClick forces LWC to re-run
        // this getter and update the DOM class attribute.  Without
        // this, LWC has been observed to skip the re-render for the
        // `_tile` toggle on the tile → re-expanded flip (see the
        // field comment on _v6RenderRev).
        void this._v6RenderRev;
        const classes = ['sfg-tsec__pec-wrap'];
        // v7 shares v6's borderless flush-in-body wrap styling
        // exactly, so it also mounts the `_v6` modifier class
        // rather than declaring its own duplicate CSS block. The
        // one v7-specific delta (suppressed info icon on the
        // pending title) lives in hasPecIcon / showPecWarningIcon
        // and does not need its own wrap variant.
        if (this.isV6 || this.isV7) classes.push('sfg-tsec__pec-wrap_v6');
        if (
            (this.isV6 || this.isV7) &&
            this.isV2Collapsed &&
            !this.isV2Expanded
        ) {
            classes.push('sfg-tsec__pec-wrap_tile');
        }
        return classes.join(' ');
    }

    /** CSS class list for the OUTER PEC header icon slot. v2, v6,
     *  and v7 layer the `_v2` modifier so the slot grows to 20px
     *  tall and the SVG inside occupies the full 20×20 (per Figma
     *  22608:102561 for v2, 22610:1060584 for v6 — both use the
     *  SLDS utility:info glyph at 20px). v1 keeps the base
     *  24w×18h slot + 18×18 warning SVG.
     *
     *  v7 shares the 20px slot with v6 for the collapsed-state
     *  check icon path (still rendered — v7's info-icon
     *  suppression only applies to the pending state). Keeping
     *  the slot on the same rhythm as v6 means the two variants
     *  read as siblings once both cards are on the same page. */
    get pecIconWrapClass() {
        const classes = ['sfg-tsec__pec-icon'];
        if (this.isV2 || this.isV6 || this.isV7) {
            classes.push('sfg-tsec__pec-icon_v2');
        }
        return classes.join(' ');
    }

    /** True when the outer PEC header should render an icon slot
     *  at all. v1–v6 always render one (warning glyph in the
     *  pending state, success check in the collapsed state); v7
     *  suppresses the pending-state info icon entirely, so the
     *  slot only mounts once the tile collapses and the success
     *  check needs a home.
     *
     *  Wiring the entire icon `<span>` in an lwc:if on this
     *  getter (rather than just returning false from
     *  showPecWarningIcon) means the pending-state title lands
     *  flush-left without the empty icon column's 12px gap
     *  pushing it inward. Once the tile collapses the icon slot
     *  re-mounts, gap re-applies, and the check + title read as
     *  the standard v6-family row. */
    get hasPecIcon() {
        if (this.isV7) return this.showPecCheckIcon;
        return this.showPecWarningIcon || this.showPecCheckIcon;
    }

    /** CSS class list for the outer PEC container. `_v2` swaps the
     *  amber warning tint for a white surface (Sales Emails only).
     *  Collapsed vs. expanded body visibility is driven entirely
     *  by the wrapper's max-height clipping (declared inline by
     *  the JS animation), so we don't need per-state modifier
     *  classes here — the class only differentiates v1 vs. v2. */
    get pecContainerClass() {
        const classes = ['sfg-tsec__pec'];
        // `_v2` is the light/white-surface modifier — swaps the
        // amber warning tint for pure white so the card reads as
        // "info tile" rather than "warning".  Applied to v2
        // (matches Sales Emails Figma) and v3 (user asked for
        // the marketing page's inline card to share v2's visual
        // treatment). The class name is kept as-is to avoid
        // churning the many CSS references; think of it as
        // "post-v1 light variant" that both approaches opt into.
        if (this.isV2 || this.isV3) classes.push('sfg-tsec__pec_v2');
        // v6 gets its own modifier so the CSS can strip the
        // padding + surface treatments v2 keeps (v6 is
        // borderless + flush; v2 is a bordered white card).
        // The class name is deliberately separate rather than
        // extending `_v2` so the two variants can drift on
        // future padding / typography tweaks without stepping
        // on each other. v7 reuses the same modifier: its only
        // delta from v6 is the suppressed pending-state info
        // icon (handled at the icon-slot level), so it shares
        // the flush-in-body container styling verbatim.
        if (this.isV6 || this.isV7) classes.push('sfg-tsec__pec_v6');
        return classes.join(' ');
    }

    /** Header for the yellow PEC container. Consumers can override
     *  via `pec-title`; otherwise falls back to the Figma pattern
     *  "Complete Prerequisite Steps to Enable {templateName}". Used
     *  as the a11y label for the whole section — the visible title is
     *  rendered from `pecTitleLead` + `pecTitleEmphasis` so we can
     *  bold only the trailing clause (Figma 22374:865300). */
    get resolvedPecTitle() {
        if (this.pecTitle) return this.pecTitle;
        // Keep the a11y label in sync with the visible title so
        // screen readers hear the same copy sighted users see —
        // v7's quieter "Complete the Prerequisite" (no template-
        // name tail) is the label for v7 templates as well.
        if (this.isV7) return 'Complete the Prerequisite';
        return `Complete Prerequisite Steps to Enable ${this.sectionTitle}`;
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
        // v7 uses a quieter, template-agnostic pending title —
        // "Complete the Prerequisite" — with no "Enable
        // {templateName}" tail. Rendered whole in the lead span
        // so the emphasis span stays empty for v7 (see
        // pecTitleEmphasis below). Fits the v7 restraint theme:
        // no info icon on the pending row, no template-name
        // repetition either — the surrounding template header
        // already names the template.
        if (this.isV7) return 'Complete the Prerequisite';
        // Trailing space is intentional: the emphasis span sits
        // inline immediately after, and browsers collapse runs of
        // whitespace so this reads as one sentence.
        return 'Complete Prerequisite Steps to ';
    }

    /** Bold portion of the PEC title — "Enable {templateName}". Empty
     *  when a custom `pec-title` was provided or when the v2
     *  card has landed in its collapsed state (whole title lives
     *  in the lead span). Also empty for v7, whose pending title
     *  is a single-phrase "Complete the Prerequisite" with no
     *  bold-emphasis tail (see pecTitleLead). */
    get pecTitleEmphasis() {
        if (this.pecTitle) return '';
        if (this.isV2Collapsed) return '';
        if (this.isV7) return '';
        return `Enable ${this.sectionTitle}`;
    }

    /** CSS class list for the PEC title `<p>` element. Base class is
     *  always emitted; the `_v7` modifier layers on top for every
     *  v7 title state (both pending "Complete the Prerequisite" AND
     *  collapsed "Prerequisites Completed") so the whole v7 PEC row
     *  shares the outer template header's 18/32 SemiBold #181818
     *  treatment.
     *
     *  Applied in the collapsed state too — treating the pending
     *  and completed rows as one visual system, so the tile still
     *  reads as a peer heading of the template's own "Turn on
     *  {template}" title after prereqs are done. The click-to-
     *  re-expand affordance (underline, cursor: pointer) rides on
     *  `.sfg-tsec__pec-header_clickable`, which still fires in the
     *  collapsed state — combined with the SemiBold weight the
     *  title reads as a clearly interactive summary row. */
    get pecTitleClass() {
        const classes = ['sfg-tsec__pec-title'];
        if (this.isV7) classes.push('sfg-tsec__pec-title_v7');
        return classes.join(' ');
    }

    /** True while the header should render the amber warning glyph
     *  (the default). Swaps to the green success check the instant
     *  v2 lands its collapsed state.
     *
     *  v7 suppresses the pending-state info icon entirely (the one
     *  behavioral delta vs. v6), so this getter returns false for
     *  v7 in every state. The collapsed-state check icon still
     *  renders through showPecCheckIcon — v7 only opts out of the
     *  amber warning, not the whole icon column. */
    get showPecWarningIcon() {
        if (this.isV7) return false;
        return !this.isV2Collapsed;
    }

    /** True once the v2 collapse has finished — the header renders
     *  a green filled-circle check to signal "prerequisites done"
     *  and reinforce the swapped copy. */
    get showPecCheckIcon() {
        return this.isV2Collapsed;
    }

    /** True when the check-icon slot should render the green
     *  success-check fallback (v2 / v3). Independent lwc:if
     *  branches in the template use this getter INSTEAD of an
     *  lwc:else so a compile-time quirk in the current LWC version
     *  can't accidentally render the fallback for v6 or v7.
     *  Mutually exclusive with isV6 and isV7. */
    get showCheckFallback() {
        return !this.isV6 && !this.isV7;
    }

    /** "You can now turn on the template" callout badge, shown
     *  inside the PEC header row alongside the collapsed
     *  "Prerequisites Completed" title. Visible only while the
     *  collapsed tile is showing AND the template hasn't been
     *  activated yet — the moment the user flips the toggle on,
     *  the toggle itself becomes the visual proof the template is
     *  live, so the callout would just be stale reassurance.
     *
     *  Shared across v2 (outer sibling card) and v3 (inline card
     *  inside the body) because both share the same collapsed
     *  header structure via `isV2Collapsed`. */
    get showPecReadyBadge() {
        // v6's Figma spec (22610:1061404 / 1062246) doesn't
        // include the ready-badge in either the pre-collapse or
        // collapsed state — the neutral-grey check icon + the
        // now-enabled template toggle are what signal "ready to
        // turn on". Suppress here so v6 doesn't inherit the
        // v2/v3 badge by accident. v7 shares v6's visual system
        // so it inherits the same suppression.
        if (this.isV6 || this.isV7) return false;
        return this.isV2Collapsed && !this.isTurnOnActivated;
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
        // v3 now shares v2's "kept mounted, shrinks to
        // 'Prerequisites Completed' tile" post-completion UX.
        // The tile itself IS the read-only history affordance
        // (click to expand → completed steps), so a second
        // "Prerequisite Steps" mini collapsible would double-
        // count the same information.
        if (this.isV3) return false;
        // v4 puts prereqs in the flat list up top; there's no
        // post-completion "history" affordance to render here.
        if (this.isV4) return false;
        // v5 owns its own nested PEC collapsible (which itself
        // doubles as the post-completion history affordance),
        // so the classic mini collapsible would double up.
        if (this.isV5) return false;
        // v6 keeps its outer wrap mounted forever (same as
        // v2/v3) and the collapsed tile IS the read-only
        // history affordance — a mini here would just repeat.
        if (this.isV6) return false;
        // v7 shares v6's lifecycle exactly (kept mounted,
        // click-the-tile to review), so the same suppression
        // applies — no mini history affordance.
        if (this.isV7) return false;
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
        // v4 templates split the "Turn On" verb off the outer
        // header — the nested Enable sub-section owns the actual
        // toggle, and its header reads "Turn On {templateName}".
        // The outer header therefore drops the prefix and shows
        // just the raw name (e.g. "Client Insights"), so the two
        // rows don't stack two "Turn on ..." headings on top of
        // each other.
        if (this.isV4) return this.sectionTitle;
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
        // v2 / v3 shrink + label-swap hold: keep the toggle
        // disabled for the full 1000ms window that runs from
        // "last PEC step ticks over" to "'Prerequisites
        // Completed' copy lands". Unlocks the instant the header
        // swap fires (_v2Collapsed goes true), so the visual
        // "prerequisites done" moment and the toggle unlock read
        // as one beat. v2 and v3 share the same state flags so a
        // single guard covers both.
        if (
            this.isHasPec &&
            (this.isV2 || this.isV3) &&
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
     *  reads them as one system.
     *
     *  v4 note: the header-level loading swap is suppressed —
     *  the same loading state renders inside the nested "Enable"
     *  sub-section instead (see showV4EnableLoading). */
    get showTurnOnLoading() {
        return this.isLoading && !this.isV4;
    }

    /** Toggle button renders whenever we're NOT in loading.
     *  v4 hides the header toggle entirely — it lives inside the
     *  nested "Enable" sub-section. */
    get showTurnOnToggle() {
        return !this.isLoading && !this.isV4;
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
     *  links and the resource row per Figma 22341-857447.
     *
     *  v4 suppresses this rendering path entirely; post-turn-on
     *  steps for v4 render inside the nested "Enable" sub-section
     *  via `showV4EnableSteps` so the sub-section's chevron owns
     *  their show/hide.
     *
     *  v5 also suppresses it — post-turn-on steps for v5 render
     *  ABOVE the nested PEC collapsible via `showV5PostTurnOnSteps`,
     *  so the "active work" list is the top of the body while the
     *  completed prereqs collapse beneath it. */
    get showPostTurnOnSteps() {
        return (
            this.isExpanded &&
            this.isTurnOnActivated &&
            !this.isV4 &&
            !this.isV5
        );
    }

    // ─────────────────────────────────────────────────────────────
    //  v4 (Approach 4) — flat PEC + nested "Enable" sub-collapsible
    //
    //  Layout, top → bottom, inside .sfg-tsec__body when v4:
    //    1. Flat PEC steps       (showPecFlat)      — pre-activation
    //                                                  prereq list; no
    //                                                  coloured card
    //                                                  wrapper, just
    //                                                  sfg-step rows
    //                                                  between two
    //                                                  hairline
    //                                                  dividers.
    //    2. Enable sub-section   (showEnableSubsection) — a self-
    //                                                  contained mini
    //                                                  accordion with
    //                                                  its own chevron
    //                                                  + title + desc
    //                                                  + Turn On
    //                                                  toggle, and the
    //                                                  post-turn-on
    //                                                  automation
    //                                                  steps as its
    //                                                  body.
    //    3. Resources            (existing slot)
    //
    //  The sub-section's expanded state is component-local (`_v4
    //  EnableExpanded`) — not persisted; each fresh mount starts
    //  from the default.  Default is `false` (collapsed) so the
    //  template-body auto-expand triggered by
    //  `_autoExpandFirstTemplate` in feature.js doesn't cascade
    //  into a second layer of open accordion.  The sub-section
    //  header (chevron + title + description + toggle) stays
    //  visible either way — the toggle remains reachable so the
    //  user can activate without expanding — only the automation-
    //  steps preview is gated by this flag.
    // ─────────────────────────────────────────────────────────────

    _v4EnableExpanded = false;

    /** Whether the flat prerequisite step list renders in the
     *  body.  v4 templates that have PEC show it for the full
     *  lifetime of the template — even after every prereq is
     *  ticked over, the list stays put in-place so the user
     *  sees the completed rows (blue-filled circle + checkmark)
     *  rather than an empty gap where the list used to sit.
     *  Feature.js keeps projecting the PEC steps into the
     *  `pec-flat` slot regardless of completion, so nothing
     *  else needs to change for the "keep them visible" ask. */
    get showPecFlat() {
        return this.isV4 && this.isHasPec;
    }

    /** Whether the nested Enable sub-collapsible renders inside
     *  the body. v4 templates always show it; every other approach
     *  suppresses it (their Turn On toggle lives in the header
     *  row instead). */
    get showEnableSubsection() {
        return this.isV4;
    }

    get v4EnableExpanded() {
        return this._v4EnableExpanded;
    }

    /** Chevron on the Enable sub-section header. Same icon
     *  vocabulary as the main template chevron so the two
     *  affordances feel like one system. */
    get v4EnableChevronIcon() {
        return this._v4EnableExpanded ? CHEVRON_DOWN : CHEVRON_RIGHT;
    }

    /** Title shown next to the sub-section chevron. Reads
     *  "Turn On {templateName}" so it names the action the
     *  toggle beside it performs — pairs with the outer header
     *  dropping its own "Turn on " prefix (see `headerTitle`
     *  for the v4 branch), so the two rows read as "{name}" +
     *  "Turn On {name}" rather than doubling up the verb. */
    get v4EnableTitle() {
        return `Turn On ${this.sectionTitle || 'Agent Template'}`;
    }

    /** Short one-liner rendered under the sub-section title.
     *  Kept generic since v4 templates share the same "flip this
     *  toggle to activate the automation steps below" story. */
    get v4EnableDescription() {
        return 'Turn on this template to run the setup steps below.';
    }

    /** Whether the steps inside the Enable sub-section render.
     *  Requires both the outer template body AND the sub-section
     *  to be expanded — collapsing either hides the steps. */
    get showV4EnableSteps() {
        return this.isV4 && this.isExpanded && this._v4EnableExpanded;
    }

    /** v4 counterpart to showTurnOnLoading — the same loading row
     *  fires, but rendered inside the sub-section header instead
     *  of the main template header. */
    get showV4EnableLoading() {
        return this.isV4 && this.isLoading;
    }

    /** v4 counterpart to showTurnOnToggle. */
    get showV4EnableToggle() {
        return this.isV4 && !this.isLoading;
    }

    /**
     * Sub-section header click — toggle expand/collapse. The row
     * itself is the click target (so users can hit the whole
     * header, not just the chevron), which means the toggle
     * button inside needs to stopPropagation to avoid double-
     * firing. handleV4EnableTurnOnClick below already does that.
     */
    handleV4EnableToggleClick(event) {
        event.preventDefault();
        this._v4EnableExpanded = !this._v4EnableExpanded;
    }

    /**
     * Sub-section Turn On toggle click — dispatches the same
     * `turnon` event the header toggle would fire, so feature.js's
     * `handleTemplateTurnOn` handler picks it up without needing
     * to know the toggle moved. stopPropagation prevents the
     * outer header row's click handler from also toggling the
     * sub-section collapse on the same click.
     */
    handleV4EnableTurnOnClick(event) {
        event.preventDefault();
        event.stopPropagation();
        if (!this.toggleInteractive) return;
        this.dispatchEvent(
            new CustomEvent('turnon', {
                detail: { templateId: this.templateId },
                bubbles: true,
                composed: true,
            }),
        );
    }

    // ─────────────────────────────────────────────────────────────
    //  v4 sub-section dependency tooltip
    //
    //  Mirrors the main header's dependency-icon pattern
    //  (`isHasDependency` / `showDependencyTip` /
    //  `handleDependencyClick` up in the getter block below), but
    //  scoped to the Enable sub-section:  visible only when this
    //  is a v4 template with PEC and the PEC is not yet complete.
    //  Independent state (`_showEnableDependencyTip`) so opening
    //  the sub-section tooltip doesn't affect the main header
    //  tooltip and vice-versa; both tooltips share the same
    //  outside-click / Escape close semantics via
    //  `_handleWindowClick` / `_handleWindowKeydown`.
    // ─────────────────────────────────────────────────────────────

    _showEnableDependencyTip = false;

    /** True when the Enable sub-section should show the warning
     *  icon.  Today that's "PEC exists AND is not yet complete";
     *  the tooltip nudges the user to finish prereqs before the
     *  Turn On toggle unlocks.  If more block reasons show up
     *  later (e.g. explicit blocked prop), OR them in here. */
    get isEnableDependencyBlocked() {
        return this.isV4 && this.isHasPec && !this.isPecCompleted;
    }

    get showEnableDependencyTip() {
        return this.isEnableDependencyBlocked && this._showEnableDependencyTip;
    }

    get enableDependencyBtnAriaExpanded() {
        return this._showEnableDependencyTip ? 'true' : 'false';
    }

    /** Copy shown inside the sub-section dependency tooltip.
     *  Kept short + imperative to match the sfg-tooltip visual
     *  affordance (single-line pill, no rich content).  Uses
     *  `sectionTitle` so it reads specifically ("...to enable
     *  Client Insights") — falls back to "this template" if the
     *  template name isn't provided. */
    get enableDependencyTooltip() {
        const name = this.sectionTitle || 'this template';
        return `Complete the Prerequisites to enable ${name}`;
    }

    handleEnableDependencyClick(event) {
        // The dependency icon lives inside the sub-header row,
        // whose parent element also toggles expand/collapse on
        // click. Stop propagation so a tooltip open doesn't also
        // toggle the sub-section, and preventDefault so the
        // button never submits an ambient form.
        event.preventDefault();
        event.stopPropagation();
        this._showEnableDependencyTip = !this._showEnableDependencyTip;
    }

    // ─────────────────────────────────────────────────────────────
    //  v5 (Approach 5) — nested PEC collapsible inside body
    //
    //  Layout, top → bottom, inside .sfg-tsec__body when v5:
    //    1. Post-turn-on steps (showV5PostTurnOnSteps) — only
    //       after activation.  Sit ABOVE the PEC collapsible so
    //       the "active work" list is what the user sees first.
    //    2. Nested PEC collapsible (showPecV5) — chevron + title
    //       "Complete the Prerequisites steps" + sub-description
    //       + step list.  Defaults to expanded before activation
    //       and to collapsed after activation; the user can flip
    //       either way manually via `_v5PecExpandedOverride`.
    //    3. Resources (existing slot).
    //
    //  The override is deliberately three-state (null / true /
    //  false) rather than boolean so we can distinguish "user has
    //  not touched this yet, follow the activation default" from
    //  "user has explicitly opened / closed it".  Once the user
    //  clicks once, their choice sticks — activation flipping
    //  doesn't override it.
    // ─────────────────────────────────────────────────────────────

    /** null → follow activation default (expanded when !activated,
     *  collapsed when activated); true/false → user has clicked
     *  the collapsible and pinned it open / closed. Stays null
     *  across the activation transition so the auto-collapse
     *  after Turn On is smooth for users who never touched the
     *  collapsible. */
    _v5PecExpandedOverride = null;

    get isV5PecExpanded() {
        if (this._v5PecExpandedOverride !== null) {
            return this._v5PecExpandedOverride;
        }
        // Default: expanded when the template is NOT yet
        // activated (user needs to see the prereqs). Collapsed
        // once activated (post-turn-on steps take focus; PEC
        // stays around as a re-openable "history" view).
        return !this.isTurnOnActivated;
    }

    /** Nested PEC collapsible only renders on v5 templates that
     *  have PEC records. Once complete, the collapsible stays
     *  mounted so users can re-expand to review what was done —
     *  that's the whole "history" affordance in this approach
     *  (v5 has no separate pec-mini). */
    get showPecV5() {
        return this.isV5 && this.isHasPec;
    }

    /** Post-turn-on step list for v5 — only visible once the
     *  template has been activated. Positioned ABOVE the PEC
     *  collapsible in the body so the active-work list is what
     *  the user sees first when the template body opens. */
    get showV5PostTurnOnSteps() {
        return this.isV5 && this.isExpanded && this.isTurnOnActivated;
    }

    get v5PecChevronIcon() {
        return this.isV5PecExpanded ? CHEVRON_DOWN : CHEVRON_RIGHT;
    }

    /** Title next to the v5 PEC chevron. Kept as a constant so
     *  the same copy renders whether the collapsible is opened
     *  or closed and regardless of PEC completion state — the
     *  chevron itself carries the "expanded / collapsed" info. */
    get v5PecTitle() {
        return 'Complete the Prerequisites steps';
    }

    /** One-line sub-description shown only in the expanded state,
     *  directly under the title (Figma "These steps to turn on
     *  the template"). */
    get v5PecDescription() {
        return 'These steps to turn on the template';
    }

    /**
     * v5 PEC collapsible click — flip the user override. Any
     * subsequent state changes (e.g. main Turn On flipping on
     * after user opened the collapsible manually) leave the
     * user's pinned choice alone.
     */
    handleV5PecToggle(event) {
        event.preventDefault();
        this._v5PecExpandedOverride = !this.isV5PecExpanded;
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
    // Dependency-tooltip getters + handlers. Click the warning icon
    // → toggle tooltip. Any subsequent click anywhere outside the
    // trigger closes it (window listener bound in
    // connectedCallback). Escape also closes for keyboard users.
    // The trigger is rendered as a real <button> so it's tab-
    // focusable and has a native keyboard-activated click.
    // ─────────────────────────────────────────────────────────────

    get isHasDependency() {
        // Parent-supplied dependency (today: templates blocked by the
        // Main feature Turn On being off) always wins — it's the
        // outer gate on the whole templates block, so if it's true
        // we surface it regardless of any inner state.
        if (this._bool(this.hasDependency)) return true;
        // v7 self-declares a dependency whenever its PEC steps are
        // incomplete: an amber warning icon appears next to the
        // outer template title ("Turn on Production Alert Triage"),
        // matching the "gate on your action" affordance every other
        // section on the feature page uses. Scoped to v7 alone so
        // v1–v6 keep their existing icon-only-when-the-parent-says-
        // so behaviour and no established page regresses.  See the
        // resolvedDependencyTooltip getter for the paired copy.
        if (this.isV7 && this.isHasPec && !this.isPecCompleted) return true;
        return false;
    }

    /** Copy shown inside the dependency tooltip. Falls back to
     *  whatever the parent supplied via the `dependency-tooltip`
     *  attribute (that's the outer "complete the Main Turn On"
     *  message) whenever the parent's own dependency is firing.
     *
     *  For the v7-self-declared case (PEC incomplete, parent
     *  dependency false) we override with a template-focused
     *  message so the tooltip explains the ACTUAL missing step,
     *  not the generic "prerequisite" copy that would ship if we
     *  reused the parent's tooltip verbatim. */
    get resolvedDependencyTooltip() {
        if (this._bool(this.hasDependency)) return this.dependencyTooltip;
        if (this.isV7 && this.isHasPec && !this.isPecCompleted) {
            return 'Complete the prerequisite steps first';
        }
        return this.dependencyTooltip;
    }

    get showDependencyTip() {
        return this.isHasDependency && this._showDependencyTip;
    }

    get dependencyBtnAriaExpanded() {
        return this._showDependencyTip ? 'true' : 'false';
    }

    handleDependencyClick(event) {
        // The dependency icon lives inside the header row, whose
        // parent element also toggles expand/collapse on click. Stop
        // propagation so a tooltip open doesn't also toggle the
        // section, and preventDefault so the button never submits
        // an ambient form.
        event.preventDefault();
        event.stopPropagation();
        this._showDependencyTip = !this._showDependencyTip;
    }

    _handleWindowClick = (event) => {
        // Two independent dependency tooltips coexist on a v4
        // template: one on the main header (`.sfg-tsec__dep-
        // anchor`) and one on the Enable sub-section (`.sfg-
        // tsec__enable-dep-anchor`).  Close each independently
        // when the click lands outside its own anchor.
        if (!this._showDependencyTip && !this._showEnableDependencyTip) return;
        // event.composedPath() is required because the click may
        // have originated inside our shadow root and we need to see
        // whether the trigger or the tooltip itself is on the path.
        const path = event.composedPath ? event.composedPath() : [];
        if (this._showDependencyTip) {
            const anchor = this.template.querySelector(
                '.sfg-tsec__dep-anchor',
            );
            if (!anchor || !path.includes(anchor)) {
                this._showDependencyTip = false;
            }
        }
        if (this._showEnableDependencyTip) {
            const enableAnchor = this.template.querySelector(
                '.sfg-tsec__enable-dep-anchor',
            );
            if (!enableAnchor || !path.includes(enableAnchor)) {
                this._showEnableDependencyTip = false;
            }
        }
    };

    _handleWindowKeydown = (event) => {
        if (event.key !== 'Escape') return;
        if (this._showDependencyTip) this._showDependencyTip = false;
        if (this._showEnableDependencyTip) {
            this._showEnableDependencyTip = false;
        }
    };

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
        // Force LWC to re-render so pecWrapClass drops / re-adds the
        // `_tile` modifier and the body's border-top divider tracks
        // the expanded / re-collapsed state.  See the field comment
        // on _v6RenderRev for the full reactivity rationale.
        this._v6RenderRev += 1;
    }
}
