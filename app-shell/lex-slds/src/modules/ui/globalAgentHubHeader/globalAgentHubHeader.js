import { LightningElement, api } from 'lwc';

/**
 * Global Agent Hub header. Sits at the very top of pages that belong
 * to the Sales Command Center experience. Renders as a compact trigger
 * (eyebrow line + SLDS page-header title + caret) that expands into a
 * listbox of agent contexts, each row showing the agent's headline
 * metric and period-over-period delta.
 *
 * Visual language matches `ui-page-header` (SLDS `slds-media` +
 * `slds-page-header__title` + a medium `<lightning-icon>` with an
 * SLDS `standard:*` icon name) so this header stacks visually with any
 * page-header rendered lower on the same page instead of clashing.
 * Selection dispatches a bubbling, composed `contextchange` event so a
 * consumer can wire routing/filter behaviour later.
 *
 * All styling uses SLDS design tokens (`--slds-g-color-*`,
 * `--slds-g-spacing-*`, `--slds-g-font-*`) so the component follows
 * the app's active theme.
 */

// Baseline agent contexts. Consumers can override via the `agents`
// @api if a different set is needed for a specific surface.
// iconName uses SLDS `standard:*` names so the trigger and dropdown
// rows render with SLDS's built-in colored icon containers (matches
// the sibling ui-page-header pattern).
const DEFAULT_AGENTS = [
    {
        id: 'all-agents',
        label: 'All Agents',
        subLabel: 'Agents Live',
        metric: '4 / 4',
        delta: '+9%',
        deltaDirection: 'up',
        iconName: 'standard:apps'
    },
    {
        id: 'lead-nurturing-agent',
        label: 'Lead Nurturing Agent',
        subLabel: 'Leads Nurtured',
        metric: '2K',
        delta: '+18%',
        deltaDirection: 'up',
        iconName: 'standard:lead'
    },
    {
        id: 'buyer-engagement-agent',
        label: 'Buyer Engagement Agent',
        subLabel: 'Leads Worked',
        metric: '4K',
        delta: '+24%',
        deltaDirection: 'up',
        iconName: 'standard:messaging_session'
    },
    {
        id: 'prospecting-agent',
        label: 'Autopilot AE',
        subLabel: 'New Prospects Identified',
        metric: '80',
        delta: '+17%',
        deltaDirection: 'up',
        iconName: 'standard:home'
    },
    {
        id: 'deal-management-agent',
        label: 'Deal Management Agent',
        subLabel: 'Deals Managed',
        metric: '150',
        delta: '+11%',
        deltaDirection: 'up',
        iconName: 'standard:opportunity'
    }
];

// Segmented view switcher shown to the right of the title. The
// `id` matches the tab id in salesCommandCenter so consumers can
// wire `viewchange` events to their existing tab handlers.
const DEFAULT_VIEW_TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'monitor', label: 'Monitor' },
    { id: 'optimize', label: 'Optimize' }
];

// Optimize-tab source switcher, rendered as an SLDS radio button group.
const OPTIMIZE_SOURCE_OPTIONS = [
    { label: 'AI Signals', value: 'ai-signals' },
    { label: 'Logs', value: 'logs' }
];

// Fallback for the Overview date filter. Consumers normally pass their
// own list through `dateRangeOptions`.
const DEFAULT_DATE_RANGE_OPTIONS = [
    { label: 'All', value: 'all' },
    { label: 'Last 7 days', value: '7d' },
    { label: 'Last 30 days', value: '30d' },
    { label: 'Last 90 days', value: '90d' }
];

// The named deployments of whichever agent is selected in the title
// dropdown. An org runs the same agent several times over with different
// audiences and playbooks, so a number that mixes them together answers
// nothing: "did the webinar follow-up work" and "is EMEA mid-market
// converting" are separate questions asked of the same agent. Named by
// the audience each one works rather than by template or region alone,
// because that is how the people who set them up talk about them.
const DEFAULT_AGENT_SCOPE_OPTIONS = [
    { label: 'All Agents', value: 'all' },
    { label: 'Webinar Follow-up', value: 'webinar-followup' },
    { label: 'Trial Signups', value: 'trial-signups' },
    { label: 'Demo Requests', value: 'demo-requests' },
    { label: 'EMEA Mid-Market', value: 'emea-mid-market' },
    { label: 'AMER Enterprise', value: 'amer-enterprise' },
    { label: 'APAC Commercial', value: 'apac-commercial' },
    { label: 'Renewal Expansion', value: 'renewal-expansion' },
    { label: 'Partner Referrals', value: 'partner-referrals' },
    { label: 'Dormant Pipeline', value: 'dormant-pipeline' }
];

export default class GlobalAgentHubHeader extends LightningElement {
    /** Small text above the trigger title (title-case). */
    @api eyebrow = 'Global Agent Hub · Command Center';

