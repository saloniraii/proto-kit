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
 * @property {string} [tab]       — SFGo top-nav cloud pill this card
 *                                  surfaces under. Defaults to `cloud`.
 *                                  Set it when a card should appear on a
 *                                  different tab than its display cloud —
 *                                  e.g. the Foundations card shows under
 *                                  the Agentforce tab (tab:'agentforce')
 *                                  while keeping Foundations branding.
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
 * @property {InitialSetupOption[]} [options] — one or more alternative
 *                                     setup paths surfaced by the page
 *                                     via sfg-option-section (Figma
 *                                     18111-11773). Each option is an
 *                                     sfg-option atom (Figma 18103-25707).
 *
 * ## InitialSetupOption
 *
 * @typedef {Object} InitialSetupOption
 * @property {string} id            — stable identifier; echoed back on
 *                                    the `optionaction` event.
 * @property {string} title         — bold heading (20px).
 * @property {string} description   — body copy under the title.
 * @property {('default'|'upsell'|'complete'|'unavailable')} [state]
 *                                  — CTA style + copy. Default: 'default'.
 * @property {string} [actionLabel] — optional CTA label override.
 * @property {string} [actionHref]  — optional deep link that the page
 *                                    can route on when the CTA fires.
 *
 * After a user picks a non-upsell option, the Initial Setup page swaps
 * the option-selection view for a Turn On section + Resource section
 * (mirroring the feature page). Data for those sections lives on the
 * Initial Setup record (`turnOnSteps`, `resources`), NOT on the option
 * — every option that leads to setup shares the same Turn On flow for
 * a given cloud. If a future option needs its own bespoke setup, add
 * `option.turnOnSteps` / `option.resources` and the page will prefer
 * them over the record-level defaults.
 */

const SAMPLE_DESCRIPTION =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla eu urna ex. Nam at orci ornare dui fringilla fringilla vel feugiat dolor. Maecenas nec lacus pellentesque, interdum sapien in, pellentesque augue.';

// Placeholder body copy used inside sample options until product
// supplies real content. Deliberately identical across options so we
// can eyeball the state-driven CTA variations without visual noise
// from copy differences.
const SAMPLE_OPTION_DESC =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';

// Sample Turn-On automation steps used by the Initial Setup page
// after a non-upsell option's CTA is clicked. The three-step arc is a
// generic provisioning story (enable → configure → grant access) that
// reads sensibly for any cloud until product supplies real per-cloud
// steps. Consumers can override by adding `turnOnSteps` to an
// InitialSetup record (or an individual option).
const SAMPLE_TURN_ON_STEPS = [
    {
        id: 'is-turnon-enable-cloud',
        state: 'not-started',
        title: 'Enable the cloud for this org',
        href: '#',
        external: true,
        tooltip: 'Provisions the base metadata this cloud needs.',
    },
    {
        id: 'is-turnon-default-settings',
        state: 'not-started',
        title: 'Apply recommended default settings',
        href: '#',
        external: true,
        tooltip: 'Loads the starter configuration Salesforce recommends.',
    },
    {
        id: 'is-turnon-assign-admin',
        state: 'not-started',
        title: 'Assign admin access',
        href: '#',
        external: false,
        tooltip: 'Give the setup admins the permissions they need.',
    },
];

// Sample Benefits — 3-up image-text grid (Figma node 18445-42830
// variant of sfg-benefit-section). Images intentionally omitted so
// sfg-benefit renders its grey placeholder frame, matching the
// Figma "Dynamic Size (Max height 246px)" wireframe. Product supplies
// real imagery later via `benefits[].imageUrl`.
const SAMPLE_BENEFIT_DESC =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';

const SAMPLE_BENEFITS = [
    {
        id: 'benefit-1',
        title: '[Benefit Title]',
        description: SAMPLE_BENEFIT_DESC,
    },
    {
        id: 'benefit-2',
        title: '[Benefit Title]',
        description: SAMPLE_BENEFIT_DESC,
    },
    {
        id: 'benefit-3',
        title: '[Benefit Title]',
        description: SAMPLE_BENEFIT_DESC,
    },
];

