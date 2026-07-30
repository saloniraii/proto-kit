import { LightningElement } from 'lwc';
import { getProfile } from 'data/profile';
import { getCloudOptions } from 'data/clouds';
import {
    getFeatures,
    getFeaturesBySection,
    setFeatureCardState,
} from 'data/features';
import { subscribeUserFeatures } from 'data/userFeatures';
import { getInitialSetups } from 'data/initialSetups';
import {
    getFeatureSetsByCloud,
    getFeatureSetPreview,
} from 'data/featureSets';
import { setNavSource } from 'data/navSource';
import { navigate } from '../../../router';

// SFGo top-nav tab strip — Figma node 51269-54077. Cloud-scoped
// pills replaced the earlier Home / Initial Setup / Feature Sets /
// Features / My Clouds nav on this rev. Each entry pairs a stable
// selection id with the branded cloud icon consumed by
// <sfg-cloud-icon>. The Agentforce entry is a synthetic first tab —
// it's not a real cloud in data/clouds.js, but its icon is registered
// alongside the 29 canonical clouds so pill rendering stays uniform.
//
// Content for each tab will be defined in a follow-up (see user's
// "structure inside these tabs next"). For now the JTBD grid still
// renders as the default fallback so the page isn't empty.
const HERO_TABS = [
    { id: 'agentforce', label: 'Agentforce', iconName: 'agentforce' },
    { id: 'sales', label: 'Sales', iconName: 'sales' },
    {
        id: 'financial-services',
        label: 'Financial Services',
        iconName: 'financial-services',
    },
    { id: 'healthcare', label: 'Healthcare', iconName: 'healthcare' },
    { id: 'service', label: 'Service', iconName: 'service' },
];

/**
 * Session-scoped memory of the last-selected cloud tab.
 *
 * Leaving the landing for a feature / feature-set / initial-setup
 * page unmounts this component; coming back (breadcrumb or in-page
 * Back) remounts it fresh, which would otherwise snap the selection
 * to the Agentforce default.  Persisting the choice restores the tab
 * the user was actually on.  sessionStorage (per browser tab) mirrors
 * the navSource module's model — it survives client-side route
 * changes and a refresh, but a brand-new tab starts clean.
 */
const SELECTED_TAB_STORAGE_KEY = 'sfg.selectedTab.v1';

/** True when `id` maps to a rendered pill.  Derived from HERO_TABS so
 *  a stored value that no longer exists (tab renamed/removed) can't
 *  stick around and select nothing. */
function _isKnownTab(id) {
    return HERO_TABS.some((t) => t.id === id);
}

/** Persisted tab, or the first HERO_TABS pill (Agentforce) when
 *  nothing valid is stored.  try/catch so privacy-mode / disabled
 *  storage degrades to the default instead of throwing during
 *  field initialization. */
function _readInitialTab() {
    try {
        if (typeof sessionStorage !== 'undefined' && sessionStorage) {
            const stored = sessionStorage.getItem(SELECTED_TAB_STORAGE_KEY);
            if (stored && _isKnownTab(stored)) return stored;
        }
    } catch (_) {
        // fall through to the default below
    }
    return HERO_TABS[0].id;
}

/** Persist the selected tab.  Non-fatal on failure — the in-session
 *  selection still works; only the cross-navigation restore is lost. */
function _writeSelectedTab(id) {
    if (!_isKnownTab(id)) return;
    try {
        if (typeof sessionStorage !== 'undefined' && sessionStorage) {
            sessionStorage.setItem(SELECTED_TAB_STORAGE_KEY, id);
        }
    } catch (_) {
        // ignore — see _writeSelectedTab doc
    }
}

/**
 * Last known scrollTop of the landing's scroll container (the shell's
 * `.app-main`).  Captured when the landing unmounts (navigating into a
 * feature / feature-set / initial-setup page) and re-applied when it
 * remounts, so Back returns the user to the exact place they left off
 * instead of the top.
 *
 * Module-scoped so it survives the component's unmount/remount across
 * client-side route changes within the same page load; a full browser
 * reload naturally resets it to 0, which is the right behavior — a cold
 * load should start at the top.
 */
