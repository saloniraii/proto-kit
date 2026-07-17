import { LightningElement, api } from 'lwc';

/**
 * Salesforce Go feature-page Section — the outer accordion container
 * for one of the four body sections (PEC, Turn On, Required, Advanced
 * Functionality). Figma: SFGo Component Library, node 6763-12519
 * ("Section" component, Lightning theme).
 *
 * Two `type` variants share the same white card + chevron + title +
 * description + expandable body pattern, differing in what appears in
 * the header:
 *
 *   general  — chevron + title + optional "Optional" pill + optional
 *              progress badge + description. Used for PEC, Required,
 *              Advanced Functionality.
 *   turn-on  — same header shell PLUS:
 *                • optional warning icon (unmet dependency)
 *                • optional lock icon (not owned)
 *                • asset links row (Preview Default Settings,
 *                  See Considerations, Setup Help)
 *                • right-aligned action:
 *                    - "Turn on" button when turnOnState = 'not-started'
 *                    - Toggle switch when turnOnState = 'on'
 *                • optional progress-insight small text below the row
 *              Used only for the "Turn On" section.
 *
 * A scoped error notification (red banner) can be rendered above the
 * header row via `hasError`. Consumers pass the message + optional
 * inline action.
 *
 * Body content — sub-sections, steps, sub-steps — is projected through
 * the default slot. It only renders when the section is expanded.
 *
 * @api type              : 'general' (default) | 'turn-on'
 * @api sectionTitle      : title text (general type)
 * @api featureName       : feature label injected into "Turn on {featureName}"
 *                          (turn-on type only)
 * @api description       : body copy under the title
 * @api hideDescription   : suppress the description row (inverse pattern
 *                          because LWC boolean @api must default to false)
 *
 * @api expanded          : initial expanded state. After first user click
 *                          the component owns the state internally.
 * @api hideAccordion     : hide the chevron entirely (section becomes
 *                          non-collapsible; body always visible if any)
 *
 * @api hasError          : render the red scoped-notification banner
 * @api errorMessage      : text inside the error banner
 * @api errorActionLabel  : optional inline action label ("Action (Optional)")
 * @api errorActionHref   : href for the inline action
 *
 * @api showOptionalBadge : render the "Optional" pill next to the title
 * @api showProgressBadge : render a progress pill (e.g. "3 of 5 Steps
 *                          Completed") below the title
 * @api progressLabel     : text inside the progress pill
 * @api showProgressInsight : render a small orange progress-insight line
 * @api progressInsight   : text of the progress insight
 *
 * @api hasDependency     : render a warning icon next to the title
 *                          (turn-on type; signals unmet upstream section)
 * @api dependencyTooltip : text shown in the SLDS tooltip that
 *                          overlays when the user clicks the
 *                          dependency icon. Figma: SLDS Components,
 *                          Tooltip node 2794-6214. Plain text only —
 *                          no inline links or underlines.
 * @api notOwned          : render a lock icon next to the title
 *                          (turn-on type; user doesn't own the feature)
 *
 * @api assets            : array of { label, href } — up to 3 rendered
 *                          as inline external links (turn-on type only)
 *
 * Right-side action (turn-on type only). Control type and state are
 * orthogonal — Figma "Turn On - Actions" component (node 17161:51180)
 * defines a 2×4 grid of Lightning variants and both dimensions ship:
 *
 * @api turnOnControl     : 'button' (default) | 'toggle'
 *                          Which shape the action takes. Buttons are for
 *                          primary CTAs; toggles are for settings-style
 *                          on/off control (so the user can flip it back).
 * @api turnOnState       : 'not-started' (default) | 'loading' | 'on'
 *                          | 'on-disabled'
 *                          Renders per control:
 *                            button + not-started → blue "Turn On" button
 *                            button + on          → green "On" status pill
 *                            toggle + not-started → grey unchecked toggle
 *                            toggle + on          → blue checked toggle
 *                            toggle + on-disabled → info icon + disabled
 *                                                   checked toggle
 *                            (either) + loading   → message + spinner
 * @api turnOnLoadingMessage : text shown next to the spinner during the
 *                          'loading' state. Defaults to
 *                          "This may take several minutes..."
 *
 * @api turnOnDisabled    : master disable flag for the turn-on action,
 *                          orthogonal to turnOnState. Renders the
 *                          button as greyed-out non-clickable and the
 *                          toggle as disabled. Used by the feature
 *                          page to lock Turn On until every step in
 *                          PEC is completed.
 *
 * Events (bubble + compose):
 *   toggle    — { expanded }        fires when header is toggled
 *   turnon    — { turnOnState, turnOnControl }
 *                                   fires when the Turn On action fires.
 *                                   Suppressed for 'loading' and
 *                                   'on-disabled' where the control is
 *                                   inert.
 *   assetclick — { label, href }    fires when an asset link is clicked
 */

export default class Section extends LightningElement {
    @api type = 'general';
    @api sectionTitle = '';
    @api featureName = '';
    @api description = '';
    @api hideDescription = false;

