/**
 * Canonical list of Salesforce Go features. Every card on the Salesforce Go
 * landing and every feature detail page (page/feature) is driven by an entry
 * in this array — adding a card and its detail page is a single-record change.
 *
 * Each feature carries the union of what a card needs (state, cloud, title,
 * description, progressItems, secondaryButtons) plus what the detail-page
 * header needs (featureSet for the breadcrumb, optionalLinks). The
 * feature-page header derives its own header state from the card state via
 * getPageHeaderState() so the two surfaces stay in sync.
 *
 * @typedef {Object} Feature
 * @property {string}   id
 * @property {string}   cloud            cloud slug from data/clouds
 * @property {string}   featureSet       breadcrumb segment (JTBD-ish grouping)
 * @property {string}   title
 * @property {string}   [description]
 * @property {string}   state            card state (in-progress | complete |
 *                                       not-started | view-only | upsell |
 *                                       monitor | suggested | placeholder)
 * @property {Array}    [progressItems]  monitor-state bar list
 * @property {Array}    [secondaryButtons] extra footer buttons on the card
 * @property {Array}    [optionalLinks]  [{ label, href }] links shown in the
 *                                       feature-page header
 */

const SAMPLE_DESCRIPTION =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam non maximus libero, ac egestas mi.';

const SAMPLE_LINKS = [
    { label: 'Optional link', href: '#' },
    { label: 'Optional link', href: '#' },
];

export const FEATURES = [
    {
        id: 'pipeline-inspection',
        cloud: 'sales',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Pipeline Inspection',
        description: SAMPLE_DESCRIPTION,
        state: 'in-progress',
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'case-assignment',
        cloud: 'service',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Case Assignment',
        description: SAMPLE_DESCRIPTION,
        state: 'complete',
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'journey-builder',
        cloud: 'marketing',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Journey Builder',
        description: SAMPLE_DESCRIPTION,
        state: 'not-started',
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'storefront-insights',
        cloud: 'commerce',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Storefront Insights',
        description: SAMPLE_DESCRIPTION,
        state: 'view-only',
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'revenue-intelligence',
        cloud: 'revenue',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Revenue Intelligence',
        description: SAMPLE_DESCRIPTION,
        state: 'upsell',
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'license-usage',
        cloud: 'data',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'License Usage',
        state: 'monitor',
        progressItems: [
            { label: 'Assigned 300', value: 300, total: 600 },
            { label: 'Active 300', value: 300, total: 600 },
        ],
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'einstein-activity-capture',
        cloud: 'sales',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Einstein Activity Capture',
        description: SAMPLE_DESCRIPTION,
        state: 'suggested',
        optionalLinks: SAMPLE_LINKS,
    },
    {
        id: 'territory-management',
        cloud: 'field-service',
        featureSet: 'Feature Set Name (JTBD)',
        title: 'Territory Management',
        description: SAMPLE_DESCRIPTION,
        state: 'complete',
        optionalLinks: SAMPLE_LINKS,
        secondaryButtons: [
            { id: 'tour', label: 'Take a Tour', icon: 'utility:tour' },
            { id: 'configure', label: 'Manage Configuration' },
        ],
    },
];

export function getFeatures() {
    return FEATURES.map((f) => ({ ...f }));
}

export function getFeature(id) {
    if (!id) return undefined;
    return FEATURES.find((f) => f.id === id);
}

/**
 * Map card state → feature-page header state (Figma node 7107-1145).
 *
 *   Card state       → Header state          Rationale
 *   ---------------- → --------------------- ---------------------------------
 *   upsell           → not-owned             Header shows "View Purchase Options"
 *   suggested        → not-started           Header shows "Get Started" + Suggested
 *   not-started      → not-started           Header shows "Get Started"
 *   in-progress      → configuration         Header shows "In Progress" badge
 *   complete         → configuration         Header shows "Completed" badge
 *   view-only        → configuration         Header shows no badge, no CTA
 *   monitor          → configuration         Header shows no badge, no CTA
 *
 * "configuration" is the collapsed layout with no media panel; the other
 * two carry the illustration alongside the copy.
 */
export function getPageHeaderState(cardState) {
    switch (cardState) {
        case 'upsell':
            return 'not-owned';
        case 'suggested':
        case 'not-started':
            return 'not-started';
        default:
            return 'configuration';
    }
}
