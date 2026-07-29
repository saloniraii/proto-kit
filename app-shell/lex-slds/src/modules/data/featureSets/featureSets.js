/**
 * Feature Set records — the "Solution Oriented" bundles surfaced by
 * <sfg-feature-set-card> on the Salesforce Go landing and by the
 * dedicated Feature Set page (/setup/salesforce-go/feature-set/:id).
 *
 * A Feature Set is *not* a feature; it's a lightweight grouping over
 * existing features. Every entry in `features` is the id of a real
 * record in data/features. The consuming page or card resolves each
 * id via `getFeature()` at render time so the label + state stay in
 * sync with the underlying feature (single source of truth).
 *
 * Shape:
 *   id           string  — slug used in the URL and echoed on events.
 *   cloud        string  — data/clouds slug (drives icon + label).
 *   cloudLabel   string? — optional override for the printed cloud
 *                          name (e.g. "Sales Cloud" vs. "Sales").
 *   title        string  — set title, "Feature Set Title (Solution
 *                          Oriented)"-style copy.
 *   description  string  — 100-135 char blurb.
 *   state        string  — 'default' | 'in-progress' | 'view-only'.
 *                          Drives the card's CTA + badges. This is a
 *                          set-level marketing tag, distinct from
 *                          the aggregate of nested feature states.
 *   features     string[] — ordered list of feature ids that belong
 *                          to this set. Rendered as the "Includes"
 *                          bullet list on the card (first 3-4 rows)
 *                          and as the full grid on the Feature Set
 *                          page.
 *   sector       string? — optional pill under the title (e.g.
 *                          "Financial Services").
 *
 * Resolver helpers below turn these bare records into fully expanded
 * data for the card and page components.
 */

import { getFeature } from 'data/features';

const FEATURE_SETS = [
    {
        id: 'sales-productivity',
        cloud: 'sales',
        cloudLabel: 'Sales',
        title: 'Sales Productivity Suite',
        description:
            'Give reps the pipeline visibility, activity capture, and revenue insights they need to focus on the deals most likely to close.',
        state: 'in-progress',
        features: [
            'pipeline-inspection',
            'einstein-activity-capture',
            'revenue-intelligence',
        ],
    },
    {
        id: 'service-excellence',
        cloud: 'service',
        cloudLabel: 'Service',
        title: 'Deliver Faster, Smarter Service',
        description:
            'Route the right work to the right agent, resolve tier-1 cases with Agentforce, and keep your customers moving forward.',
        state: 'default',
        features: ['case-assignment', 'agentforce-service'],
    },
    {
        id: 'partner-collaboration',
        cloud: 'partner',
        cloudLabel: 'Partner Cloud',
        title: 'Partner Collaboration Essentials',
        description:
            'Onboard partners in a single click, manage user access at scale, and give your channel team the connections they need.',
        state: 'default',
        features: ['partner-connect'],
    },
    {
        id: 'revenue-lifecycle',
        cloud: 'sales',
        cloudLabel: 'Sales Cloud',
        title: 'Revenue Lifecycle Suite',
        description:
            'Manage every turn of the revenue cycle — from pipeline to renewal — with a suite that grows with your business.',
        state: 'view-only',
        features: [
            'pipeline-inspection',
            'einstein-activity-capture',
            'revenue-intelligence',
        ],
    },
    {
        id: 'service-cloud-voice-suite',
        cloud: 'service',
        cloudLabel: 'Service Cloud',
        title: 'Connected Contact Center',
        description:
            'Bring voice, routing, and knowledge together so every agent has the context to resolve cases on the first touch.',
        state: 'in-progress',
        features: [
            'omni-channel-routing',
            'service-cloud-voice',
            'knowledge-base',
        ],
    },
    {
        id: 'fsc-client-360',
        cloud: 'financial-services',
        cloudLabel: 'Financial Services',
        title: 'Client 360 for Financial Services',
        description:
            'Onboard clients faster, track goals and compliance in one place, and see every household relationship at a glance.',
        state: 'default',
        sector: 'Financial Services',
        features: [
            'fsc-client-onboarding',
            'fsc-goal-planning',
            'fsc-compliance-tracking',
            'fsc-householding',
        ],
    },
    {
        id: 'hc-patient-360',
        cloud: 'healthcare',
        cloudLabel: 'Health Cloud',
        title: 'Connected Patient Care',
        description:
            'Coordinate care from intake to follow-up — capture patients, build care plans, and manage utilization in one workspace.',
        state: 'in-progress',
        sector: 'Healthcare & Life Sciences',
        features: [
            'hc-patient-intake',
            'hc-care-plans',
            'hc-utilization-management',
        ],
    },
];

/** All feature sets in declaration order. Kept read-only-ish by
 *  returning a shallow-copied array; callers that need to mutate
 *  should map into their own shape. */
export function getFeatureSets() {
    return FEATURE_SETS.slice();
}

/** Look up one feature set by id. Returns undefined for unknown ids
 *  so consumers can 404 cleanly. */
export function getFeatureSet(id) {
    if (!id) return undefined;
    return FEATURE_SETS.find((set) => set.id === id);
}

/** Feature sets scoped to a single cloud. Used by the landing's
 *  cloud-filter dropdown so the visible sets track the same rules
 *  as the feature grid. */
export function getFeatureSetsByCloud(cloudSlug) {
    if (!cloudSlug) return getFeatureSets();
    return FEATURE_SETS.filter((set) => set.cloud === cloudSlug);
}

/** Feature-list preview for the card — resolves each nested feature
 *  id to `{ id, label, locked }` (label defaults to the feature
 *  title, `locked` mirrors the feature's `state === 'upsell'` so
 *  gated features render with a lock glyph in the Includes list).
 *  Unknown ids are dropped so a typo in a set definition doesn't
 *  crash the card. */
export function getFeatureSetPreview(set) {
    if (!set || !Array.isArray(set.features)) return [];
    return set.features
        .map((featureId) => {
            const feature = getFeature(featureId);
            if (!feature) return null;
            return {
                id: feature.id,
                label: feature.title || feature.id,
                locked: feature.state === 'upsell',
            };
        })
        .filter(Boolean);
}

/** Full expansion for the Feature Set page — returns the raw feature
 *  records (with state, description, and everything else needed for
 *  <sfg-feature-card>) preserving the declared order. Callers may
 *  overlay per-session state on top before rendering. */
export function getFeatureSetFeatures(set) {
    if (!set || !Array.isArray(set.features)) return [];
    return set.features.map((id) => getFeature(id)).filter(Boolean);
}