    @api expanded = false;
    @api hideAccordion = false;

    @api hasError = false;
    @api errorMessage = '';
    @api errorActionLabel = '';
    @api errorActionHref = '#';

    @api showOptionalBadge = false;
    @api showProgressBadge = false;
    @api progressLabel = '';
    @api showProgressInsight = false;
    @api progressInsight = '';

    @api hasDependency = false;
    @api dependencyTooltip = 'To continue, Complete the Prerequisites';
    @api notOwned = false;

    // Click-toggle visibility state for the dependency tooltip. Owned
    // internally so consumers only need to supply the label; click-away
    // and Escape close via the document listeners bound in
    // connectedCallback below.
    _showDependencyTip = false;

    @api assets;
    @api turnOnControl = 'button';
    @api turnOnState = 'not-started';
    @api turnOnLoadingMessage = 'This may take several minutes...';
    @api turnOnDisabled = false;

    /** Verb used in the section heading. Default 'Turn on' — matches
     *  every feature-page Turn On section. Consumers doing a
     *  provisioning-style flow (Initial Setup cloud install) can
     *  override with 'Install' so the heading reads "Install
     *  {featureName}". Non-breaking: existing pages omit this prop
     *  and keep "Turn on". */
    @api turnOnHeadingPrefix = 'Turn on';

    /** Label rendered on the button-shape turn-on CTA. Default
     *  'Turn On' — matches every existing feature page. Overridable
     *  for provisioning flows (e.g. 'Install'). Only affects the
     *  button control; toggle control uses its own On/Off state. */
    @api turnOnButtonLabel = 'Turn On';

    // Null until the user first toggles; then component owns the state
    // internally. Lets consumers seed the initial state via `expanded`
    // without losing control when the user clicks.
    _internalExpanded = null;

    get isExpanded() {
        return this._internalExpanded === null
            ? this.expanded !== false && this.expanded != null
            : this._internalExpanded;
    }

    get isTurnOn() {
        return this.type === 'turn-on';
    }

    get isGeneral() {
        return !this.isTurnOn;
    }

    get showDescription() {
        return !this.hideDescription && !!this.description;
    }

    get showChevron() {
        return !this.hideAccordion;
    }

