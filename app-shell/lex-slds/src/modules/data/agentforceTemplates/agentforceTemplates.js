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
            // marker as the historical Sales Emails template — see
            // the isV2 branch in sfg/templateSection for the state
            // machine + animation timeline.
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
            // Campaign Brief Drafts opts into PEC "Approach 3":
            // the yellow prerequisite card renders INSIDE the
            // template body (at the top, above the post-turn-on
            // steps) rather than as a sibling above the template
            // header. The template auto-expands on mount whenever
            // it has pending PEC so the user immediately sees
            // what to complete first. See sfg/templateSection for
            // the state machine and animation timeline.
            name: 'Campaign Brief Drafts',
            description:
                'Turn a one-line ask into a full campaign brief with audience, channels, and success metrics.',
            pecApproach: 'v3',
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
    'agentforce-healthcare': [
        {
            // Patient Triage opts into PEC "Approach 6" — the
            // borderless, flush-in-body variant introduced on the
            // Healthcare feature page. Same lifecycle as v2 (kept
            // mounted, shrink-to-title tile with the click-to-
            // expand affordance), but the outer wrap has no card
            // chrome (no border, no fill, no radius) and the
            // collapsed check-icon is neutral grey rather than
            // v2's green or v3's blue. See sfg/templateSection
            // (`isV6`) + Figma 22610:1060584 / 1061404 / 1062246
            // for the state machine + layout reference.
            //
            // The `pecApproach: 'v6'` marker also opts this slot
            // into PEC step generation via the builder rule
            // further down (which triggers PEC for slot 0 by
            // default, so this line is belt-and-suspenders in
            // this position but keeps the marker close to the
            // template metadata for readability).
            name: 'Patient Triage',
            description:
                'Auto-classify inbound patient inquiries and route them to the right care team member with a first-response draft.',
            pecApproach: 'v6',
        },
        {
            name: 'Care Plan Drafts',
            description:
                'Draft personalized care-plan updates that pick up recent visit notes and open action items.',
        },
        {
            name: 'Follow-Up Coordination',
            description:
                'Schedule follow-up appointments and send timely reminders so patients stay on top of their care.',
        },
    ],
    'agentforce-manufacturing': [
        {
            // Production Alert Triage opts into PEC "Approach 7" —
            // a like-for-like copy of v6's borderless flush-in-body
            // surface (kept mounted, shrink-to-title tile, click-to-
            // re-expand, neutral-grey completed check icon, no ready
            // badge) with one deliberate visual delta: the pending-
            // state amber `utility:info` icon is suppressed, so the
            // "Complete Prerequisite Steps to Enable Production
            // Alert Triage" title lands flush against the left edge
            // of the header row instead of sitting behind a 20px
            // icon slot + 12px gap.
            //
            // Manufacturing's first Agentforce card is the pilot for
            // this quieter pending-state treatment; every other
            // v6-family behavior (lifecycle, layout, collapsed-state
            // check icon, PEC step generation for slot 0) is
            // inherited unchanged.  See sfg/templateSection
            // (`isV7`, `hasPecIcon`, `showPecWarningIcon`) for the
            // opt-in wiring.
            name: 'Production Alert Triage',
            description:
                'Auto-classify inbound production alerts and route them to the right operator with a first-response draft.',
            pecApproach: 'v7',
        },
        {
            name: 'Work Order Drafts',
            description:
                'Draft prioritized work orders that pick up recent maintenance history and open issues.',
        },
        {
            name: 'Supplier Follow-Ups',
            description:
                'Coordinate supplier check-ins and send timely reminders so parts arrive on schedule.',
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
        //   • Any other slot that opts into an alternate PEC
        //     surfacing approach (`v2`, `v6`, or `v7` today) also
        //     gets PEC — those approaches are defined ONLY as
        //     surfacing patterns for a PEC block, so they only
        //     make sense on a template that has one. Today
        //     Patient Triage (Healthcare, v6) and Production
        //     Alert Triage (Manufacturing, v7) both sit at slot 0
        //     and inherit PEC via the index rule anyway, but this
        //     keeps future non-slot-0 opt-ins honest.
        //   • All other slots are treated as "ready to turn on
        //     immediately" — no PEC card at all.
        if (
            index === 0 ||
            entry.pecApproach === 'v2' ||
            entry.pecApproach === 'v6' ||
            entry.pecApproach === 'v7'
        ) {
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
