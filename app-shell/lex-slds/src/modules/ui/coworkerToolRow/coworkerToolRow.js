import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-tool-row — one tool-use row. Reproduces SentOS
 * sentos_results/toolMessage (grounded against p4/262-patch): an SLDS grid row,
 * role="status", that reads left→right as
 *   [category icon] [truncated description] [trailing: spinner | count | warning].
 *
 * The row's meaning is driven by a fixed category→icon map (CATEGORY_CONFIGS,
 * mirroring the server's tool categories). The DESCRIPTION is always the
 * server-authored string on @api description — the category's altText is only
 * ever the icon's alternative-text, never the visible copy.
 *
 * Trailing content is a three-way switch on @api status:
 *  - 'running'  → a small spinning icon, no count, no results label.
 *  - 'error'    → the LEADING icon becomes utility:warning (tinted with the
 *                 on-warning color hook); no count.
 *  - otherwise  → complete. If the category's showResultsCount is true AND
 *                 count != null, show a trailing "{n} results" label; else
 *                 nothing trailing.
 *
 * @api description the visible row copy (e.g. "Searching in Slack")
 * @api count       result count, or null when not applicable
 * @api status      'running' | 'error' | 'complete' (or any other → complete)
 * @api category    tool category key into CATEGORY_CONFIGS
 */

// Category → icon config. EXACT mirror of the SentOS server categories.
const CATEGORY_CONFIGS = {
    search: { iconName: 'utility:ai_search', altText: 'Search', showResultsCount: true },
    agent_delegation: { iconName: 'utility:agent_astro', altText: 'Agent Delegation', showResultsCount: false },
    org_context_fetch: { iconName: 'utility:org_chart', altText: 'Org Context Fetch', showResultsCount: true },
    user_context_fetch: { iconName: 'utility:resource_capacity', altText: 'User Context Fetch', showResultsCount: true },
    content_fetch: { iconName: 'utility:package', altText: 'Content Fetch', showResultsCount: true },
    action: { iconName: 'utility:task', altText: 'Action', showResultsCount: false },
    analyze: { iconName: 'utility:output', altText: 'Analyze', showResultsCount: false },
    reading: { iconName: 'utility:knowledge_base', altText: 'Reading', showResultsCount: true },
};

// Fallback for an unknown category.
const DEFAULT_CONFIG = { iconName: 'utility:ai_search', altText: 'Tool Use', showResultsCount: true };

export default class CoworkerToolRow extends LightningElement {
    @api description = '';
    @api count = null;
    @api status = 'complete';
    @api category;

    get config() {
        return CATEGORY_CONFIGS[this.category] || DEFAULT_CONFIG;
    }

    get isRunning() {
        return this.status === 'running';
    }

    get isError() {
        return this.status === 'error';
    }

    // The leading icon: warning on error, otherwise the category's icon.
    get iconName() {
        return this.isError ? 'utility:warning' : this.config.iconName;
    }

    get iconAlt() {
        return this.isError ? 'Tool encountered an error' : this.config.altText;
    }

    get iconClass() {
        return this.isError
            ? 'coworker-tool-row__icon coworker-tool-row__icon_error'
            : 'coworker-tool-row__icon';
    }

    // Show the "{n} results" label only when complete, the category opts in,
    // and a count is actually present.
    get showCount() {
        return !this.isRunning && !this.isError && this.config.showResultsCount && this.count != null;
    }

    get countLabel() {
        return `${this.count} results`;
    }
}
