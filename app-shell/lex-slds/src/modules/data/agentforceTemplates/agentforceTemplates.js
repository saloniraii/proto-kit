// Media asset for the template resource section's "Explore
// Salesforce Help" media card. 200×120 SVG exported straight from
// Figma (matches the sfg-link-section media thumbnail aspect
// frame exactly). Vite emits it as a hashed static asset in dist/
// so it works under both `/` and nested Pages paths.
import benefitSectionMediaUrl from '../../sfg/templateSection/assets/benefitsection.svg?url';

/**
 * Agentforce Template records — the individually-installable agent
 * templates that live inside the "Start with an Agent Template"
 * Background Section on each Agentforce feature page.
 *
 * Every template has:
 *   id            — stable string, used as the state key inside the
 *                   parent feature record's `templateState` override
 *                   map (see data/features.js).
 *   featureId     — parent Agentforce feature (e.g. 'agentforce-sales').
 *                   Templates are looked up by this field via
 *                   getTemplatesForFeature.
 *   templateName  — display name; used both as the section title
 *                   ("Turn on {templateName}") and inside the yellow
 *                   PEC header ("Complete Prerequisite Steps to
 *                   Enable {templateName}").
 *   description   — 14px sub-title text under the section title.
 *   assets        — [{ label, href, external? }] — link row shown
 *                   below the description. Same shape as the sfg-
 *                   section `assets` prop so the same data model
 *                   flows through.
 *   pecSteps      — optional array of sfg-step compatible step
 *                   descriptors. When omitted (or empty) the
 *                   template is treated as "no PEC" and the toggle
 *                   is immediately available.
 *   steps         — post-turn-on step list. Rendered inside the
 *                   template body once the toggle has been flipped
 *                   on. Same sfg-step shape.
 *   resources     — [{ title, type, ...linkSectionProps }] — pairs
 *                   of sfg-link-section descriptors rendered side-
 *                   by-side at the bottom of the expanded template.
 *
 * Notes on the "Turn on" prefix: the section header component
 * prepends "Turn on " to templateName so it reads "Turn on Sales
 * Coaching" on every state per Figma. Records store the bare
 * name so a future breadcrumb / listing can reuse it verbatim.
 */

/**
 * @typedef {Object} AgentforceTemplate
 * @property {string} id
 * @property {string} featureId
 * @property {string} templateName
 * @property {string} description
 * @property {Array<{label:string, href:string, external?:boolean}>=} assets
 * @property {Array<object>=} pecSteps
 * @property {Array<object>=} steps
 * @property {Array<object>=} resources
 */

/** Default asset link row — matches the Figma "Preview Default
 *  Settings · See Considerations · Setup Help" row. Every template
 *  gets this by default; individual records can override. */
const DEFAULT_ASSETS = [
    { label: 'Preview Default Settings', href: '#', external: true },
    { label: 'See Considerations', href: '#', external: true },
    { label: 'Setup Help', href: '#', external: true },
];

/** Default resource section pair — matches Figma 7112-3271:
 *  "Explore Salesforce Help" (media + video thumbnail) +
 *  "See the Latest Updates" (link list). Rendered via two
 *  sfg-link-section instances side by side. Individual templates
 *  can override; but for demo purposes every template ships with
 *  this shared pair since the Figma spec doesn't show variation. */
const DEFAULT_RESOURCES = [
    {
        title: 'Explore Salesforce Help',
        type: 'media',
        media: {
            // Figma-exported 200×120 media thumbnail (mountain
            // landscape with the play glyph baked in). Same asset
            // is used for every template's "Explore Salesforce
            // Help" card today; individual templates can override
            // by supplying their own `resources` array.
            src: benefitSectionMediaUrl,
            alt: 'Video thumbnail',
            href: '#',
        },
    },
    {
        title: 'See the Latest Updates',
        type: 'links',
        links: [
            { label: '[Link Label Here]', href: '#', target: '_blank' },
            { label: '[Link Label Here]', href: '#', target: '_blank' },
        ],
    },
];

/** Sample PEC step generator — two prerequisite steps matching the
 *  Figma "Pre-Req 01 / Pre-Req 02" pair. Kept parameterized by
 *  template id so the ids stay unique across templates and the
 *  session-storage completion map can key by them cleanly. */