    get chevronIcon() {
        return this.isExpanded ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get sectionClass() {
        const base = 'sfg-section';
        const parts = [base];
        parts.push(`sfg-section_${this.type}`);
        if (this.isExpanded) parts.push('sfg-section_expanded');
        if (this.hasError) parts.push('sfg-section_has-error');
        return parts.join(' ');
    }

    get expandedString() {
        return this.isExpanded ? 'true' : 'false';
    }

    get turnOnHeadingText() {
        // Two spaces via non-breaking so the feature name never breaks
        // to a new line in the middle of the phrase. `turnOnHeadingPrefix`
        // is 'Turn on' by default but consumers can pass 'Install' etc.
        const prefix = (this.turnOnHeadingPrefix || 'Turn on').trim();
        return `${prefix} ${this.featureName || ''}`.trim();
    }

    /** Show right-side action only when this is a turn-on section. */
    get showAction() {
        return this.isTurnOn;
    }

    // ── Turn On action — 2 controls × 4 states ─────────────────────────
    // The switches below decide which of six visuals renders. Loading
    // is control-agnostic (same message + spinner regardless of whether
    // the section is button- or toggle-shaped).

    get _isLoading() {
        return this.turnOnState === 'loading';
    }

    get _isButton() {
        return this.turnOnControl === 'toggle' ? false : true;
    }

    get _isToggleControl() {
        return this.turnOnControl === 'toggle';
    }

    /** Blue "Turn On" button (button + not-started). */
    get showTurnOnButton() {
        return this._isButton && this.turnOnState === 'not-started';
    }

    /** Class list for the "Turn On" button so we can style a disabled
     *  variant (grey, cursor: not-allowed) driven by turnOnDisabled. */
    get turnOnBtnClass() {
        const parts = ['sfg-section__turnon-btn'];
        if (this.turnOnDisabled) parts.push('sfg-section__turnon-btn_disabled');
        return parts.join(' ');
    }

    get turnOnBtnAriaDisabled() {
        return this.turnOnDisabled ? 'true' : 'false';
    }

    /** Green "On" status pill (button + on). Not a real button — no
     *  onclick, no cursor:pointer, just a status indicator. */
    get showTurnOnOnPill() {
        return this._isButton && this.turnOnState === 'on';
    }

    /** Toggle (either checked or unchecked). Rendered for toggle
     *  control in the not-started, on, or on-disabled states. */
    get showTurnOnToggle() {
        return this._isToggleControl && !this._isLoading;
    }

    /** Info icon prefix that sits before the disabled toggle. Signals
     *  the on state can't be flipped (e.g., feature is locked on). */
    get showTurnOnToggleInfoIcon() {
        return this._isToggleControl && this.turnOnState === 'on-disabled';
    }

    /** Loading message + spinner (either control). */
    get showTurnOnLoading() {
        return this._isLoading;
    }

    /** Whether the toggle is in the checked (on) posture. Both 'on'
     *  and 'on-disabled' render as checked; the latter is just visually
     *  muted and interactively inert. */
    get isToggleChecked() {
        return this.turnOnState === 'on' || this.turnOnState === 'on-disabled';
    }

    get isToggleDisabled() {
        return this.turnOnState === 'on-disabled' || this.turnOnDisabled;
    }

    get toggleAriaChecked() {
        return this.isToggleChecked ? 'true' : 'false';
    }

    get toggleAriaDisabled() {
        return this.isToggleDisabled ? 'true' : 'false';
    }

    /** Small "On" / "Off" label rendered under the toggle track. */
    get toggleStateLabel() {
        return this.isToggleChecked ? 'On' : 'Off';
    }

    /** Class list for the outer <button role="switch"> so the CSS can
     *  switch between checked / unchecked / disabled looks without
     *  needing three separate templates. */
    get toggleClass() {
        const parts = ['sfg-section__toggle'];
        parts.push(
            this.isToggleChecked
                ? 'sfg-section__toggle_on'
                : 'sfg-section__toggle_off',
        );
        if (this.isToggleDisabled) parts.push('sfg-section__toggle_disabled');
        return parts.join(' ');
    }

    get computedAssets() {
        if (!this.assets || !Array.isArray(this.assets)) return [];
        return this.assets.slice(0, 3).map((asset, idx) => ({
            key: `${asset.label || 'asset'}-${idx}`,
            label: asset.label,
            href: asset.href || '#',
        }));
    }

    get hasAssets() {
        return this.isTurnOn && this.computedAssets.length > 0;
    }

    get hasErrorAction() {
        return !!this.errorActionLabel;
    }

    handleToggle(event) {
        event.preventDefault();
        this._internalExpanded = !this.isExpanded;
        this.dispatchEvent(
            new CustomEvent('toggle', {
                detail: { expanded: this._internalExpanded },
                bubbles: true,
                composed: true,
            }),
        );
    }

    handleTurnOn(event) {
        event.preventDefault();
        event.stopPropagation();
        // Loading and disabled controls are visually inert; never fire.
        // The green "On" pill is also non-interactive (it's a status
        // indicator, not a button) — its markup omits the click handler
        // entirely, so we don't need to guard for it here.
        if (this._isLoading || this.isToggleDisabled || this.turnOnDisabled) return;
        // Force-expand on activation. Once the user has flipped Turn On,
        // the automation timeline (or whatever the parent slotted into
        // the body) becomes the payoff of that click, so we want it
        // visible even if the user had previously collapsed the
        // section. Writing straight to _internalExpanded bypasses the
        // "parent @api ignored after first user interaction" rule (see
        // the isExpanded getter) — the section owns its expansion, and
        // this is another kind of user interaction that opens it.
        this._internalExpanded = true;
        this.dispatchEvent(
            new CustomEvent('turnon', {
                detail: {
                    turnOnState: this.turnOnState,
                    turnOnControl: this.turnOnControl,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }

    // ── Dependency tooltip ────────────────────────────────────────────
    // Click the warning icon → toggle tooltip. Any subsequent click
    // anywhere outside the trigger closes it (window listener bound
    // below). Escape also closes for keyboard users. The trigger is
    // rendered as a real <button> so it's tab-focusable and has a
    // native keyboard-activated click.

    get showDependencyTip() {
        return this.hasDependency && this._showDependencyTip;
    }

    get dependencyBtnAriaExpanded() {
        return this._showDependencyTip ? 'true' : 'false';
    }

    handleDependencyClick(event) {
        // The dependency icon lives inside the accordion header, whose
        // parent row also toggles expand/collapse on click. Stop the
        // propagation so a tooltip open doesn't also toggle the section.
        event.preventDefault();
        event.stopPropagation();
        this._showDependencyTip = !this._showDependencyTip;
    }

    _handleWindowClick = (event) => {
        if (!this._showDependencyTip) return;
        // event.composedPath() is required because the click may have
        // originated inside our shadow root and we need to see whether
        // the trigger or the tooltip itself is on the path.
        const path = event.composedPath ? event.composedPath() : [];
        const anchor = this.template.querySelector(
            '.sfg-section__dep-anchor',
        );
        if (anchor && path.includes(anchor)) return;
        this._showDependencyTip = false;
    };

    _handleWindowKeydown = (event) => {
        if (event.key === 'Escape' && this._showDependencyTip) {
            this._showDependencyTip = false;
        }
    };

    connectedCallback() {
        window.addEventListener('click', this._handleWindowClick, true);
        window.addEventListener('keydown', this._handleWindowKeydown);
    }

    disconnectedCallback() {
        window.removeEventListener('click', this._handleWindowClick, true);
        window.removeEventListener('keydown', this._handleWindowKeydown);
    }

    handleAssetClick(event) {
        const anchor = event.currentTarget;
        const label = anchor?.dataset?.label;
        const href = anchor?.getAttribute('href');
        this.dispatchEvent(
            new CustomEvent('assetclick', {
                detail: { label, href },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
