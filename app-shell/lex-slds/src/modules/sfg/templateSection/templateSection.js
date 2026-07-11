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
    @api pecCompleted = false;
    @api expanded = false;
    @api pecExpanded = false;
    @api turnOnActivated = false;
    @api loading = false;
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
    // The yellow warning surface with active PEC steps only shows
    // when the template has a PEC requirement AND that PEC hasn't
    // been completed yet. Once complete, the container is replaced
    // by the mini "Prerequisite Steps" collapsible inside the
    // expanded body (see showPecMini below).
    // ─────────────────────────────────────────────────────────────
    get showPecContainer() {
        return this.isHasPec && !this.isPecCompleted;
    }

    /** Header for the yellow PEC container. Consumers can override
     *  via `pec-title`; otherwise falls back to the Figma pattern
     *  "Complete Prerequisite Steps to Enable {templateName}". */
    get resolvedPecTitle() {
        return (
            this.pecTitle ||
            `Complete Prerequisite Steps to Enable ${this.sectionTitle}`
        );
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
    //                "Disabled". Applies when hasPec && !pecCompleted.
    // ─────────────────────────────────────────────────────────────
    get toggleState() {
        if (this.isTurnOnActivated) return 'on';
        if (this.isHasPec && !this.isPecCompleted) return 'disabled';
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