function samplePecSteps(templateId) {
    return [
        {
            id: `${templateId}-prereq-01`,
            // 'system' matches the Figma indicator (open circle) —
            // completion is driven by clicking the "Configure" CTA
            // rather than a manual checkbox tick.
            type: 'system',
            state: 'active',
            title: 'Pre-Req 01',
            learnMoreLabel: 'Learn More in Help',
            learnMoreHref: '#',
            learnMoreExternal: true,
            primaryActionLabel: 'Configure',
            primaryActionHref: '#',
        },
        {
            id: `${templateId}-prereq-02`,
            type: 'system',
            state: 'active',
            title: 'Pre-Req 02',
            learnMoreLabel: 'Learn More in Help',
            learnMoreHref: '#',
            learnMoreExternal: true,
            primaryActionLabel: 'Configure',
            primaryActionHref: '#',
        },
    ];
}

/** Sample post-turn-on step list — Figma 22341-856592 shows three
 *  system steps ("Add Components, Fields, and Actions to Lightning
 *  Record Page", "Manage Access for Managers and Users", "Build and
 *  Manage Agent"). Parameterized by template id so ids stay
 *  unique. The third step uses `external` on primaryActionHref to
 *  render the external-link icon on the "Manage Agent" button, per
 *  the Figma. */
function samplePostTurnOnSteps(templateId) {
    return [
        {
            // First step uses 'manual' to render a checkbox
            // indicator per Figma 22341-856592 (rounded square on
            // the left, distinct from the two circles below).
            id: `${templateId}-post-01`,
            type: 'manual',
            state: 'active',
            title: 'Add Components, Fields, and Actions to Lightning Record Page',
            primaryActionLabel: 'Manage',
            primaryActionHref: '#',
        },
        {
            // Second + third use 'system' to render the open-circle
            // progress indicator per Figma.
            id: `${templateId}-post-02`,
            type: 'system',
            state: 'active',
            title: 'Manage Access for Managers and Users',
            primaryActionLabel: 'Manage',
            primaryActionHref: '#',
        },
        {
            id: `${templateId}-post-03`,
            type: 'system',
            state: 'active',
            title: 'Build and Manage Agent',
            primaryActionLabel: 'Manage Agent',
            primaryActionHref: '#',
            primaryActionExternal: true,
        },
    ];
}

/**
 * Omni Inbox — "Customer Engagement Agent" post-turn-on steps for the
 * Agentforce for Marketing feature page (see the screenshot spec).
 * Four groups render inside the template body once the template's
 * Turn On flips on:
 *   1. Automated steps — eight system steps that land pre-complete
 *      (blue check) the moment the agent turns on. hidePrimaryAction
 *      + hideLearnMore so they read as a compact done-list.
 *   2. Manage Access for Managers and Users — a manual step whose
 *      "Manage" CTA will open the legacy permission-set modal (wired
 *      in a later pass; href is a stub for now).
 *   3. Set Up Escalation Routing — an Optional parent step carrying
 *      three nested substeps in its body slot:
 *        • Configure Messaging Session Layout (manual → Edit Setup)
 *        • Add Omni-Channel to Sales App     (manual → Set Up)
 *        • Add Users to Escalation Routing   (system → Add Users,
 *          opens a custom modal in a later pass)
 *   4. Build and Manage Agents — a system step whose CTA will route
 *      into Guided Config (wired in a later pass; href is a stub).
 *
 * Parameterized by template id so every step id stays unique and the
 * per-template completion set keys cleanly.
 */