// Sales-specific Turn On step list sourced from Figma node
// 18445-42828 — "Install IT Service Standard Initial Setup". These
// are the 11 discrete provisioning/toggle actions that make up the
// Standard install flow. Rendered inside sfg-section (type=turn-on)
// via sfg-automation-steps; each step's `state: 'not-started'` is the
// idle-before-install visual. On CTA click the page flips each to
// 'in-progress' → 'complete' on a 2s cadence (see page-initial-setup
// handleTurnOn).
// Generic "Take the Next Steps" list used as the fallback for any
// Initial Setup record that doesn't ship its own `requiredSteps`.
// Same visual pattern as the feature page's Required section:
// sfg-section (type=general) hosting <sfg-step> atoms. Kept small
// (3 steps) and cloud-agnostic so it reads sensibly for every cloud
// until product supplies a bespoke list.
const SAMPLE_REQUIRED_STEPS = [
    {
        id: 'is-next-assign-admins',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Assign admin access',
        description:
            'Grant the correct permission set to the admins who will manage this cloud.',
        primaryActionLabel: 'Assign',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
    {
        id: 'is-next-invite-users',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Invite your team',
        description:
            'Add the users who will work in this cloud so they can start day one.',
        primaryActionLabel: 'Invite',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
    {
        id: 'is-next-review-defaults',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Review default settings',
        description:
            'Walk through the pre-configured defaults and tweak anything that doesn\u2019t fit your org.',
        primaryActionLabel: 'Review',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
];

// Sales — bespoke post-install "Take the Next Steps" list. Overrides
// SAMPLE_REQUIRED_STEPS on the Sales Initial Setup record so the
// post-install checklist reads as IT-Service-specific admin work.
const SALES_REQUIRED_STEPS = [
    {
        id: 'sales-required-assign-admins',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Assign IT Service admins',
        description:
            'Grant the IT Service Standard permission set to the admins who will manage this cloud day-to-day.',
        primaryActionLabel: 'Assign',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
    {
        id: 'sales-required-import-tickets',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Import existing ticket data',
        description:
            'Bring in any open tickets from your prior system so agents have full context from day one.',
        primaryActionLabel: 'Import',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
    {
        id: 'sales-required-notification-templates',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Configure notification templates',
        description:
            'Review and edit the default email + in-app templates the cloud sends on state changes.',
        primaryActionLabel: 'Configure',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
    {
        id: 'sales-required-service-dashboard',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Enable the service reports dashboard',
        description:
            'Turns on the pre-built dashboards for team leads to monitor SLA compliance and volume trends.',
        primaryActionLabel: 'Enable',
        primaryActionHref: '#',
        primaryActionExternal: true,
    },
];

const SALES_TURN_ON_STEPS = [
    {
        id: 'sales-install-incident-mgmt',
        state: 'not-started',
        title: 'Turn on Incident Management',
        href: '#',
        external: true,
        tooltip: 'Enables the Incident Management app.',
    },
    {
        id: 'sales-install-problem-mgmt',
        state: 'not-started',
        title: 'Turn on Problem Management',
        href: '#',
        external: true,
        tooltip: 'Enables the Problem Management app.',
    },
    {
        id: 'sales-install-change-mgmt',
        state: 'not-started',
        title: 'Turn on Change Management',
        href: '#',
        external: true,
        tooltip: 'Enables the Change Management app.',
    },
    {
        id: 'sales-install-knowledge-mgmt',
        state: 'not-started',
        title: 'Turn on Knowledge Management',
        href: '#',
        external: true,
        tooltip: 'Enables the Knowledge Management app.',
    },
    {
        id: 'sales-install-release-mgmt',
        state: 'not-started',
        title: 'Turn on Release Management',
        href: '#',
        external: true,
        tooltip: 'Enables the Release Management app.',
    },
    {
        id: 'sales-install-email-to-incident',
        state: 'not-started',
        title: 'Turn on Email to Incident',
        href: '#',
        external: true,
        tooltip: 'Converts inbound emails into incidents automatically.',
    },
    {
        id: 'sales-install-self-service-portal',
        state: 'not-started',
        title: 'Turn on Self Service Portal',
        href: '#',
        external: true,
        tooltip: 'Exposes a self-service portal for customer requests.',
    },
    {
        id: 'sales-install-intelligence-for-it',
        state: 'not-started',
        title: 'Turn on Intelligence for IT Service',
        href: '#',
        external: true,
        tooltip: 'Adds AI-driven insights on top of IT Service.',
    },
    {
        id: 'sales-install-sla-management',
        state: 'not-started',
        title: 'Turn on SLA Management for IT Service',
        href: '#',
        external: true,
        tooltip: 'Manages service-level agreements across cases.',
    },
    {
        id: 'sales-install-verify-org',
        state: 'not-started',
        title: 'Verify org readiness',
        href: '#',
        external: true,
        tooltip: 'Runs the pre-install checks against your org.',
    },
    {
        id: 'sales-install-required-metadata',
        state: 'not-started',
        title: 'Install required metadata',
        href: '#',
        external: true,
        tooltip: 'Deploys the metadata bundles required by this install.',
    },
];

// Three-option demo set that exercises the sfg-option-section
// component's canonical Figma layout: two "default" (Set Up) options
// plus an "upsell" option in the third slot (Learn More + lock icon).
// Used as the fallback for any cloud that hasn't been given its own
// bespoke option list yet.
const SAMPLE_OPTIONS = [
    {
        id: 'guided',
        title: 'Guided Setup',
        description: SAMPLE_OPTION_DESC,
        state: 'default',
    },
    {
        id: 'quickstart',
        title: 'Quick Start',
        description: SAMPLE_OPTION_DESC,
        state: 'default',
    },
    {
        id: 'advanced',
        title: 'Advanced Configuration',
        description: SAMPLE_OPTION_DESC,
        state: 'upsell',
    },
];

// Sales — bespoke option pair sourced from Figma node 18440-42588
// (Standard vs Enhanced). Both options describe a "simplified" and an
// "enhanced" setup path, with the Enhanced tier gated behind an upsell
// so the second card renders with a lock + "Learn More" CTA.
const SALES_OPTIONS = [
    {
        id: 'sales-standard',
        title: 'IT Service Standard Initial Setup',
        description:
            'The simplified setup option for [intended audience] to provision IT services quickly.',
        bulletsLabel: 'Included capabilities:',
        bullets: [
            'Incident data identification and tracking',
            'Change management tools',
            'Sample data to explore features',
        ],
        state: 'default',
    },
    {
        id: 'sales-enhanced',
        title: 'IT Service Enhanced Initial Setup',
        description:
            'The enhanced setup option for [intended audience] with even more service productivity tools.',
        bulletsLabel: 'Includes everything in IT Service Standard, plus:',
        bullets: [
            'Improved data accuracy with a configuration management database',
            'AI agents that resolve service requests 24/7',
        ],
        state: 'upsell',
    },
];

export const INITIAL_SETUPS = [
    {
        id: 'sales',
        cloud: 'sales',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'sales',
        // Sales gets bespoke Standard / Enhanced options sourced from
        // Figma node 18440-42588 (rich descriptions with bulleted
        // capability lists). All other clouds fall back to
        // SAMPLE_OPTIONS until product supplies their content.
        options: SALES_OPTIONS,
        // Sales also carries the 11-step Install list from Figma
        // 18445-42828 — replaces the generic 3-step SAMPLE_TURN_ON_STEPS.
        turnOnSteps: SALES_TURN_ON_STEPS,
        // Post-install Required section — 4 admin next-steps that
        // appear only after the Install cascade completes. See
        // page-initial-setup.showRequiredSection.
        requiredSteps: SALES_REQUIRED_STEPS,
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
        options: SAMPLE_OPTIONS,
    },
    {
        id: 'service',
        cloud: 'service',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'service',
        options: SAMPLE_OPTIONS,
    },
    {
        id: 'healthcare',
        cloud: 'healthcare',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'healthcare',
        options: SAMPLE_OPTIONS,
    },
    {
        id: 'field-service',
        cloud: 'field-service',
        title: 'Initial Cloud Setup',
        description: SAMPLE_DESCRIPTION,
        illustration: 'field-service',
        options: SAMPLE_OPTIONS,
    },
    {
        // Foundations is Agentforce's prerequisite setup, so this card
        // surfaces under the Agentforce tab (via `tab`) while keeping
        // its Foundations cloud branding (icon + label). See the `tab`
        // note in the InitialSetup typedef.
        id: 'foundations',
        cloud: 'foundations',
        tab: 'agentforce',
        title: 'Set up Foundations',
        description: SAMPLE_DESCRIPTION,
        illustration: 'foundations',
        options: SAMPLE_OPTIONS,
    },
];

/** Clone an initial-setup record defensively so callers can't mutate
 *  the shared source of truth — deep-copies the nested `options`,
 *  `turnOnSteps`, `requiredSteps` and `benefits` arrays too. */
function cloneSetup(setup) {
    const copy = { ...setup };
    if (Array.isArray(setup.options)) {
        copy.options = setup.options.map((option) => ({ ...option }));
    }
    if (Array.isArray(setup.turnOnSteps)) {
        copy.turnOnSteps = setup.turnOnSteps.map((step) => ({ ...step }));
    }
    if (Array.isArray(setup.requiredSteps)) {
        copy.requiredSteps = setup.requiredSteps.map((step) => ({ ...step }));
    }
    if (Array.isArray(setup.benefits)) {
        copy.benefits = setup.benefits.map((b) => ({ ...b }));
    }
    return copy;
}

/** Resolve Turn On automation steps for a picked option. Precedence:
 *  option-level → setup-level → shared sample. Returns a fresh array
 *  each call so callers can mutate freely (e.g. overlay a completed
 *  Set on top). */
export function getInitialSetupTurnOnSteps(setup, option) {
    if (option && Array.isArray(option.turnOnSteps)) {
        return option.turnOnSteps.map((s) => ({ ...s }));
    }
    if (setup && Array.isArray(setup.turnOnSteps)) {
        return setup.turnOnSteps.map((s) => ({ ...s }));
    }
    return SAMPLE_TURN_ON_STEPS.map((s) => ({ ...s }));
}

/** Resolve Benefits for the setup view. Same precedence as
 *  getInitialSetupTurnOnSteps. Returned array feeds
 *  sfg-benefit-section (type=text-image, 3-column layout). */
export function getInitialSetupBenefits(setup, option) {
    if (option && Array.isArray(option.benefits)) {
        return option.benefits.map((b) => ({ ...b }));
    }
    if (setup && Array.isArray(setup.benefits)) {
        return setup.benefits.map((b) => ({ ...b }));
    }
    return SAMPLE_BENEFITS.map((b) => ({ ...b }));
}

/** Resolve Required steps for the setup view. Precedence:
 *  option-level → setup-level → shared SAMPLE_REQUIRED_STEPS. Every
 *  Initial Setup page therefore surfaces a "Take the Next Steps"
 *  section post-install; records that want to opt out entirely can
 *  set `requiredSteps: []` explicitly. */
export function getInitialSetupRequiredSteps(setup, option) {
    if (option && Array.isArray(option.requiredSteps)) {
        return option.requiredSteps.map((s) => ({ ...s }));
    }
    if (setup && Array.isArray(setup.requiredSteps)) {
        return setup.requiredSteps.map((s) => ({ ...s }));
    }
    return SAMPLE_REQUIRED_STEPS.map((s) => ({ ...s }));
}

/** Returns the full initial-setup list (defensive copy so callers
 *  can't mutate the source of truth). */
export function getInitialSetups() {
    return INITIAL_SETUPS.map(cloneSetup);
}

/** Resolve a single initial-setup record by its id (which today is
 *  also the cloud slug). Returns undefined for unknown ids so
 *  callers can pick their fallback behavior explicitly (e.g. the
 *  page component redirects back to the landing). */
export function getInitialSetup(id) {
    if (!id) return undefined;
    const found = INITIAL_SETUPS.find((s) => s.id === id);
    return found ? cloneSetup(found) : undefined;
}
