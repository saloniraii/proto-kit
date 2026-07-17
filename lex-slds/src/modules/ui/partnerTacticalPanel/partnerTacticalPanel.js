import { LightningElement, api } from 'lwc';

const COLLAPSED_SENTINEL = '__v3_collapsed__';

// Step IDs that show "configured" indicators
const CONFIGURED_STEPS = ['create-partner-users', 'deal-reg-strategy', 'setup-loyalty-programme'];
const ORG_WIDE_STEPS = ['create-partner-accounts', 'setup-loyalty-programme'];
const ADMIN_ONLY_STEPS = ['create-partner-users', 'assign-loyalty-tiers'];

// Group IDs to exclude from the vertical tabs
const EXCLUDED_GROUPS = ['dashboards', 'agent'];

export default class PartnerTacticalPanel extends LightningElement {
    @api headline = '';
    @api helpArticles = [];
    @api startCollapsed = false;
    @api version = 3;

    _stepGroups = [];
    _currentPanelState = '';

    // Reactive state
    isWelcomeState = true;
    isHelpOpen = false;
    activeStepId = null;
    completedStepIds = [];
    isOnboardingEnded = false;
    isCollapsed = false;
    selectedGroupId = null;
    expandedStepId = null;

    @api
    get stepGroups() {
        return this._stepGroups;
    }
    set stepGroups(value) {
        this._stepGroups = value || [];
        if (this._currentPanelState) {
            this._applyPanelState(this._currentPanelState);
        }
    }

    @api
    get panelState() {
        return this._currentPanelState;
    }
    set panelState(value) {
        this._currentPanelState = value;
        this._applyPanelState(value);
    }

    connectedCallback() {
        if (this.startCollapsed) {
            this.isWelcomeState = false;
            this.isOnboardingEnded = true;
            this.isCollapsed = true;
        } else if (this._currentPanelState) {
            this._applyPanelState(this._currentPanelState);
        }
    }

    _applyPanelState(state) {
        this.isHelpOpen = false;

        if (state === 'welcome') {
            this.isWelcomeState = true;
            this.isOnboardingEnded = false;
            this.isCollapsed = false;
            this.completedStepIds = [];
        } else if (state === 'tasks') {
            this.isWelcomeState = false;
            this.isOnboardingEnded = false;
            this.isCollapsed = false;
            this.completedStepIds = [];
            this.expandedStepId = null;
            if (this._stepGroups.length > 0) {
                this.selectedGroupId = this._stepGroups[0].groupId;
            }
            const firstStepId = this._getFirstStepId();
            if (firstStepId) {
                this.activeStepId = firstStepId;
            }
        } else if (state === 'complete') {
            this.isWelcomeState = false;
            this.isOnboardingEnded = false;
            this.isCollapsed = false;
            this.completedStepIds = this._getAllStepIds();
        }
    }

    _getFirstStepId() {
        for (const group of this._stepGroups) {
            const firstNormalStep = (group.steps || []).find(step => step.stepType !== 'education');
            if (firstNormalStep) {
                return firstNormalStep.id;
            }
        }
        return null;
    }

    _getAllStepIds() {
        const ids = [];
        this._stepGroups.forEach(group => {
            (group.steps || []).forEach(step => {
                if (step.stepType !== 'education') {
                    ids.push(step.id);
                }
            });
        });
        return ids;
    }

    get allSteps() {
        const steps = [];
        this._stepGroups.forEach(group => {
            (group.steps || []).forEach(step => {
                if (step.stepType !== 'education') {
                    steps.push(step);
                }
            });
        });
        return steps;
    }

    get totalStepCount() {
        return this.allSteps.length;
    }

    get completedCount() {
        return this.completedStepIds.length;
    }

    get isAllComplete() {
        return this.totalStepCount > 0 && this.completedCount >= this.totalStepCount;
    }

    get showTaskList() {
        return !this.isWelcomeState && !this.isAllComplete;
    }

    get showCompleteState() {
        return !this.isWelcomeState && this.isAllComplete && !this.isOnboardingEnded;
    }

    get showCollapsedBar() {
        return this.isOnboardingEnded;
    }

    get collapsedIcon() {
        return this.isCollapsed ? 'utility:chevronright' : 'utility:chevrondown';
    }

    // Collapsed-bar body is shown when the bar is expanded (not collapsed).
    get isExpanded() {
        return !this.isCollapsed;
    }

    get activeSelectedGroupId() {
        if (this.selectedGroupId) {
            return this.selectedGroupId;
        }
        if (this._stepGroups.length > 0) {
            return this._stepGroups[0].groupId;
        }
        return null;
    }