function marketingCustomerEngagementSteps(templateId) {
    const automated = [
        'Turn On Automated Actions',
        'Turn on Email Productivity',
        'Turn on Digital Experiences',
        'Turn on Omni-Channel',
        'Create Default Queue',
        'Assign Routing Configuration',
        'Provide Agent Manager Access',
        'Create Presence Statuses',
    ].map((title, i) => ({
        id: `${templateId}-auto-${i + 1}`,
        type: 'system',
        state: 'complete',
        title,
        hidePrimaryAction: true,
        hideLearnMore: true,
    }));

    return [
        ...automated,
        {
            id: `${templateId}-manage-access`,
            type: 'manual',
            state: 'active',
            title: 'Manage Access for Managers and Users',
            description:
                'View permissions for the Customer Engagement Agent and assign them to your users.',
            hideLearnMore: true,
            primaryActionLabel: 'Manage',
            primaryActionHref: '#',
        },
        {
            id: `${templateId}-escalation-routing`,
            type: 'system',
            state: 'active',
            title: 'Set Up Escalation Routing',
            showOptionalBadge: true,
            description:
                'Give your team the ability to receive and take part in escalated conversations from a queue.',
            hidePrimaryAction: true,
            hideLearnMore: true,
            nestedSteps: [
                {
                    id: `${templateId}-config-messaging-layout`,
                    type: 'manual',
                    state: 'active',
                    title: 'Configure Messaging Session Layout',
                    description:
                        'Set the escalated conversation page as the default view so sellers see the right information when handling a handoff.',
                    learnMoreLabel: 'Learn More in Help',
                    learnMoreHref: '#',
                    learnMoreExternal: true,
                    primaryActionLabel: 'Edit Setup',
                    primaryActionHref: '#',
                    primaryActionExternal: true,
                },
                {
                    id: `${templateId}-add-omni-sales-app`,
                    type: 'manual',
                    state: 'active',
                    title: 'Add Omni-Channel to Sales App',
                    description:
                        'Enable sellers to manage live conversations and receive escalated conversations directly in the Sales app.',
                    learnMoreLabel: 'Learn More in Help',
                    learnMoreHref: '#',
                    learnMoreExternal: true,
                    primaryActionLabel: 'Set Up',
                    primaryActionHref: '#',
                    primaryActionExternal: true,
                },
                {
                    id: `${templateId}-add-users-escalation`,
                    type: 'system',
                    state: 'active',
                    title: 'Add Users to Escalation Routing',
                    description:
                        'Select the sellers who can receive escalated conversations. This will assign required access and add them to the escalation queue.',
                    learnMoreLabel: 'Learn More in Help',
                    learnMoreHref: '#',
                    learnMoreExternal: true,
                    primaryActionLabel: 'Add Users',
                    primaryActionHref: '#',
                },
            ],
        },
        {
            id: `${templateId}-build-manage-agents`,
            type: 'system',
            state: 'active',
            title: 'Build and Manage Agents',
            hideLearnMore: true,
            primaryActionLabel: 'Learn more: Manage Agents',
            primaryActionHref: '#',
            primaryActionExternal: true,
        },
    ];
}

// ─────────────────────────────────────────────────────────────────
// Records
//
// Product rule: every Agentforce feature page renders the SAME
// template section shape — three templates per feature, the first
// with a PEC block (mirrors the Figma Sales Coaching reference)
// and the other two "no PEC, ready to turn on immediately". Only
// the display names and descriptions vary per feature so the
// pages don't look identical.
//
// To keep that guarantee airtight, the records are GENERATED from
// a per-feature title catalog (TEMPLATE_CATALOG below) — no
// hand-written entries. Adding a new Agentforce feature only
// requires appending an entry to the catalog; the shape stays
// consistent by construction.
// ─────────────────────────────────────────────────────────────────

/**
 * Per-Agentforce-feature template catalog. Each entry supplies the
 * three `(name, description)` pairs used to seed that feature's
 * template list. Order is meaningful: the FIRST entry becomes the
 * PEC-bearing template ("Sales Coaching" role); the second and
 * third become the no-PEC "ready to turn on" templates.
 *
 * Every catalog entry lands as a template record with a stable id
 * derived from the featureId + template slot index (see buildTemplateId),
 * so the sessionStorage state map keys stay stable across releases.
 */
