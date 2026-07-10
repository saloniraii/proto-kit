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
    @api state = 'active';
    @api actionType = 'button';
    @api toggleLabelOn = 'On';
    @api toggleLabelOff = 'Off';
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
    @api secondaryActionLabel = '';
    @api secondaryActionHref = '#';
    @api secondaryActionExternal = false;

    @api showSaveActions = false;

    @api hideConnector = false;
    @api hideTopConnector = false;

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

    /** Local toggle state for actionType='toggle'. Mirrors `toggleOn`
     *  @api on mount and thereafter tracks click flips. Same pattern
     *  as _localCompleted so consumers can either wire two-way state
     *  or let the atom own it. */
    _localOn;

    @api
    get completed() {
        return this._localCompleted ?? false;
    }
    set completed(value) {
        this._localCompleted = !!value;
    }

    @api
    get toggleOn() {
        return this._localOn ?? false;
    }
    set toggleOn(value) {
        this._localOn = !!value;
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

    /** Checkbox is disabled while the step is blocked or errored —
     *  the user shouldn't be able to check off work that hasn't been
     *  unblocked. Consumers can still visually see the checkbox but
     *  clicks are no-ops. */
    get isCheckboxDisabled() {
        return this.isBlocked || this.isError;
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
        return this.state === 'active';
    }

    get isComplete() {
        return this.state === 'complete';
    }

    get isBlocked() {
        return this.state === 'blocked';
    }

    get isError() {
        return this.state === 'error';
    }

    get isToggleAction() {
        return this.actionType === 'toggle';
    }

    get isOn() {
        return !!this._localOn;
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

    /** Primary action is disabled either via explicit prop OR when
     *  state === 'blocked' per Figma's Blocked variant. Error state
     *  keeps the button enabled so the user can retry the fix. */
    get isPrimaryActionDisabled() {
        return this.primaryActionDisabled || this.isBlocked;
    }

    get rootClass() {
        return `sfg-step sfg-step_${this.state}`;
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
        return `sfg-step__insight sfg-step__insight_${this.state}`;
    }

    /** Class list for the primary action so the disabled visual state
     *  can be applied without a second template branch. */
    get primaryActionClass() {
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
        if (this.isPrimaryActionDisabled) {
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
        if (!this.isToggleAction) {
            event.preventDefault();
            return;
        }
        this._localOn = !this._localOn;
        this.dispatchEvent(
            new CustomEvent('toggle', {
                detail: { on: this._localOn },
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