let _savedScrollTop = 0;

/**
 * Progress dropdown options for the Features-tab toolbar. Values map
 * directly to sfg-feature-card `state` ids so the filter is a simple
 * equality check. The empty option clears the filter.
 */
const PROGRESS_OPTIONS = [
    { label: 'All Progress', value: '' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Completed', value: 'complete' },
    { label: 'Not Started', value: 'not-started' },
    { label: 'Suggested', value: 'suggested' },
    { label: 'View Only', value: 'view-only' },
    { label: 'Monitor', value: 'monitor' },
    { label: 'Not Owned', value: 'upsell' },
];

/**
 * Placeholder options for the Availability + Other dropdowns. These
 * filters are wireframe-only per Figma node 17184-25247 (both fields
 * default to "Placeholder"); they don't affect the visible cards.
 */
const AVAILABILITY_OPTIONS = [
    { label: 'Any Availability', value: '' },
    { label: 'Available now', value: 'available' },
    { label: 'Coming soon', value: 'soon' },
    { label: 'Included in edition', value: 'included' },
];

const OTHER_OPTIONS = [
    { label: 'None', value: '' },
    { label: 'Recently updated', value: 'recent' },
    { label: 'Popular', value: 'popular' },
];

export default class SalesforceGo extends LightningElement {
    _profile = getProfile();
    // Restore the tab the user last had selected (persisted in
    // sessionStorage via _writeSelectedTab) so returning from a
    // feature / feature-set / initial-setup page lands on the same
    // tab.  Falls back to the first HERO_TABS pill (Agentforce) on a
    // fresh session / unavailable storage.
    _selectedTab = _readInitialTab();
    _toolbarQuery = '';
    _selectedCloud = '';
    _selectedProgress = '';
    _selectedAvailability = '';
    _selectedOther = '';

    // Bumped whenever we mutate the in-session feature-state override
    // map (see data/features setFeatureCardState). The section-building
    // helpers read this counter so LWC's reactivity system knows they
    // depend on the override version — without it, mutating the module-
    // level override map would not trigger a re-render.
    _stateRevision = 0;

    // sfg-feature-builder open state + edit target. Reactive class
    // fields so LWC re-evaluates `builderOpen` / `builderEditingId`
    // on every mutation without needing @track.
    builderOpen = false;
    builderEditingId = '';

    // Custom (non-SLDS) actions dropdown in the tab strip — bundles the
    // demo-only "+ Create" and "Reset" affordances behind one small
    // trigger. Reactive so open/close re-renders the flyout.
    menuOpen = false;

    // Unsubscribe handle from data/userFeatures — installed on
    // connectedCallback, torn down on disconnectedCallback so we
    // don't leak listeners across route changes.
    _unsubscribeUserFeatures = null;

    // Cached shell scroll container (.app-main) + a one-shot flag that
    // arms the scroll restore for the first render after (re)mount.
    // See renderedCallback / disconnectedCallback / _restoreScroll.
    _scrollEl = null;
    _scrollRestorePending = false;

    connectedCallback() {
        // Re-render the landing every time the user-features store
        // mutates.  Save / delete / edit all fan out through this
        // one signal — the store fires the listener after the
        // localStorage write, so a bump of _stateRevision picks up
        // the freshly-written record on the next getter read.
        this._unsubscribeUserFeatures = subscribeUserFeatures(() => {
            this._stateRevision += 1;
        });

        // Close the actions dropdown on any outside click. The trigger
        // stops propagation on its own click so opening the menu never
        // reaches this listener and self-closes.
        this._onDocClick = () => {
            if (this.menuOpen) this.menuOpen = false;
        };
        document.addEventListener('click', this._onDocClick);

        // Arm the scroll restore for the first render after this mount.
        // Consumed once in renderedCallback so subsequent re-renders
        // (tab switches, store updates) don't yank the user's scroll.
        this._scrollRestorePending = true;
    }

    disconnectedCallback() {
        if (typeof this._unsubscribeUserFeatures === 'function') {
            this._unsubscribeUserFeatures();
            this._unsubscribeUserFeatures = null;
        }
        if (this._onDocClick) {
            document.removeEventListener('click', this._onDocClick);
            this._onDocClick = null;
        }
        // Snapshot the landing's scroll position on the way out so a
        // return trip can restore it.  disconnectedCallback runs while
        // .app-main still holds the landing's scrollTop — before the
        // shell router's own scroll-reset rAF fires for the outgoing
        // navigation — so this reads the real position, not 0.
        if (this._scrollEl) {
            _savedScrollTop = this._scrollEl.scrollTop || 0;
        }
        this._scrollEl = null;
    }

    renderedCallback() {
        if (!this._scrollRestorePending) return;
        this._scrollRestorePending = false;
        // Cache the scroll container now that the landing's DOM is in
        // the tree, then restore the saved position.
        this._scrollEl = this._findScroller();
        this._restoreScroll();
    }

    /**
     * Re-apply the saved landing scroll position after a remount.
     *
     * The shell router resets the scroll region to the top on every
     * path change via a single requestAnimationFrame (see shell/app
     * `_resetPageScroll`).  Scheduling our restore in a rAF here lands
     * it *after* that reset within the same frame (rAF callbacks run in
     * registration order, and the router's was registered first, at
     * route-change time).  So the top-reset happens, then we put the
     * user back where they were — no coupling to the router internals.
     */
    _restoreScroll() {
        const target = _savedScrollTop;
        if (!target) return; // nothing saved → leave at the top
        const apply = () => {
            const el = this._scrollEl || this._findScroller();
            if (el) el.scrollTop = target;
        };
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(apply);
        } else {
            apply();
        }
    }

    /**
     * Nearest scrollable ancestor, crossing shadow boundaries via
     * getRootNode().host.  In lex-slds this resolves to shell-app's
     * `.app-main`, but the walk stays generic so it keeps working if
     * the surrounding chrome changes.  Unlike the feature page's
     * variant we don't require scrollHeight > clientHeight — we want
     * the container reference even when the content is momentarily
     * short, so disconnectedCallback can still read/write its
     * scrollTop.  Returns null when none is found.
     */
    _findScroller() {
        let node = this.template.host;
        while (node) {
            if (node.nodeType === 1) {
                const overflowY = getComputedStyle(node).overflowY;
                if (overflowY === 'auto' || overflowY === 'scroll') {
                    return node;
                }
            }
            if (node.parentElement) {
                node = node.parentElement;
            } else {
                const root =
                    typeof node.getRootNode === 'function'
                        ? node.getRootNode()
                        : null;
                node = root && 'host' in root ? root.host : null;
            }
        }
        return null;
    }

    // "Hi Jordan, Welcome to Salesforce Go!" — Jordan is the placeholder
    // in Figma (node 51088-30404); we source the real first name from
    // the profile so the header stays personalised even after profile
    // edits.
    get welcomeGreeting() {
        return `Hi ${this._profile.firstName}, Welcome to Salesforce Go!`;
    }

    // Placeholder handler for the hero's "Watch a video." affordance.
    // Suppresses the default in-page anchor jump; the real video
    // destination is TBD from Design.
    handleWatchVideoClick(event) {
        event.preventDefault();
    }

    get heroTabs() {
        return HERO_TABS.map((tab) => {
            const isSelected = this._selectedTab === tab.id;
            return {
                ...tab,
                buttonClass: isSelected
                    ? 'sfg-tabs__button sfg-tabs__button_selected'
                    : 'sfg-tabs__button',
                ariaSelected: String(isSelected),
                tabIndex: isSelected ? 0 : -1,
            };
        });
    }

    handleTabClick(event) {
        event.preventDefault();
        this._selectedTab = event.currentTarget.dataset.id;
        // Remember the choice so returning to the landing from a
        // feature / feature-set / initial-setup page restores this
        // tab instead of snapping back to the Agentforce default.
        _writeSelectedTab(this._selectedTab);
    }

    /**
     * Cloud filter options — canonical list from data/clouds with an
     * "All Clouds" sentinel (empty value) at the top so the user can
     * clear the filter without a separate reset control.
     */
    get cloudOptions() {
        return [{ label: 'All Clouds', value: '' }, ...getCloudOptions()];
    }

    /**
     * Ordered list of section groups for the landing. Grouping depends
     * on the active hero tab:
     *
     *   Home     — JTBD sections from data/features (Get Started with
     *              Agentforce, Set Up Sales, …), each divider carries a
     *              "View All" link into its section-detail page.
     *   Features — two synthetic buckets, "In Progress" and "Features
     *              in my Org", split by the card state. No "View All"
     *              (the tab already shows every feature).
     *
     * All other tabs currently fall through to the Home grouping —
     * they'll get their own layouts as they're wired up.
     *
     * The cloud filter from the toolbar is applied on top of whichever
     * grouping is active: empty sections drop out, and each divider's
     * count reflects the filtered total.
     */
    get featureSections() {
        // Agentforce keeps its JTBD grouping (the single surviving group
        // after filtering is "Agents"). Every real cloud tab collapses to
        // one flat "Features" section holding all that cloud's cards.
        const groups =
            this._selectedTab === 'agentforce'
                ? this._sectionsForHomeTab()
                : this._sectionsForCloudTab();
        return this._applyFilters(groups);
    }

    /**
     * Initial Setup section — cloud-scoped "start setting up this cloud"
     * cards (SFGo Component Library node 17032-73862). Rendered at the
     * top of the body, under its own sfg-section-divider labeled
     * "Initial Setup".
     *
     * Scoping: the selected cloud pill in the top tab strip
     * (`_selectedTab`) is the cloud id. The section shows only the
     * initial-setup card(s) for that cloud. Returns null when the
     * selected cloud has no initial-setup record (e.g. Agentforce, or
     * clouds without a card yet) so the template can lwc:if on
     * hasInitialSetupSection without a stale header flashing above an
     * empty grid.
     */
    get initialSetupSection() {
        const tab = this._selectedTab;
        // Records surface under `tab` when set, otherwise their own
        // `cloud` (e.g. the Foundations card carries tab:'agentforce'
        // so it appears on the Agentforce pill).
        const cards = getInitialSetups().filter(
            (c) => (c.tab || c.cloud) === tab,
        );
        if (cards.length === 0) return null;
        return {
            key: 'initial-setup',
            label: 'Initial Setup',
            count: cards.length,
            cards,
        };
    }

    get hasInitialSetupSection() {
        return !!this.initialSetupSection;
    }

    /**
     * Feature Set section — solution-oriented bundles from
     * data/featureSets (SFGo Component Library node 2006-7817).
     * The section is surfaced on two tabs:
     *
     *   • Feature Sets tab — the full grid, as the sole section on
     *     that view. Divider label: "Feature Sets".
     *   • Home tab           — teaser row under a "Feature Sets in
     *     your Org" divider, right below Initial Setup and above
     *     the JTBD feature groups.
     *
     * Both surfaces share the same expansion logic and card shape;
     * only the divider label differs. `_buildFeatureSetSection` is
     * the shared builder so any future filter (e.g. "only show
     * enabled sets on Home") stays in one place.
     *
     * The cloud combobox applies the same way it does elsewhere on
     * the landing so users can scope by cloud without changing tabs.
     * Progress / Availability / Other don't apply — those are
     * feature-card semantics and don't map onto set cards.
     */
    get featureSetSection() {
        // Feature Sets is the third and final section on every real cloud
        // tab (below Initial Setup + Features). Agentforce has no sets, so
        // _buildFeatureSetSection returns null there.
        if (this._selectedTab === 'agentforce') return null;
        return this._buildFeatureSetSection('feature-sets', 'Feature Sets');
    }

    _buildFeatureSetSection(key, label) {
        // Feature sets are single-cloud; scope them to the selected
        // cloud pill. The Agentforce tab has no feature sets of its
        // own, so it shows none.
        const tab = this._selectedTab;
        if (tab === 'agentforce') return null;
        const sets = getFeatureSetsByCloud(tab);
        if (sets.length === 0) return null;
        // Expand each set into the shape sfg-feature-set-card wants:
        // the raw record plus a `features` preview list resolved
        // against data/features (so titles + locked flags track the
        // underlying feature records).
        const cards = sets.map((set) => ({
            ...set,
            preview: getFeatureSetPreview(set),
        }));
        return { key, label, count: cards.length, cards };
    }

    get hasFeatureSetSection() {
        return !!this.featureSetSection;
    }

    /**
     * True on the Features tab, which unlocks the extended toolbar (sync
     * button + Progress / Availability / Other dropdowns) per Figma
     * node 17184-25247. Home keeps the compact Search + Cloud toolbar.
     */
    get showExtraFilters() {
        return this._selectedTab === 'features';
    }

    get progressOptions() {
        return PROGRESS_OPTIONS;
    }

    get availabilityOptions() {
        return AVAILABILITY_OPTIONS;
    }

    get otherOptions() {
        return OTHER_OPTIONS;
    }

    _sectionsForHomeTab() {
        // Subscribe to override changes so a bump of _stateRevision
        // re-triggers this getter chain (Reset button, future state
        // flips). void keeps the reference from being tree-shaken or
        // read as dead code.
        void this._stateRevision;
        return getFeaturesBySection().map((group) => ({
            key: group.section.id,
            id: group.section.id,
            label: group.section.label,
            features: group.features,
            // Interstitial marker — the template renders another
            // "Feature Sets in your Org" section immediately after
            // any group with this flag. Positioned this way so the
            // Feature Sets card row breaks up the long JTBD stack
            // between Service & Commerce and Administer Your Org.
            showFeatureSetsAfter: group.section.id === 'service-and-commerce',
        }));
    }

    /** Real cloud tabs (Sales, Service, …) render a single flat
     *  "Features" section holding every card for that cloud. Cloud
     *  scoping happens in _applyFilters, so we hand it the full list
     *  and let the filter narrow to the selected pill. */
    _sectionsForCloudTab() {
        void this._stateRevision;
        return [
            {
                key: 'features',
                id: null,
                label: 'Features',
                features: getFeatures(),
            },
        ];
    }

    /**
     * Apply the active cloud-tab scope (+ any progress filter) to each
     * group and drop groups that end up empty.
     *
     * The selected cloud pill (`_selectedTab`) scopes the whole page:
     *   • Agentforce tab — all agentforce-type features, regardless of
     *     their underlying cloud (they carry the real cloud on `cloud`
     *     but belong to the Agentforce family via `type`).
     *   • Any real cloud tab — that cloud's non-agentforce features
     *     only, so Agentforce cards stay exclusive to the Agentforce
     *     tab now that it has its own home.
     *
     * Progress is still honored on top of the cloud scope; Availability
     * + Other remain Figma placeholders (render but don't filter).
     */
    _applyFilters(groups) {
        const tab = this._selectedTab;
        const isAgentforce = tab === 'agentforce';
        const progress = this._selectedProgress;
        return groups
            .map((group) => {
                let features = group.features;
                if (isAgentforce) {
                    features = features.filter((f) => f.type === 'agentforce');
                } else if (tab) {
                    features = features.filter(
                        (f) => f.cloud === tab && f.type !== 'agentforce',
                    );
                }
                if (progress) {
                    features = features.filter((f) => f.state === progress);
                }
                return { ...group, count: features.length, features };
            })
            .filter((group) => group.features.length > 0);
    }

    /** True when the filtered list has at least one section to render. */
    get hasFeatureSections() {
        return this.featureSections.length > 0;
    }

    /** True when the page has anything at all to render — tab-aware
     *  because the Feature Sets and Initial Setup tabs intentionally
     *  hide the feature grid (only their own cards are visible on
     *  those tabs). On all other tabs we include the feature grid
     *  + the home teaser section so a cloud filter that clears one
     *  section but matches another still shows something useful and
     *  skips the "no features match" state. */
    get hasAnyContent() {
        return (
            this.hasInitialSetupSection ||
            this.hasFeatureSections ||
            this.hasFeatureSetSection
        );
    }

    /** Human label for the selected cloud (for the empty-state copy). */
    get selectedCloudLabel() {
        if (!this._selectedCloud) return '';
        const opt = getCloudOptions().find((o) => o.value === this._selectedCloud);
        return opt ? opt.label : this._selectedCloud;
    }

    /**
     * True when any filter beyond cloud is active. Used by the empty
     * state to decide whether "No features available for {cloud}" is
     * still an accurate story (cloud-only) or if we should show the
     * broader "no features match the current filters" message.
     */
    get hasExtraFiltersActive() {
        return Boolean(
            this._selectedProgress ||
                this._selectedAvailability ||
                this._selectedOther,
        );
    }

    /** True when cloud is the sole active filter (drives empty-state copy). */
    get isCloudOnlyEmpty() {
        return Boolean(this._selectedCloud) && !this.hasExtraFiltersActive;
    }

    /** Label on the empty-state reset button. */
    get clearFiltersLabel() {
        return this.hasExtraFiltersActive ? 'Clear all filters' : 'Show all clouds';
    }

    /**
     * Reset every toolbar filter — cloud + the three Features-tab
     * dropdowns. The empty-state button doesn't know which filter
     * caused the wipeout, so clearing all of them is the safe fallback.
     */
    handleClearCloud(event) {
        event.preventDefault();
        this._selectedCloud = '';
        this._selectedProgress = '';
        this._selectedAvailability = '';
        this._selectedOther = '';
    }

    /**
     * CTA on a feature card → open its dedicated feature page. Every card
     * state except `placeholder` navigates. The featureId travels with the
     * event so we don't need to walk the DOM to figure out which card.
     */
    handleFeatureCta(event) {
        const { featureId, state } = event.detail || {};
        if (!featureId || state === 'placeholder') return;
        // Hint to the feature page that we're arriving from the Salesforce
        // Go landing so it can drop the middle "Feature Set" breadcrumb.
        // The featureId is threaded through so the hint is scoped to this
        // destination — if the user later deep-links to a different
        // feature on the same tab, the stale hint won't shorten that
        // page's breadcrumb (see data/navSource stale-target guard).
        setNavSource('salesforce-go-homepage', featureId);
        navigate(`/setup/salesforce-go/feature/${featureId}`);
    }

    /**
     * CTA on an Initial Setup card → open its dedicated setup page.
     * Reuses the same nav-source hint pattern as feature cards so
     * the page's breadcrumb can collapse the intermediate crumb
     * when the user arrived from the landing (vs. a cold deep link).
     */
    handleInitialSetupCta(event) {
        const { setupId, cloud } = event.detail || {};
        const target = setupId || cloud;
        if (!target) return;
        setNavSource('salesforce-go-homepage', `initial-setup:${target}`);
        navigate(`/setup/salesforce-go/initial-setup/${target}`);
    }

    /**
     * CTA on a Feature Set card → open its dedicated page. The set id
     * travels with the event as `setId` (renamed from `id` because
     * `id` is a reserved DOM attribute in LWC and wouldn't propagate
     * to the component property). Same nav-source hint pattern as
     * feature / initial-setup cards so downstream pages can shorten
     * breadcrumbs when the user arrived from the landing.
     */
    handleFeatureSetCta(event) {
        const { setId } = event.detail || {};
        if (!setId) return;
        setNavSource('salesforce-go-homepage', `feature-set:${setId}`);
        navigate(`/setup/salesforce-go/feature-set/${setId}`);
    }

    handleFeatureAction(event) {
        const { state, title, buttonId } = event.detail || {};
        // eslint-disable-next-line no-console
        console.log(
            '[SalesforceGo] Secondary action clicked:',
            title,
            `(${state})`,
            `→ ${buttonId}`,
        );
    }

    handleToolbarSearchChange(event) {
        this._toolbarQuery = event.target.value || '';
    }

    handleCloudChange(event) {
        this._selectedCloud = event.detail.value;
    }

    handleProgressChange(event) {
        this._selectedProgress = event.detail.value;
    }

    handleAvailabilityChange(event) {
        this._selectedAvailability = event.detail.value;
    }

    handleOtherChange(event) {
        this._selectedOther = event.detail.value;
    }

    /**
     * Sync icon is a visual affordance per Figma — it doesn't map to any
     * real backend refresh in this prototype. Handler exists so the
     * button dispatches a predictable, testable event.
     */
    handleSyncClick() {
        // eslint-disable-next-line no-console
        console.log('[SalesforceGo] Sync clicked (placeholder)');
    }

    /**
     * Reset button on the right edge of the tab strip — prototype-only
     * demo affordance. Sends every feature card back to `not-started`
     * *except* Upsell and Monitor:
     *
     *   • Upsell — the user doesn't own it, so "not started" makes
     *              no sense. The card stays as View Feature.
     *   • Monitor — these cards report on ambient adoption metrics
     *              (License Usage, etc.) and are stateless from a
     *              setup-lifecycle perspective. Skipping keeps the
     *              landing populated with usable content after Reset.
     *
     * Writes through data/features.setFeatureCardState so the changes
     * persist in sessionStorage — every feature-page navigation, refresh,
     * and back-and-forward on the same tab sees the reset state. To
     * fully wipe the overlay (revert to the authored baseline for the
     * two skipped states too) use clearFeatureCardStateOverrides().
     *
     * Bumping _stateRevision at the end is what actually triggers the
     * re-render — the override map lives in module scope, so LWC's
     * reactivity has no direct signal without a bumped tracked field.
     */
    /**
     * "+ Create" button in the tab strip.  Opens the builder in
     * create mode (empty editing-id → the builder resets its form
     * on hydrate).
     */
    /** Exposed to the template as a string so aria-expanded reflects
     *  the current open state. */
    get menuExpanded() {
        return String(this.menuOpen);
    }

    /** Toggle the custom actions dropdown. stopPropagation keeps this
     *  click from bubbling to the document-level close listener (which
     *  would otherwise immediately re-close a menu we just opened). */
    handleMenuToggle(event) {
        event.preventDefault();
        event.stopPropagation();
        this.menuOpen = !this.menuOpen;
    }

    handleCreateFromMenu(event) {
        this.menuOpen = false;
        this.handleCreateFeatureClick(event);
    }

    handleResetFromMenu(event) {
        this.menuOpen = false;
        this.handleResetClick(event);
    }

    /**
     * Cloud id seeded into the builder's Cloud dropdown when opening
     * in create mode.  Mirrors the currently-selected cloud tab so a
     * new feature defaults to the cloud the user is viewing.  The
     * synthetic "agentforce" tab isn't a real cloud, so pass '' and
     * let the builder fall back to its first authored cloud.
     */
    get builderDefaultCloud() {
        return this._selectedTab === 'agentforce' ? '' : this._selectedTab;
    }

    handleCreateFeatureClick(event) {
        event.preventDefault();
        this.builderEditingId = '';
        this.builderOpen = true;
    }

    handleBuilderClose() {
        this.builderOpen = false;
        // editing-id is intentionally left as-is on close — if the
        // user re-opens quickly (e.g. mistap on Cancel) they'd
        // probably want to keep editing the same record.  The
        // Create-feature button below resets it explicitly.
    }

    handleBuilderSaved() {
        // The store's subscribe callback already bumped
        // _stateRevision, so the landing grid re-renders on the
        // next tick with the new/updated card.  All we do here is
        // close the panel — one action, panel closes, user sees the
        // resulting card.
        this.builderOpen = false;
        this.builderEditingId = '';
    }

    handleBuilderDeleted() {
        this.builderOpen = false;
        this.builderEditingId = '';
    }

    handleResetClick(event) {
        event.preventDefault();
        const cards = getFeatures();
        for (const f of cards) {
            if (f.state === 'upsell' || f.state === 'monitor') continue;
            setFeatureCardState(f.id, 'not-started');
        }
        this._stateRevision += 1;
    }
}
