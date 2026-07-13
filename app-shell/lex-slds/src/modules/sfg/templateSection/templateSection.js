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
        // false → true: 800ms pre-delay, then 600ms collapse.
        // Kept in sync with the transition duration in
        // templateSection.css (.sfg-tsec__pec-wrap) — if that
        // duration changes, the second setTimeout below has to
        // change with it or showPecContainer will unmount the
        // wrapper mid-animation.
        // hasPec is required — without a PEC block there's
        // nothing to collapse and the transition is a no-op.
        if (next && this._bool(this.hasPec)) {
            this._pecInPreDelay = true;
            this._pecCollapsing = false;
            clearTimeout(this._pecPreDelayTimer);
            clearTimeout(this._pecCollapseEndTimer);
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
        } else if (!next) {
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

    disconnectedCallback() {
        // Clear collapse-sequence timers so a mid-flight navigate
        // away doesn't fire a state mutation against a detached
        // component and leave a stale timer running.
        clearTimeout(this._pecPreDelayTimer);
        clearTimeout(this._pecCollapseEndTimer);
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
        if (!this.isPecCompleted) return true;
        return this._pecInPreDelay || this._pecCollapsing;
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
        // Trailing space is intentional: the emphasis span sits
        // inline immediately after, and browsers collapse runs of
        // whitespace so this reads as one sentence.
        return 'Complete Prerequisite Steps to ';
    }

    /** Bold portion of the PEC title — "Enable {templateName}". Empty
     *  when a custom `pec-title` was provided. */
    get pecTitleEmphasis() {
        if (this.pecTitle) return '';
        return `Enable ${this.sectionTitle}`;
    }

    /** Mini "Prerequisite Steps" collapsible — shown inside the
     *  expanded body once PEC has been completed. Gives the user a
     *  read-only history of the prerequisite steps that were done. */
    get showPecMini() {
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
        // Pre-delay hold: keep the toggle disabled until the
        // first frame of the collapse animation fires.
        if (this.isHasPec && this._pecInPreDelay) return 'disabled';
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
}