    _agents = DEFAULT_AGENTS;
    _selectedId = 'buyer-engagement-agent';
    _open = false;
    _boundHandleDocClick;

    _viewTabs = DEFAULT_VIEW_TABS;
    _selectedViewId = 'optimize';
    _viewResizeObserver;
    _selectedObject = 'contacts';
    _optimizeSource = 'ai-signals';
    _dateRange = '7d';
    _dateRangeOptions = DEFAULT_DATE_RANGE_OPTIONS;
    _agentScope = 'all';
    _agentScopeOptions = DEFAULT_AGENT_SCOPE_OPTIONS;

    get metricScopeLabel() {
        return this._selectedObject === 'leads'
            ? 'Showing Leads Metrics'
            : 'Showing Contacts Metrics';
    }

    /**
     * Optimize drops Monitor's metric-scope, filter and refresh controls and
     * keeps a settings menu of its own.
     */
    get isOptimizeView() {
        return this._selectedViewId === 'optimize';
    }

    /**
     * Overview adds the reporting controls that used to live in the
     * Overview tab's own page header: a date filter and Generate Report.
     * They sit to the left of the metric-scope menu so that the controls
     * shared with Monitor keep the same position when you switch tabs.
     */
    get isOverviewView() {
        return this._selectedViewId === 'overview';
    }

    /**
     * Buyer Engagement works contacts, leads, and person accounts as one
     * book, so there is no contacts-or-leads scope to pick and the menu
     * would only offer a choice that changes nothing. Every other agent
     * reports against one object at a time and keeps it.
     */
    get showMetricScope() {
        return this._selectedId !== 'buyer-engagement-agent';
    }

    // Parks the AI Signals / Logs switcher. `_optimizeSource` stays on
    // 'ai-signals', so consumers keep getting the signal workspace.
    showOptimizeSource = false;

    // Parks Overview's labelled Generate Report button. Reporting is still
    // reachable from the overflow menu in the action group.
    showOverviewReport = false;

    get optimizeSourceOptions() {
        return OPTIMIZE_SOURCE_OPTIONS;
    }

    get optimizeSource() {
        return this._optimizeSource;
    }

    /** Selected value of the Overview date filter. */
    @api
    get dateRange() {
        return this._dateRange;
    }
    set dateRange(value) {
        if (typeof value === 'string' && value) {
            this._dateRange = value;
        }
    }

    @api
    get dateRangeOptions() {
        return this._dateRangeOptions;
    }
    set dateRangeOptions(value) {
        if (Array.isArray(value) && value.length) {
            this._dateRangeOptions = value;
        }
    }

    /** Which deployment of the selected agent the Overview is reading. */
    @api
    get agentScope() {
        return this._agentScope;
    }
    set agentScope(value) {
        if (typeof value === 'string' && value) {
            this._agentScope = value;
        }
    }

    @api
    get agentScopeOptions() {
        const allLabel =
            this._selectedId === 'lead-nurturing-agent'
                ? 'All Lead Nurturing Agents'
                : this._selectedId === 'buyer-engagement-agent'
                  ? 'All Buyer Agents'
                  : 'All Agents';
        return this._agentScopeOptions.map((option) =>
            option.value === 'all' ? { ...option, label: allLabel } : option
        );
    }
    set agentScopeOptions(value) {
        if (Array.isArray(value) && value.length) {
            this._agentScopeOptions = value;
        }
    }

    get agentScopeClass() {
        return this._selectedId === 'lead-nurturing-agent'
            ? 'gah-agent-scope gah-agent-scope_wide'
            : 'gah-agent-scope';
    }

    /** Which object scope is selected (contacts | leads). */
    @api
    get selectedObject() {
        return this._selectedObject;
    }
    set selectedObject(value) {
        if (value === 'contacts' || value === 'leads') {
            this._selectedObject = value;
        }
    }

    /**
     * Override the built-in agent list. Ignored if not a non-empty array
     * so the built-in default keeps working out of the box.
     */
    @api
    get agents() {
        return this._agents;
    }
    set agents(value) {
        if (Array.isArray(value) && value.length) {
            this._agents = value;
        }
    }

    /** Which agent id is currently active. */
    @api
    get selectedId() {
        return this._selectedId;
    }
    set selectedId(value) {
        if (typeof value === 'string' && value) {
            this._selectedId = value;
        }
    }

    /**
     * Override the segmented view tabs (defaults to
     * Overview / Monitor / Optimize).
     */
    @api
    get viewOptions() {
        return this._viewTabs;
    }
    set viewOptions(value) {
        if (Array.isArray(value) && value.length) {
            this._viewTabs = value;
        }
    }

    /** Which view id is currently selected in the segmented switcher. */
    @api
    get selectedViewId() {
        return this._selectedViewId;
    }
    set selectedViewId(value) {
        if (typeof value === 'string' && value) {
            this._selectedViewId = value;
        }
    }

