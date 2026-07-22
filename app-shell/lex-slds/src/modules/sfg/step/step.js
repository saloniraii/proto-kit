import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go Step — one setup task inside a general section
 * (PEC / Required / Advanced Functionality). Figma: SFGo Component
 * Library, node 17161-50967 ("Step" component, Lightning theme).
 *
 * Product rule (established in chat):
 *   Steps live inside General-type sections only. The Turn On section
 *   accepts Automation Steps (sfg-automation-step) exclusively.
 *
 * Three visual states drive the indicator icon on the left, the tint
 * of the insight row below the description, and whether the primary
 * action button is enabled:
 *
 *   active   — empty grey ring   · green "Progress Insights" line ·
 *              primary action enabled
 *   blocked  — amber warning ⚠   · warning "Blocked Reason" line   ·
 *              primary action disabled (Figma spec)
 *   error    — red error circle  · red "Error Message" line        ·
 *              primary action enabled (user should be able to retry)
 *
 * Layout mirrors sfg-automation-step:
 *   [ rail column: 4px top-connector + 24px indicator + connector ]
 *   [ content column: header (title + badges + actions) + description
 *                    + learn-more link + tinted insight row + body slot ]
 *
 * The body slot (default slot) is the "Embedded Content" area from
 * Figma — this is where sub-steps or a nested form will render when
 * the user expands the step. Consumers can also enable a Save/Cancel
 * button row at the bottom of the embedded area via `showSaveActions`.
 *
 * The `type` axis is orthogonal to `state` and selects the shape of
 * the progress indicator:
 *
 *   system  — status is derived from system state. Indicator renders
 *             the state icon (ring / warning / error) and the user
 *             cannot click it directly.
 *   manual  — the user must mark the step complete themselves because
 *             the system can't detect the action. Indicator becomes a
 *             22×22 checkbox that toggles on click. Firing
 *             `checkedchange` lets the parent persist. Blocked / Error
 *             states still take precedence over the checkbox (safety
 *             wins — a user can't check off a blocked step).
 *
 * @api type                   : 'system' (default) | 'manual'
 * @api completed              : initial completion state for a manual
 *                              step. Toggled internally on click; the
 *                              atom re-emits `checkedchange` so parents
 *                              can persist. Read-only when type is
 *                              'system' (visual only, never mutated).
 * @api state                  : 'active' (default) | 'complete' |
 *                              'blocked' | 'error'. The 'complete'
 *                              state renders a filled blue circle
 *                              with a white checkmark in place of the
 *                              grey ring — signals that a system-
 *                              validated step is done (equivalent of
 *                              a manual step with completed=true, but
 *                              driven by the system).
 * @api title                  : title text (SF Pro Display Semibold 16/24)
 * @api description            : body copy under the title (SF Pro
 *                              Display Regular 14/21)
 * @api hideDescription        : suppress the description row
 * @api showOptionalBadge      : render "Optional" pill next to title
 * @api showLimitedAccessBadge : render "Limited Access" pill next to title
 *
 * @api learnMoreLabel         : label for the inline help link
 *                              (default "Learn More in Help")
 * @api learnMoreHref          : href for the help link
 * @api learnMoreExternal      : renders the trailing new-window icon
 *                              and opens in a new tab
 * @api hideLearnMore          : suppress the entire learn-more link
 *
 * @api insightMessage         : text of the state-tinted insight row
 *                              (Progress Insights / Blocked Reason /
 *                              Error Message). Optional link fragment
 *                              appears after the message.
 * @api insightLinkLabel       : optional blue "insight link" appended
 *                              after the insight message
 * @api insightLinkHref        : href for the insight link
 * @api hideInsight            : suppress the insight row entirely
 *
 * @api actionType             : 'button' (default) | 'toggle'. Selects
 *                              the shape of the right-side action.
 *                              'button' renders the primary/secondary
 *                              action buttons ("Manage", "Set It Up",
 *                              etc). 'toggle' renders a 48×24 switch
 *                              (matches sfg-section's Turn On toggle)
 *                              bound to the `on` prop.
 * @api toggleOn               : toggle state when actionType='toggle'.
 *                              Defaults to false. Firing `toggle`
 *                              event lets parents persist the flip.
 *                              (Note: named `toggleOn` — not just
 *                              `on` — because LWC reserves any
 *                              @api starting with "on" for event-
 *                              handler binding syntax.)
 * @api toggleLabelOn          : label rendered under the toggle when on
 *                              (default "On")
 * @api toggleLabelOff         : label rendered under the toggle when off
 *                              (default "Off")
 * @api primaryActionLabel     : right-side primary action label
 *                              (default "Manage"). Ignored when
 *                              actionType='toggle'.
 * @api primaryActionHref      : href for the primary action
 * @api primaryActionExternal  : primary action is an external link
 *                              (adds new-window icon)
 * @api primaryActionDisabled  : force-disable the primary action.
 *                              Blocked state also auto-disables it.
 * @api hidePrimaryAction      : suppress the primary action entirely
 * @api secondaryActionLabel   : optional secondary action (e.g. "Set It Up")
 * @api secondaryActionHref    : href for the secondary action
 * @api secondaryActionExternal: secondary action is an external link
 *
 * @api showSaveActions        : render Save + Cancel row at the bottom
 *                              of the body slot (for embedded forms)
 *
 * @api hideConnector          : DEPRECATED no-op. sfg-step never
 *                              draws vertical connector lines (Figma
 *                              spec — see nodes 17161-50968 and
 *                              18804-61648). Retained so existing
 *                              consumers don't error; safe to remove
 *                              from templates. For a stacked timeline
 *                              use sfg-automation-step instead.
 * @api hideTopConnector       : DEPRECATED no-op. Same reason as
 *                              hideConnector.
 *
 * Events (bubble + compose):
 *   primaryaction — { label, href }   fires when primary action clicked
 *   secondaryaction — { label, href } fires when secondary action clicked
 *   insightclick — { label, href }    fires when insight link clicked
 *   checkedchange — { completed }     fires when the manual checkbox
 *                                     is toggled (type='manual' only)
 *   toggle        — { on }            fires when the toggle switch is
 *                                     flipped (actionType='toggle' only)
 *   save          — {}                fires when embedded Save is clicked
 *   cancel        — {}                fires when embedded Cancel is clicked
 */
export default class Step extends LightningElement {
    @api type = 'system';
    @api actionType = 'button';
    @api toggleLabelOn = 'On';
    @api toggleLabelOff = 'Off';
    // Opt-in — drops the default white surface on the step's root
    // so the parent container's background shows through. Used by
    // the Agentforce template section's PEC container (yellow
    // warning surface), where the step's default #fff swatch reads
    // as an out-of-place white stripe otherwise. See templateSection
    // CSS + feature.html for the caller. Default false so every
    // other slot (Required / Advanced / etc) keeps the surface fill.
    @api transparent = false;
    @api title = '';
    @api description = '';
    @api hideDescription = false;
    @api showOptionalBadge = false;
    @api showLimitedAccessBadge = false;

    @api learnMoreLabel = 'Learn More in Help';
    @api learnMoreHref = '#';
    @api learnMoreExternal = false;
    @api hideLearnMore = false;

    @api insightMessage = '';
    @api insightLinkLabel = '';
    @api insightLinkHref = '#';
    @api hideInsight = false;

    @api primaryActionLabel = 'Manage';
    @api primaryActionHref = '#';
    @api primaryActionExternal = false;
    @api primaryActionDisabled = false;
    @api hidePrimaryAction = false;
    /** 'button' (default) renders the primary action as a bordered
     *  brand button; 'link' renders it as a plain text link with no
     *  border/background — used on the Partner Connect Required steps
     *  where the CTAs sit inline as text (per Completed-the-required-
     *  steps reference). */
    @api primaryActionVariant = 'button';
    @api secondaryActionLabel = '';
    @api secondaryActionHref = '#';
    @api secondaryActionExternal = false;

    @api showSaveActions = false;

    /** When true, the actions row (toggle / primary + secondary buttons)
     *  is replaced with a spinner + message. Same visual grammar as
     *  sfg-section's Turn On loading variant. Consumers set this while
     *  running an async activation (e.g., a toggle-on that spins up
     *  automation steps in the body slot); clear it when the operation
     *  finishes. All click handlers no-op while loading is true. */
    @api loading = false;

    /** When true, the step is a "soft" disabled — no state change
     *  (still renders as 'active' / 'complete' / whatever the parent
     *  passed), but the checkbox, primary/secondary buttons, and
     *  toggle become uninteractive and the whole step visually
     *  mutes via .sfg-step_disabled (opacity + pointer-events).
     *  Distinct from state='blocked' which changes the indicator to
     *  an amber warning triangle and shows the "Blocked Reason"
     *  copy — this prop is for pure gating with no visual state
     *  change (e.g. Agentforce template PEC steps gated behind the
     *  main Turn On section: nothing about the PEC itself is
     *  blocked, we just haven't unlocked the flow yet). */
    @api disabled = false;

    /** Text shown next to the spinner during the loading state.
     *  Defaults to the same copy as sfg-section so the two surfaces
     *  read as one system. */
    @api loadingMessage = 'This may take several minutes...';

    @api hideConnector = false;
    @api hideTopConnector = false;

    /** Expandable variant — used by the Calendar Sync for Partner
     *  Required section (Required steps EAC design) where each parent
     *  group (Configure Partner Feature Settings, Configure Scheduler,
     *  Manage Configurations for EAC) is a collapsible header with
     *  child sub-steps in its body slot. When true, the rail indicator
     *  is replaced with a chevron button and the body slot only renders
     *  when the local `_expanded` state is true. Clicking the chevron
     *  or the title toggles it. */
    @api expandable = false;

    /** Initial expanded state for expandable steps. Defaults to false
     *  (chevron collapsed, body hidden) — matches the Required steps
     *  EAC reference where the three parent groups start collapsed. */
    @api expandedInitially = false;

    /** Adds the `sfg-step__rail` class to the step root. */
    @api rail = false;

    /** Renders a 1px vertical connector line beneath the indicator so a
     *  stack of steps reads as a chained timeline (like sfg-automation-
     *  step). Set on every step except the last in the chain so the
     *  timeline caps cleanly. */
    @api connector = false;

    _expanded;

    /** Parent-provided state (@api backing). Read/written through the
     *  state getter/setter below so we can shadow it with a local
     *  override when the user clicks the primary CTA. */
    _apiState = 'active';

    /** Local override that flips the step to 'complete' when the user
     *  clicks the primary CTA (see handlePrimary). Cleared whenever
     *  the parent passes a *different* @api state (which is treated as
     *  an authoritative reset), so a parent that consciously walks the
     *  step back to 'active' / 'blocked' / 'error' wins. Same-value
     *  re-renders don't clear it — otherwise the parent's next tick
     *  would silently revert the user's completion click. */
    _localStateOverride = null;

    /** Manual completion state — mirrors the `completed` @api on mount
     *  and thereafter tracks the user's clicks locally. Undefined
     *  until the setter fires so we can distinguish "parent never
     *  set it" from "parent set it to false". */
    _localCompleted;

    /** Tracks whether the default slot has any assigned content.
     *  Toggled by handleSlotChange; drives bodyClass so an empty body
     *  gets display:none. Without this, the content column's
     *  gap: 24px would fire between details and an empty body block,
     *  adding phantom whitespace between stacked steps (~60px
     *  instead of Figma's 36px). */
    _hasBodyContent = false;

    /** Parent-provided toggle state (@api backing). Read/written
     *  through the toggleOn getter/setter below so we can shadow it
     *  with the user's click state via _localOn. Same pattern as
     *  _apiState. */
    _apiToggleOn = false;

    /** Local toggle state for actionType='toggle'. Overrides
     *  _apiToggleOn once the user has flipped the switch in this
     *  session; cleared when the parent's @api toggleOn genuinely
     *  changes (via the inequality guard in the setter). null means
     *  "no local override — defer to _apiToggleOn." */
    _localOn = null;

    @api
    get state() {
        return this._apiState;
    }
    set state(value) {
        // Only clear the local completion override when the parent
        // sends a *different* state value — this is a real intent to
        // reset the step. LWC calls @api setters on every render
        // regardless of value change, so a naive assignment here would
        // wipe the user's post-click override on the very next tick.
        if (value !== this._apiState) {
            this._apiState = value;
            this._localStateOverride = null;
        }
    }

    /** Effective visual state — the local CTA-click override wins over
     *  the parent-provided @api state so a "Manage" / "Set It Up"
     *  press instantly flips the indicator to the complete visual.
     *  All internal state predicates (isActive, isComplete, isBlocked,
     *  isError, rootClass, insightClass) route through this getter so
     *  they stay in lockstep. */
    get effectiveState() {
        return this._localStateOverride || this._apiState;
    }

    @api
    get completed() {
        return this._localCompleted ?? false;
    }
    set completed(value) {
        this._localCompleted = !!value;
    }

    @api
    get toggleOn() {
        return this._localOn ?? this._apiToggleOn;
    }
    set toggleOn(value) {
        // Same inequality guard as the state setter — LWC fires the
        // setter on every render regardless of value change, and a
        // naive assignment would wipe the user's post-click override
        // on the very next tick. Only a real change of intent from the
        // parent counts as an authoritative reset.
        const nv = !!value;
        if (nv !== this._apiToggleOn) {
            this._apiToggleOn = nv;
            this._localOn = null;
        }
    }

    get isSystem() {
        return this.type !== 'manual';
    }

    get isManual() {
        return this.type === 'manual';
    }

    get isCompleted() {
        return !!this._localCompleted;
    }

    /** Coerced view of the @api `disabled` flag. Attributes arrive
     *  as string 'true' / 'false' when set from HTML, so a strict
     *  boolean check would silently ignore attribute usage; mirror
     *  the same coercion pattern used for `transparent`. */
    get isDisabled() {
        return (
            this.disabled !== false &&
            this.disabled != null &&
            this.disabled !== 'false'
        );
    }

    /** Checkbox is disabled while the step is blocked or errored —
     *  the user shouldn't be able to check off work that hasn't been
     *  unblocked. Consumers can still visually see the checkbox but
     *  clicks are no-ops. Also disabled by the @api `disabled` prop
     *  (soft gate — no state change, just no interaction). */
    get isCheckboxDisabled() {
        return this.isBlocked || this.isError || this.isDisabled;
    }

    get checkboxClass() {
        const parts = ['sfg-step__checkbox'];
        if (this.isCompleted) parts.push('sfg-step__checkbox_checked');
        if (this.isCheckboxDisabled) parts.push('sfg-step__checkbox_disabled');
        return parts.join(' ');
    }

    /** Screen-reader label for the checkbox — reads "{title}, mark
     *  complete" (or "mark incomplete" when already checked) so the
     *  purpose of the control is unambiguous. */
    get checkboxLabel() {
        const verb = this.isCompleted ? 'mark incomplete' : 'mark complete';
        return this.title ? `${this.title}, ${verb}` : verb;
    }

    get checkboxAriaChecked() {
        return this.isCompleted ? 'true' : 'false';
    }

    get checkboxAriaDisabled() {
        return this.isCheckboxDisabled ? 'true' : 'false';
    }

    get isActive() {
        return this.effectiveState === 'active';
    }

    get isComplete() {
        return this.effectiveState === 'complete';
    }

    get isBlocked() {
        return this.effectiveState === 'blocked';
    }

    get isError() {
        return this.effectiveState === 'error';
    }

    get isToggleAction() {
        return this.actionType === 'toggle';
    }

    get isOn() {
        return this._localOn ?? this._apiToggleOn;
    }

    /** Toggle wrapper class list — flips between _on / _off so track
     *  color, thumb position, and check visibility swap in one place.
     *  Mirrors sfg-section's toggle so both surfaces read the same. */
    get toggleClass() {
        return this.isOn
            ? 'sfg-step__toggle sfg-step__toggle_on'
            : 'sfg-step__toggle sfg-step__toggle_off';
    }

    get toggleAriaChecked() {
        return this.isOn ? 'true' : 'false';
    }

    get toggleStateLabel() {
        return this.isOn ? this.toggleLabelOn : this.toggleLabelOff;
    }

    get showDescription() {
        return !this.hideDescription && !!this.description;
    }

    get showLearnMore() {
        return !this.hideLearnMore && !!this.learnMoreLabel;
    }

    get showInsight() {
        return !this.hideInsight && !!this.insightMessage;
    }

    get hasInsightLink() {
        return this.showInsight && !!this.insightLinkLabel;
    }

    /** Buttons only render when actionType is 'button'. Toggle-mode
     *  steps hide the primary/secondary action entirely — the toggle
     *  is the action. */
    get showPrimaryAction() {
        return (
            !this.isToggleAction &&
            !this.hidePrimaryAction &&
            !!this.primaryActionLabel
        );
    }

    get showSecondaryAction() {
        return !this.isToggleAction && !!this.secondaryActionLabel;
    }

    get hasActions() {
        return (
            this.isToggleAction ||
            this.showPrimaryAction ||
            this.showSecondaryAction
        );
    }

    /** Show the actions cluster only when the step has actions AND is
     *  not currently loading. During loading the loading row takes over
     *  the same slot in the main row. */
    get showActions() {
        return this.hasActions && !this.loading;
    }

    /** True when the loading row (spinner + "This may take several
     *  minutes..." message) should render in place of the actions. */
    get showLoading() {
        return this.loading;
    }

    /** Primary action is disabled either via explicit prop, when
     *  state === 'blocked' (Figma's Blocked variant), or when the
     *  @api `disabled` prop is set (soft gate — no state change,
     *  just no interaction). Error state keeps the button enabled
     *  so the user can retry the fix. */
    get isPrimaryActionDisabled() {
        return this.primaryActionDisabled || this.isBlocked || this.isDisabled;
    }

    get rootClass() {
        const parts = ['sfg-step', `sfg-step_${this.effectiveState}`];
        // Coerce @api boolean — attribute-set values arrive as
        // string 'true' / 'false', so a strict `=== true` check
        // would silently ignore attribute usage.
        if (this.transparent !== false && this.transparent != null && this.transparent !== 'false') {
            parts.push('sfg-step_transparent');
        }
        // Same coercion via the shared getter — pushes the muted
        // visual (opacity + pointer-events:none) that pairs with
        // the checkbox/primary-action disabling above.
        if (this.isDisabled) {
            parts.push('sfg-step_disabled');
        }
        if (this.isExpandable) {
            parts.push('sfg-step_expandable');
        }
        if (this.rail !== false && this.rail != null && this.rail !== 'false') {
            parts.push('sfg-step__rail');
        }
        return parts.join(' ');
    }

    /** Body block class — flips to `_has-content` (display: block)
     *  when the default slot has assigned nodes. Empty slots stay
     *  display: none so the parent content column's flex gap doesn't
     *  add phantom whitespace to steps that don't project anything. */
    get bodyClass() {
        return this._hasBodyContent
            ? 'sfg-step__body sfg-step__body_has-content'
            : 'sfg-step__body';
    }

    /** State-tinted insight row class: green (active) / amber (blocked)
     *  / red (error). Colors come from Figma tokens Text/Success #2E844A,
     *  Text/Warning #8C4B02, Text/Error #BA0517. */
    get insightClass() {
        return `sfg-step__insight sfg-step__insight_${this.effectiveState}`;
    }

    /** Class list for the primary action so the disabled visual state
     *  can be applied without a second template branch. */
    get primaryActionClass() {
        if (this.primaryActionVariant === 'link') {
            const linkParts = ['sfg-step__primary-link'];
            if (this.isPrimaryActionDisabled) {
                linkParts.push('sfg-step__primary-link_disabled');
            }
            return linkParts.join(' ');
        }
        const parts = ['sfg-step__btn', 'sfg-step__btn_primary'];
        if (this.isPrimaryActionDisabled) parts.push('sfg-step__btn_disabled');
        return parts.join(' ');
    }

    get secondaryActionClass() {
        return 'sfg-step__btn sfg-step__btn_primary';
    }

    get learnMoreTarget() {
        return this.learnMoreExternal ? '_blank' : '_self';
    }

    get learnMoreRel() {
        return this.learnMoreExternal ? 'noopener noreferrer' : null;
    }

    get primaryActionTarget() {
        return this.primaryActionExternal ? '_blank' : '_self';
    }

    get primaryActionRel() {
        return this.primaryActionExternal ? 'noopener noreferrer' : null;
    }

    get secondaryActionTarget() {
        return this.secondaryActionExternal ? '_blank' : '_self';
    }

    get secondaryActionRel() {
        return this.secondaryActionExternal ? 'noopener noreferrer' : null;
    }

    handlePrimary(event) {
        if (this.loading || this.isPrimaryActionDisabled) {
            event.preventDefault();
            return;
        }
        // Placeholder href '#' means the consumer hasn't wired a real
        // destination and is driving all behavior off the primaryaction
        // event instead. Suppress the browser navigation so we don't
        // scroll the page to top or dirty the URL bar.
        if (!this.primaryActionHref || this.primaryActionHref === '#') {
            event.preventDefault();
        }
        // Product rule (established in chat): clicking the primary CTA
        // flips the step's progress indicator to Complete regardless of
        // step type. In production this is stubbing the moment the user
        // finishes the task the CTA sends them to (Manage / Set It Up /
        // Configure) — the real system would have a signal for that.
        // For the prototype we treat the CTA click itself as the
        // completion signal so the state change is immediately visible.
        //
        //   • manual → set _localCompleted true so the 22×22 checkbox
        //     fills. isCompleted is what drives the checkbox visual.
        //   • system → set _localStateOverride to 'complete' so
        //     effectiveState (and every predicate/class routing through
        //     it) reads Complete — the grey ring becomes the filled
        //     blue circle with a white check. The override persists
        //     until the parent explicitly passes a *different* @api
        //     state (see the state setter's inequality guard).
        //
        // We also emit checkedchange for manual steps so consumers with
        // completion-tracking (e.g. feature.js _completedPecStepIds)
        // stay in sync — otherwise a manual PEC step's CTA click would
        // fill the checkbox but leave the page-level model behind.
        if (this.isManual) {
            if (!this._localCompleted) {
                this._localCompleted = true;
                this.dispatchEvent(
                    new CustomEvent('checkedchange', {
                        detail: { completed: true },
                        bubbles: true,
                        composed: true,
                    }),
                );
            }
        } else {
            this._localStateOverride = 'complete';
        }
        this.dispatchEvent(
            new CustomEvent('primaryaction', {
                detail: {
                    label: this.primaryActionLabel,
                    href: this.primaryActionHref,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleSecondary(event) {
        this.dispatchEvent(
            new CustomEvent('secondaryaction', {
                detail: {
                    label: this.secondaryActionLabel,
                    href: this.secondaryActionHref,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleInsightLink(event) {
        this.dispatchEvent(
            new CustomEvent('insightclick', {
                detail: {
                    label: this.insightLinkLabel,
                    href: this.insightLinkHref,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleSave() {
        this.dispatchEvent(
            new CustomEvent('save', {
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleCancel() {
        this.dispatchEvent(
            new CustomEvent('cancel', {
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleToggle(event) {
        if (this.loading || !this.isToggleAction || this.isDisabled) {
            event.preventDefault();
            return;
        }
        // Compute the flip against the *current* isOn value so we
        // start from the right side regardless of whether the toggle
        // was seeded by the parent (@api toggleOn) or already locally
        // flipped by a prior click in this session.
        const nextOn = !this.isOn;
        this._localOn = nextOn;
        // Product rule (established in chat, mirrors handlePrimary
        // for button steps): turning the toggle on flips the progress
        // indicator to Complete — the toggle IS the completion action
        // for toggle-mode steps.
        //
        // Substep exception (established in chat): if the step has
        // substeps in its body slot (typically an sfg-automation-steps
        // timeline), the indicator does NOT self-complete on toggle-
        // on. Completion of a substep-carrying step is defined as
        // "every substep is complete", which is orchestrated by the
        // parent's animation flow — the parent will re-render the
        // step with state='complete' once the last substep lands, and
        // the state setter's inequality guard will pick that up.
        // _hasBodyContent is the runtime signal for "the body slot
        // was populated with real content" (see handleSlotChange).
        //
        // Turning back off always clears the local override so the
        // indicator follows the parent's @api state again — typically
        // 'active' for a fresh step, or 'complete' for a step the
        // parent has since marked complete via its own state.
        if (nextOn) {
            if (!this._hasBodyContent) {
                this._localStateOverride = 'complete';
            }
        } else {
            this._localStateOverride = null;
        }
        this.dispatchEvent(
            new CustomEvent('toggle', {
                detail: { on: nextOn },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleSlotChange(event) {
        const slot = event.target;
        if (!slot) return;
        const nodes = slot.assignedNodes({ flatten: true });
        this._hasBodyContent = nodes.some(
            (n) =>
                n.nodeType !== Node.TEXT_NODE ||
                (n.textContent && n.textContent.trim() !== ''),
        );
    }

    /** Coerced view of the @api `expandable` flag. Attributes arrive as
     *  strings ('true'/'false') when set from HTML, so mirror the same
     *  coercion pattern used for `transparent` / `disabled`. */
    get isExpandable() {
        return (
            this.expandable !== false &&
            this.expandable != null &&
            this.expandable !== 'false'
        );
    }

    get isExpanded() {
        if (this._expanded !== undefined) return this._expanded;
        return (
            this.expandedInitially !== false &&
            this.expandedInitially != null &&
            this.expandedInitially !== 'false'
        );
    }

    get expandedString() {
        return this.isExpanded ? 'true' : 'false';
    }

    get chevronIcon() {
        return this.isExpanded ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get showConnector() {
        return (
            this.connector !== false &&
            this.connector != null &&
            this.connector !== 'false'
        );
    }

    /** When the step is expandable and collapsed, force-hide the body
     *  slot regardless of assigned nodes. Otherwise defer to the
     *  slotchange-driven `_hasBodyContent` flag. */
    get shouldRenderBody() {
        if (this.isExpandable) return this.isExpanded;
        return true;
    }

    get titleRowClass() {
        return this.isExpandable
            ? 'sfg-step__title-row sfg-step__title-row_expandable'
            : 'sfg-step__title-row';
    }

    handleTitleRowClick(event) {
        if (!this.isExpandable) return;
        this.handleExpandToggle(event);
    }

    handleExpandToggle(event) {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        if (!this.isExpandable) return;
        const next = !this.isExpanded;
        this._expanded = next;
        this.dispatchEvent(
            new CustomEvent('expandtoggle', {
                detail: { expanded: next },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleToggleComplete(event) {
        if (!this.isManual || this.isCheckboxDisabled) {
            event.preventDefault();
            return;
        }
        this._localCompleted = !this._localCompleted;
        this.dispatchEvent(
            new CustomEvent('checkedchange', {
                detail: { completed: this._localCompleted },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