const TEMPLATE_CATALOG = {
    'agentforce-sales': [
        {
            name: 'Sales Coaching',
            description: 'Deliver AI-powered targeted coaching to your reps.',
        },
        {
            name: 'Meeting Follow-ups',
            description:
                'Auto-summarize sales calls and file next-step tasks so reps stay in the flow.',
        },
        {
            name: 'Sales Emails',
            description:
                'Draft on-brand outbound emails that pick up conversation history and next steps.',
        },
    ],
    'agentforce-service': [
        {
            // Case Triage opts into PEC "Approach 2" (white surface,
            // shrink-to-title tile with the "Prerequisites
            // Completed" click-to-expand affordance). Same opt-in
            // marker as the Sales Emails template on the Sales
            // page — see the block comment on Sales Emails for the
            // full description.
            name: 'Case Triage',
            description:
                'Auto-classify inbound cases and route them to the right queue with a first-response draft.',
            pecApproach: 'v2',
        },
        {
            name: 'Service Responses',
            description:
                'Suggest ready-to-send replies grounded in the knowledge base and the customer history.',
        },
        {
            name: 'Post-Case Follow-ups',
            description:
                'Send tailored close-the-loop follow-ups and file any next-step tasks automatically.',
        },
    ],
    'agentforce-marketing': [
        {
            // Omni Inbox "Customer Engagement Agent" — the first
            // Marketing template hosts the Set Up Escalation Routing
            // experience. Its post-turn-on steps are authored by
            // marketingCustomerEngagementSteps (see the omniInbox
            // marker below), and it has NO PEC card — the screenshot
            // opens straight into the automated steps once the
            // template's Turn On flips on.
            name: 'Customer Engagement Agent',
            description:
                'Route escalated conversations to your sellers and let them manage every handoff from Omni Inbox.',
            omniInbox: true,
        },
        {
            name: 'Segment Recommendations',
            description:
                'Surface high-intent audience segments and explain why each is worth targeting this week.',
        },
        {
            name: 'Journey Copy',
            description:
                'Draft on-brand copy for every message in a journey, tuned to the segment and the send channel.',
        },
    ],
    'agentforce-commerce': [
        {
            name: 'Shopper Assistance',
            description:
                'Guide every shopper from discovery to checkout with a storefront agent that knows your catalog.',
        },
        {
            name: 'Cart Recovery Nudges',
            description:
                'Send timely, personalized nudges to shoppers who bounced with items still in the cart.',
        },
        {
            name: 'Post-Purchase Follow-ups',
            description:
                'Auto-thank buyers, request reviews, and surface complementary picks based on their order.',
        },
    ],
    'agentforce-financial-services': [
        {
            // Client Insights opts into PEC "Approach 4" — a flat
            // prerequisite list (no coloured PEC card wrapper: the
            // steps just sit directly under the template header
            // between two hairline dividers) followed by a nested
            // "Enable {templateName}" sub-collapsible that owns
            // the template's Turn On toggle and hosts the
            // post-turn-on automation steps. See sfg/templateSection
            // (`isV4`, `showPecFlat`, `showEnableSubsection`) for
            // the state machine + layout.
            name: 'Client Insights',
            description:
                'Summarize household context and flag next-best actions before every advisor meeting.',
            pecApproach: 'v4',
        },
        {
            name: 'Advisor Emails',
            description:
                'Draft compliance-aware client emails that pick up account activity and open action items.',
        },
        {
            name: 'Meeting Recaps',
            description:
                'Turn every advisor call into a filed recap with next steps assigned back to the right owner.',
        },
    ],
    'agentforce-field-service': [
        {
            // Job Triage opts into PEC "Approach 5" — the PEC
            // steps live inside the template body as a NESTED
            // "Complete the Prerequisites steps" collapsible (own
            // chevron + title + sub-description + step list) with
            // no coloured card wrapper at all. Before activation
            // the collapsible defaults to expanded so users see
            // what they need to do. After the main Turn On flips
            // on, the collapsible auto-collapses to a chevron row
            // and the post-turn-on steps slide in ABOVE it,
            // making them the visual focus. Users can re-expand
            // the PEC collapsible any time to review completed
            // prereqs. See sfg/templateSection (`isV5`, `showPecV5`,
            // `showV5PostTurnOnSteps`) for the state machine.
            name: 'Job Triage',
            description:
                'Match every incoming job to the best-fit technician based on skills, location, and load.',
            pecApproach: 'v5',
        },
        {
            name: 'Technician Briefings',
            description:
                'Brief the technician on the customer, the asset, and the fix before they arrive on site.',
        },
        {
            name: 'Post-Visit Summaries',
            description:
                'Auto-summarize the visit, log parts used, and open follow-up work orders when needed.',
        },
    ],
};

