/**
 * Canonical list of Salesforce Go "Initial Setup" records — one entry
 * per cloud that gets its own Initial Cloud Setup card on the landing
 * (SFGo Component Library node 17032-73862).
 *
 * These records are deliberately kept in their own module rather than
 * folded into data/features.js:
 *   • Initial Setup cards are one-per-cloud, not one-per-feature. The
 *     feature schema (state ladder, benefits, purchase tiers, step
 *     stacks) doesn't apply.
 *   • Adding a new cloud to the Initial Setup section is a single
 *     record change here and never risks perturbing the feature grid
 *     or its overrides.
 *   • The routing shape is different too: /setup/salesforce-go/
 *     initial-setup/<cloud> instead of /feature/<featureId>.
 *
 * ## Initial Setup record
 *
 * @typedef {Object} InitialSetup
 * @property {string} id          — url slug; the cloud id today, but
 *                                  kept as a separate field so future
 *                                  entries can name themselves (e.g. a
 *                                  "sales-express-setup" fast-path).
 * @property {string} cloud       — cloud slug from data/clouds. Drives
 *                                  the cloud row on the card, the hero
 *                                  gradient tint, and the illustration
 *                                  variant that renders in the hero.
 * @property {string} [title]     — card headline (default: "Initial
 *                                  Cloud Setup"). Left overridable so a
 *                                  future entry can market itself
 *                                  distinctly without a component change.
 * @property {string} [description] — card body copy.
 * @property {string} [ctaLabel]     — CTA label (default: "Get Started").
 * @property {string} [illustration] — Illustration slug consumed by
 *                                     sfg-initial-setup-card. Falls back
 *                                     to `cloud` when omitted, which
 *                                     means most records don't need to
 *                                     specify it explicitly — only
 *                                     product variants like the FSC or
 *                                     FS sub-cards.
 */

const SAMPLE_DESCRIPTION =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla eu urna ex. Nam at orci ornare dui fringilla fringilla vel feugiat dolor. Maecenas nec lacus pellentesque, interdum sapien in, pellentesque augue.';

export const INITIAL_SETUPS = [
    {
        id: 'sales',
        cloud: 'sales',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'sales',
    },
    {
        // Financial Services Cloud ships with two Figma-authored variants
        // (Household + Compliance). Household is the more generic
        // starting point, so it's what this default card uses. Add a
        // second record with illustration: 'fsc-compliance' if we want
        // both to show on the landing.
        id: 'financial-services',
        cloud: 'financial-services',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'fsc-household',
    },
    {
        id: 'field-service',
        cloud: 'field-service',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'field-service',
    },
];

/** Returns the full initial-setup list (defensive copy so callers
 *  can't mutate the source of truth). */
export function getInitialSetups() {
    return INITIAL_SETUPS.map((s) => ({ ...s }));
}

/** Resolve a single initial-setup record by its id (which today is
 *  also the cloud slug). Returns undefined for unknown ids so
 *  callers can pick their fallback behavior explicitly (e.g. the
 *  page component redirects back to the landing). */
export function getInitialSetup(id) {
    if (!id) return undefined;
    const found = INITIAL_SETUPS.find((s) => s.id === id);
    return found ? { ...found } : undefined;
}
