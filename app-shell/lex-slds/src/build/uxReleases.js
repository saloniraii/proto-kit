/**
 * Release manifest — single source of truth for what each UX version ships.
 *
 * Each release declares:
 *   version  - semver string matching ?ux-version=<value>
 *   surface  - which app surface this release targets, e.g. 'sales-command-center',
 *              'leads', or '*' for all surfaces
 *   features - string keys components use to gate behaviour. Keep these
 *              descriptive and stable — never rename a key after it ships.
 *
 * Releases are ordered oldest → newest. hasFeature() activates a key if it
 * appears in any release at or before the active version on the matching
 * surface, so new releases automatically inherit everything that came before.
 *
 * Adding a new release: append one entry here. No component code changes needed
 * unless you are introducing a brand-new feature key.
 *
 * Feature key conventions:
 *   <surface>.<area>.<what>   e.g. 'scc.overview.campaign-performance'
 */

export const RELEASES = [
    {
        version: '266.7.0',
        label: 'July 2026',
        color: '#8B5CF6',
        surface: 'sales-command-center',
        features: [
            'scc.overview.campaign-performance',
            'scc.overview.records-assigned-card',
            'scc.monitor.configure-agent-button',
            'scc.monitor.lead-nurturing-july-kpis',
        ],
    },
    {
        version: '266.8.0',
        label: 'August 2026',
        color: '#3B82F6',
        surface: 'sales-command-center',
        // Bare release entry: no new feature keys. Exists so that
        // elements tagged data-ux-version="266.8.0" correctly hide at
        // 266.7.0 (via hiddenVersions()) and become visible at 266.8.0.
        // Currently the only such element is the Overview Campaign
        // Performance section.
        features: [],
    },
    {
        version: '266.9.0',
        label: 'September 2026',
        color: '#F59E0B',
        surface: 'sales-command-center',
        features: [
            'scc.optimize',
            'scc.workmode',
            // Overview engagement section: funnel + donut chart cards
            // sit beside the KPI stack. At 266.7.0 those two cards hide
            // via data-ux-version and the engagement grid collapses to
            // a single 4-tile KPI row. This feature key drives the CSS
            // modifier class via `engagementGridClass` in salesCommandCenter.js.
            'scc.overview.engagement-charts',
            // Agent Influenced Outcomes: at 266.9.0 the legacy top-row
            // (which has its own Records Assigned chart card) reappears,
            // so the AIO section drops its own Records Assigned tile to
            // avoid duplication and lays the remaining 4 tiles in a
            // single row. Drives the modifier class via
            // `agentInfluencedOutcomesClass` in salesCommandCenter.js.
            'scc.overview.aio-4-tile-row',
        ],
    },
];