/** Stable id per template slot. Derived from featureId + slot index
 *  (0/1/2) so ids remain identical across sessions — critical for
 *  the sessionStorage per-template state map to hydrate correctly
 *  on refresh. */
function buildTemplateId(featureId, index) {
    // Strip the 'agentforce-' prefix from the featureId so the id
    // reads e.g. `sales-tpl-1` instead of `agentforce-sales-tpl-1`;
    // keeps the debug output + step-id derivatives short.
    const cloud = featureId.replace(/^agentforce-/, '');
    return `${cloud}-tpl-${index + 1}`;
}

/** Build the standard 3-template set for a given Agentforce
 *  feature — first with PEC, other two without. Every template
 *  shares the same DEFAULT_ASSETS + samplePostTurnOnSteps +
 *  DEFAULT_RESOURCES so pages read as one system. */
function buildTemplatesForFeature(featureId) {
    const catalog = TEMPLATE_CATALOG[featureId];
    if (!Array.isArray(catalog) || catalog.length === 0) return [];
    return catalog.map((entry, index) => {
        const id = buildTemplateId(featureId, index);
        const record = {
            id,
            featureId,
            templateName: entry.name,
            description: entry.description,
            assets: DEFAULT_ASSETS,
            steps: samplePostTurnOnSteps(id),
            resources: DEFAULT_RESOURCES,
        };
        // PEC assignment rules:
        //   • Slot 0 always gets PEC (mirrors Figma Sales Coaching
        //     reference — "first template on the page has PEC" is
        //     the product default).
        //   • Any other slot that opts into `pecApproach: 'v2'` in
        //     the catalog also gets PEC — v2 is defined as an
        //     alternate surfacing pattern for a PEC block, so it
        //     only makes sense on a template that has one. Today
        //     this hand-picks the Sales Emails template only; if
        //     more v2 templates appear the same rule keeps them
        //     honest.
        //   • All other slots are treated as "ready to turn on
        //     immediately" — no PEC card at all.
        // Omni Inbox opt-in (Agentforce for Marketing, slot 0):
        // author the Customer Engagement Agent step set and skip PEC
        // entirely — this template opens straight into its automated
        // steps + escalation-routing group once turned on. Handled
        // before the generic PEC assignment so the `index === 0` rule
        // below never re-attaches a PEC card to it.
        if (entry.omniInbox) {
            record.steps = marketingCustomerEngagementSteps(id);
            return record;
        }
        if (index === 0 || entry.pecApproach === 'v2') {
            record.pecSteps = samplePecSteps(id);
        }
        // Pass the surfacing approach through to the record so
        // sfg-templateSection can branch its rendering + animation
        // on it. Default is undefined (== v1) for every template
        // that doesn't explicitly opt in.
        if (entry.pecApproach) {
            record.pecApproach = entry.pecApproach;
        }
        return record;
    });
}

/** @type {AgentforceTemplate[]} */
const TEMPLATES = Object.keys(TEMPLATE_CATALOG).flatMap((featureId) =>
    buildTemplatesForFeature(featureId),
);

/**
 * Return every template attached to the given Agentforce feature.
 * Returns a fresh array each call so consumers can safely map or
 * filter without mutating the seed. Empty-list fallback when the
 * feature has no templates yet (all non-Sales Agentforce features
 * today), so the page can render an empty template list instead of
 * throwing.
 *
 * @param {string} featureId
 * @returns {AgentforceTemplate[]}
 */
export function getTemplatesForFeature(featureId) {
    if (!featureId) return [];
    return TEMPLATES.filter((t) => t.featureId === featureId).map((t) => ({
        ...t,
    }));
}

/**
 * Look up a single template by id. Convenience for handlers that
 * receive a templateId in an event detail and need the underlying
 * record to compute derived state.
 *
 * @param {string} templateId
 * @returns {AgentforceTemplate | undefined}
 */
export function getTemplate(templateId) {
    const found = TEMPLATES.find((t) => t.id === templateId);
    return found ? { ...found } : undefined;
}