    get viewTabs() {
        // Note: selection styling is NOT driven by a per-button
        // class. The blue-pill visual comes from the overlay layer's
        // clip-path (positioned in `_positionViewOverlay`). Buttons
        // only need `isSelected` for `aria-selected`.
        return this._viewTabs.map((tab) => ({
            ...tab,
            isSelected: tab.id === this._selectedViewId
        }));
    }

    get selectedAgent() {
        return (
            this._agents.find((a) => a.id === this._selectedId) ||
            this._agents[0]
        );
    }

    get triggerLabel() {
        return this.selectedAgent?.label || 'Select context';
    }

    get triggerIconName() {
        // Global Agent Hub trigger always uses the Astro glyph
        // (`standard:agent_astro`) regardless of which agent is
        // currently selected: the header represents "the hub",
        // not a specific agent. Per-agent icons still render in
        // the dropdown rows below (see `optionRows`).
        return 'standard:agent_astro';
    }

    /**
     * Wrapper class uses SLDS dropdown-trigger semantics. `slds-is-open`
     * exposes the open state to any consumer inspecting SLDS classes.
     */
    get wrapperClass() {
        return this._open
            ? 'gah-header slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open'
            : 'gah-header slds-dropdown-trigger slds-dropdown-trigger_click';
    }

    /**
     * Panel uses `slds-dropdown` so its theming hooks match anything
     * else in the app that opens a dropdown. `slds-hide` keeps the
     * panel out of a11y trees when closed without needing display:none
     * overrides in component CSS.
     */
    get panelClass() {
        return this._open
            ? 'gah-header__panel slds-dropdown slds-dropdown_left slds-dropdown_medium'
            : 'gah-header__panel slds-dropdown slds-dropdown_left slds-dropdown_medium slds-hide';
    }

    get contextCountLabel() {
        const n = this._agents.length;
        return `${n} ${n === 1 ? 'context' : 'contexts'}`;
    }

    get optionRows() {
        return this._agents.map((agent) => {
            const isSelected = agent.id === this._selectedId;
            const hasDelta = !!agent.delta;
            const isDown =
                (agent.deltaDirection || '').toLowerCase() === 'down';
            return {
                ...agent,
                isSelected,
                hasDelta,
                deltaClass: isDown
                    ? 'gah-option__delta gah-option__delta_down'
                    : 'gah-option__delta gah-option__delta_up',
                // Extend SLDS's listbox option classes so hover/focus
                // rings, padding, and click-target width are inherited
                // for free; `gah-option*` only adds the metric column
                // and the selected-row tint on top.
                rowClass: isSelected
                    ? 'slds-listbox__option slds-listbox__option_entity gah-option gah-option_selected'
                    : 'slds-listbox__option slds-listbox__option_entity gah-option'
            };
        });
    }