    get activeGroupSteps() {
        const groupId = this.activeSelectedGroupId;
        if (!groupId) {
            return [];
        }

        const group = this._stepGroups.find(g => g.groupId === groupId);
        if (!group) {
            return [];
        }

        const normalSteps = (group.steps || []).filter(step => (step.stepType || 'normal') !== 'education');

        // Determine which step should be expanded
        let expandedId;
        if (this.expandedStepId === COLLAPSED_SENTINEL) {
            expandedId = null;
        } else {
            expandedId = this.expandedStepId;
            const isValidExpandedId = normalSteps.some(s => s.id === expandedId);
            if (!expandedId || !isValidExpandedId) {
                const firstIncomplete = normalSteps.find(s => !this.completedStepIds.includes(s.id));
                expandedId = firstIncomplete ? firstIncomplete.id : (normalSteps.length > 0 ? normalSteps[0].id : null);
            }
        }

        const enrichedSteps = (group.steps || []).map(step => {
            const isCompleted = this.completedStepIds.includes(step.id);
            const stepType = step.stepType || 'normal';
            const hasResources = step.resources && step.resources.length > 0;
            const isExpanded = step.id === expandedId;

            let cardClass = 'v3-step-card';
            if (!isExpanded) {
                cardClass += ' v3-step-card-collapsed';
            }

            const chevronIcon = isExpanded ? 'utility:chevrondown' : 'utility:chevronright';

            // Group resources by category
            let resourceGroups = [];
            if (hasResources) {
                const categoryMap = {};
                (step.resources || []).forEach(resource => {
                    const category = resource.category || 'resources';
                    if (!categoryMap[category]) {
                        categoryMap[category] = [];
                    }
                    categoryMap[category].push(resource);
                });

                resourceGroups = Object.keys(categoryMap).map(category => ({
                    category,
                    categoryLabel: category === 'trailhead' ? 'Trailheads' :
                                   category === 'help' ? 'Help Articles' :
                                   category === 'guide' ? 'Guides' : 'Resources',
                    items: categoryMap[category]
                }));
            }

            const isConfigured = step.isConfigured === true;

            return {
                ...step,
                isCompleted,
                isEducation: stepType === 'education',
                cardClass,
                v3ChevronIcon: chevronIcon,
                showV3Configured: isConfigured && CONFIGURED_STEPS.includes(step.id),
                showV3OrgWide: ORG_WIDE_STEPS.includes(step.id),
                showV3AdminOnly: ADMIN_ONLY_STEPS.includes(step.id),
                configuredByName: step.configuredBy || '',
                configuredDateFormatted: this._formatDate(step.configuredDate),
                configuredInitials: this._getInitials(step.configuredBy),
                hasResourceGroups: resourceGroups.length > 0,
                resourceGroups,
                ctaLabel: step.ctaLabel || 'Set it up'
            };
        });

        // Sort: incomplete first, then completed
        const incomplete = enrichedSteps.filter(s => !s.isCompleted);
        const completed = enrichedSteps.filter(s => s.isCompleted);
        return [...incomplete, ...completed];
    }

    get computedGroups() {
        const selectedId = this.activeSelectedGroupId;
        return this._stepGroups.map(group => {
            const normalSteps = (group.steps || []).filter(s => s.stepType !== 'education');
            const totalSteps = normalSteps.length;
            const completedSteps = normalSteps.filter(s => this.completedStepIds.includes(s.id)).length;
            const isActive = group.groupId === selectedId;
            const isDone = totalSteps > 0 && completedSteps === totalSteps;

            let navItemClass = 'slds-vertical-tabs__nav-item';
            if (isActive) {
                navItemClass += ' slds-is-active';
            }
            if (isDone) {
                navItemClass += ' v3-nav-item-done';
            }

            return {
                groupId: group.groupId,
                displayLabel: group.groupLabel || 'Getting Started',
                navItemClass,
                isSelected: isActive ? 'true' : 'false',
                tabIndex: isActive ? '0' : '-1'
            };
        });
    }

    get v3Groups() {
        return this.computedGroups.filter(g => !EXCLUDED_GROUPS.includes(g.groupId));
    }

    _formatDate(dateString) {
        if (!dateString) {
            return '';
        }
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    _getInitials(name) {
        if (!name) {
            return '?';
        }
        return name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2);
    }

    // Event handlers
    handleGetStarted() {
        this.isWelcomeState = false;
        if (this._stepGroups.length > 0 && !this.selectedGroupId) {
            this.selectedGroupId = this._stepGroups[0].groupId;
        }
        const firstStepId = this._getFirstStepId();
        if (firstStepId) {
            this.activeStepId = firstStepId;
        }
    }

    handleHelpToggle() {
        this.isHelpOpen = !this.isHelpOpen;
    }

    handleVerticalTabClick(event) {
        event.preventDefault();
        const groupId = event.currentTarget.dataset.groupId;
        if (groupId) {
            this.selectedGroupId = groupId;
            this.expandedStepId = null;
        }
    }

    handleStepCardToggle(event) {
        const target = event.target;
        const tagName = target.tagName ? target.tagName.toLowerCase() : '';

        // Ignore clicks on buttons/links
        if (tagName === 'a' || tagName === 'button' || tagName === 'lightning-button' || tagName === 'lightning-button-icon') {
            return;
        }
        if (target.closest && (target.closest('a') || target.closest('button') || target.closest('lightning-button') || target.closest('lightning-button-icon'))) {
            return;
        }

        const stepId = event.currentTarget.dataset.id;
        const isCurrentlyExpanded = event.currentTarget.classList ? !event.currentTarget.classList.contains('v3-step-card-collapsed') : this.expandedStepId === stepId;

        this.expandedStepId = isCurrentlyExpanded ? COLLAPSED_SENTINEL : stepId;
    }

    handleEndOnboarding() {
        this.isOnboardingEnded = true;
        this.isCollapsed = false;
        this.dispatchEvent(new CustomEvent('onboardingend'));
    }

    handleToggleCollapse() {
        this.isCollapsed = !this.isCollapsed;
    }

    handleStepClick(event) {
        const tabApiName = event.currentTarget.dataset.tab;
        if (tabApiName) {
            this.dispatchEvent(new CustomEvent('navigate', {
                detail: { tabApiName }
            }));
        }
    }

    handleHelpClick() {
        // Hook for analytics or other help-link tracking
    }
}
