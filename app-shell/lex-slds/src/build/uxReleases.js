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
        surface: 'sales-command-center',
        features: [
            'scc.overview.campaign-performance',
            'scc.overview.records-assigned-card',
            'scc.monitor.configure-agent-button',
            'scc.monitor.lead-nurturing-july-kpis',
        ],
    },
    // Future releases go here, e.g.:
    // {
    //     version: '267.0.0',
    //     label: 'August 2026',
    //     surface: 'sales-command-center',
    //     features: ['scc.monitor.new-agent-type'],
    // },
];