    connectedCallback() {
        this._boundHandleDocClick = this.handleDocClick.bind(this);
        document.addEventListener('click', this._boundHandleDocClick);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._boundHandleDocClick);
        if (this._viewResizeObserver) {
            this._viewResizeObserver.disconnect();
            this._viewResizeObserver = null;
        }
    }

    renderedCallback() {
        this._positionViewOverlay();
        this._ensureViewResizeObserver();
    }

    /**
     * Compute the `clip-path` inset that reveals only the currently-
     * selected tab within `.gah-view-tabs__overlay`, and write it to
     * a CSS custom property so the overlay's own `transition:
     * clip-path` handles the sliding animation.
     *
     * The base row and overlay share the same intrinsic layout, so
     * the selected button's `offsetLeft` / `offsetWidth` in the base
     * translate 1:1 to a mask on the overlay. Zero-width guards
     * cover the first-paint case where the container hasn't been
     * laid out yet: ResizeObserver picks it up on the next tick.
     *
     * If the selected button can't be found (e.g. `_selectedViewId`
     * points to a tab that isn't in `viewTabs`), the CSS default
     * `inset(0 100% 0 0 round 999px)` keeps the overlay hidden.
     * Labels never render invisibly.
     */
    _positionViewOverlay() {
        const wrap = this.template.querySelector('.gah-view-tabs');
        if (!wrap) return;
        const base = wrap.querySelector('.gah-view-tabs__base');
        if (!base) return;
        if (base.clientWidth === 0) return;
        const btn = base.querySelector(
            `.gah-view-tab[data-id="${this._selectedViewId}"]`
        );
        if (!btn) return;
        const baseWidth = base.clientWidth;
        const left = btn.offsetLeft;
        const right = baseWidth - (btn.offsetLeft + btn.offsetWidth);
        wrap.style.setProperty(
            '--gah-view-overlay-clip',
            `inset(0 ${right}px 0 ${left}px round 999px)`
        );
    }

    _ensureViewResizeObserver() {
        if (this._viewResizeObserver) return;
        if (typeof ResizeObserver === 'undefined') return;
        const wrap = this.template.querySelector('.gah-view-tabs');
        if (!wrap) return;
        this._viewResizeObserver = new ResizeObserver(() => {
            this._positionViewOverlay();
        });
        this._viewResizeObserver.observe(wrap);
    }

    handleDocClick() {
        // Click anywhere outside the panel/trigger closes it. Trigger
        // + panel handlers stop propagation so their own clicks don't
        // hit this handler and close prematurely.
        if (this._open) this._open = false;
    }

    handlePanelClick(event) {
        event.stopPropagation();
    }

    handleTriggerClick(event) {
        event.stopPropagation();
        this._open = !this._open;
    }

    handleTriggerKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this._open = !this._open;
        } else if (event.key === 'Escape' && this._open) {
            this._open = false;
        }
    }

    handleOptionClick(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id) return;
        if (id === this._selectedId) {
            this._open = false;
            return;
        }
        this._selectedId = id;
        this._open = false;
        const option = this._agents.find((a) => a.id === id);
        this.dispatchEvent(
            new CustomEvent('contextchange', {
                detail: { id, option },
                bubbles: true,
                composed: true
            })
        );
    }

    handleViewTabClick(event) {
        // Stop propagation so clicking a view pill doesn't also toggle
        // the context dropdown via the wrapper's onclick.
        event.stopPropagation();
        const id = event.currentTarget.dataset.id;
        if (!id || id === this._selectedViewId) return;
        this._selectedViewId = id;
        const tab = this._viewTabs.find((t) => t.id === id);
        this.dispatchEvent(
            new CustomEvent('viewchange', {
                detail: { id, tab },
                bubbles: true,
                composed: true
            })
        );
    }

    handleMetricScopeSelect(event) {
        event.stopPropagation();
        const value = event.detail?.value;
        if (value !== 'contacts' && value !== 'leads') return;
        if (value === this._selectedObject) return;
        this._selectedObject = value;
        this.dispatchEvent(
            new CustomEvent('objectchange', {
                detail: { value },
                bubbles: true,
                composed: true
            })
        );
    }

    // Named to match ui-page-header's `filter` event, so a consumer can
    // point both at the same handler.
    handleFilterClick() {
        this.dispatchEvent(
            new CustomEvent('filter', { bubbles: true, composed: true })
        );
    }

    handleDateRangeChange(event) {
        // lightning-combobox's own change event is composed and would
        // otherwise surface alongside `daterangechange`.
        event.stopPropagation();
        const value = event.detail?.value;
        if (!value || value === this._dateRange) return;
        this._dateRange = value;
        this.dispatchEvent(
            new CustomEvent('daterangechange', {
                detail: { value },
                bubbles: true,
                composed: true
            })
        );
    }

    handleAgentScopeChange(event) {
        // lightning-combobox's own change event is composed and would
        // otherwise surface alongside `agentscopechange`.
        event.stopPropagation();
        const value = event.detail?.value;
        if (!value || value === this._agentScope) return;
        this._agentScope = value;
        const option = this.agentScopeOptions.find((o) => o.value === value);
        this.dispatchEvent(
            new CustomEvent('agentscopechange', {
                detail: { value, option },
                bubbles: true,
                composed: true
            })
        );
    }

    /**
     * Overview's overflow menu: Generate Report and the export items that
     * used to sit beside it. Reports the pick rather than acting on it,
     * since generating and exporting are the consumer's to run.
     */
    handleOverviewActionSelect(event) {
        event.stopPropagation();
        const value = event.detail?.value;
        if (!value) return;
        this.dispatchEvent(
            new CustomEvent('overviewactionselect', {
                detail: { value },
                bubbles: true,
                composed: true
            })
        );
    }

    /**
     * Optimize's settings menu. Reports which item was picked rather than
     * acting on it, since where Guided Config opens is the consumer's call.
     */
    handleOptimizeSettingsSelect(event) {
        event.stopPropagation();
        const value = event.detail?.value;
        if (!value) return;
        this.dispatchEvent(
            new CustomEvent('optimizesettingsselect', {
                detail: { value },
                bubbles: true,
                composed: true
            })
        );
    }

    handleOptimizeSourceChange(event) {
        // lightning-radio-group's own change event is composed and would
        // otherwise surface alongside `optimizesourcechange`.
        event.stopPropagation();
        const value = event.detail?.value;
        if (value !== 'ai-signals' && value !== 'logs') return;
        if (value === this._optimizeSource) return;
        this._optimizeSource = value;
        this.dispatchEvent(
            new CustomEvent('optimizesourcechange', {
                detail: { value },
                bubbles: true,
                composed: true
            })
        );
    }
}
