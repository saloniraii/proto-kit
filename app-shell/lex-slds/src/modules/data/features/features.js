/**
 * Canonical list of Salesforce Go features and the sections that group them
 * on the Salesforce Go landing. Every card on the landing, every "View All"
 * section page, and every feature detail page (page/feature) is driven by
 * an entry in this file — adding a card and its detail page is a single-
 * record change.
 *
 * ## Sections
 *
 * The landing groups cards under horizontal section dividers (SFGo
 * Component Library node 17172-20031). Each `SECTIONS` entry declares the
 * section id (URL slug) and its display label. Features reference the
 * section by id via their `section` field, and the label appears both on
 * the divider on the landing and as the middle crumb on the feature-page
 * breadcrumb — one source of truth for both surfaces.
 *
 * ## Feature record
 *
 * @typedef {Object} Feature
 * @property {string}   id
 * @property {string}   cloud            cloud slug from data/clouds
 * @property {string}   section          section id from SECTIONS
 * @property {string}   [type]           feature-page rendering variant:
 *                                       omitted / undefined = the standard
 *                                       feature page (PEC / Turn On /
 *                                       Required / Advanced + Benefits +
 *                                       Resources + Purchase); 'agentforce'
 *                                       = the Agentforce page (shares the
 *                                       header with the standard page, but
 *                                       swaps the body for a template
 *                                       gallery — see page/feature.html).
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

/**
 * Default Benefits shown on every feature page. Renders in a
 * Text + Image, 3-Up-3-Col Benefit Section (Figma node 7107-4471).
 * Each entry maps to an sfg-benefit atom; omitting `imageUrl`
 * falls back to the grey "image" placeholder so the visual still
 * reads during design/dev before real screenshots exist. Consumers
 * can override per-feature via the `benefits` field.
 */
const SAMPLE_BENEFITS = [
    {
        title: 'Personalize every interaction',
        description:
            'Give reps a unified view of every customer so they can lead with context, not guesswork.',
        optionalLinkLabel: 'See how it works',
        optionalLinkHref: '#',
    },
    {
        title: 'Reduce swivel-chair work',
        description:
            'Bring the tools reps use most into a single surface — no more tab hopping between apps.',
        optionalLinkLabel: 'Learn more',
        optionalLinkHref: '#',
    },
    {
        title: "See what's working",
        description:
            'Track adoption, engagement, and outcomes without leaving the feature. Every signal in one place.',
        optionalLinkLabel: 'View analytics',
        optionalLinkHref: '#',
    },
];

/**
 * Default Purchase Options accordion content used on feature pages
 * where the user does NOT own the feature. Three tiers side-by-side,
 * per Figma node 21180-106085 (Purchase / Expanded). Consumers can
 * override per-feature via the `purchaseTiers` field.
 */
const SAMPLE_PURCHASE_TIERS = [
    {
        tag: 'Upgrade',
        description:
            'Get the real-time insights you need to personalize every customer experience.',
        price: '$100',
        priceUnit: 'USD/user/month',
        primaryLabel: 'Buy Now',
        primaryHref: '#',
        secondaryLabel: 'Contact Sales',
        secondaryHref: '#',
        features: [
            { label: 'Revenue Milestones' },
            { label: 'Guidance Center' },
            { label: 'Enablement Analytics' },
        ],
        seeMoreLabel: 'See more...',
        seeMoreHref: '#',
    },
    {
        tag: 'Upgrade',
        description:
            'Get the real-time insights you need to personalize every customer experience.',
        price: '$100',
        priceUnit: 'USD/user/month',
        primaryLabel: 'Buy Now',
        primaryHref: '#',
        secondaryLabel: 'Contact Sales',
        secondaryHref: '#',
        features: [
            { label: 'Revenue Milestones' },
            { label: 'Guidance Center' },
            { label: 'Enablement Analytics' },
        ],
        seeMoreLabel: 'See more...',
        seeMoreHref: '#',
    },
    {
        tag: 'Upgrade',
        description:
            'The CRM for sales with intelligent automation and developer support built in.',
        price: '$500',
        priceUnit: 'USD/user/month',
        primaryLabel: 'Contact Sales',
        primaryHref: '#',
        secondaryLabel: 'Compare Editions',
        secondaryHref: '#',
        features: [
            {
                label:
                    'Everything in Unlimited plus Einstein Copilot Powered by Generative AI',
            },
            {
                label:
                    'Performance Management, Sales Programs, and Team Collaboration with Slack',
            },
            {
                label:
                    'ConveConnect and Unify All Data with Data Cloud and Revenue Intelligence',
            },
        ],
    },
];

/**
 * Default Upgrade block used on feature pages where the user already
 * owns the feature. Per Figma node 21180-109872 (Upgrade / Expanded)
 * — a nested "Feature Card - Horizontal" with title, description,
 * outlined primary CTA, and a "Watch the Video" secondary link.
 * Consumers can override per-feature via the `upgradeInfo` field;
 * the `{featureTitle}` token in the title is filled in by the
 * feature-page component so the card reads correctly for any
 * feature without duplicating the copy per record.
 */
const SAMPLE_UPGRADE_INFO = {
    title: '{featureTitle}',
    description:
        'Give your sellers insights into everything that matters to them, every day. Close deals, view Pipeline, set goals and much more from one interface.',
    primaryLabel: 'Explore Upgrade Options',
    primaryHref: '#',
    secondaryLabel: 'Watch the Video',
    secondaryHref: '#',
};

/**
 * Default resource-section block shown on the feature page. Content
 * matches Figma node 20939-75037 ("Resources Section" 5-subsection
 * variant): a mix of link lists, one salesblazer article, and one
 * feature-set badge group. Per-feature overrides live on the
 * feature record via the `resources` field.
 *
 * Each entry maps 1:1 onto sfg-resource-section's `sections` prop:
 *   { title, type, links?, badges?, description?, media? }.
 */
const SAMPLE_RESOURCES = [
    {
        title: 'See the Latest Updates',
        type: 'links',
        links: [
            { label: 'Release notes', href: 'https://help.salesforce.com/' },
            { label: "What's new this quarter", href: 'https://help.salesforce.com/' },
        ],
    },
    {
        title: 'Find Customer Inspiration',
        type: 'salesblazer',
        links: [
            {
                label: 'Read the community story',
                href: 'https://www.salesforce.com/blog/',
            },
        ],
        description: 'Here is a description of the article.',
    },
    {
        title: 'View Feature Sets',
        type: 'badges',
        badges: [
            'Sales Agents',
            'Seller Productivity',
            'Sell Faster with Agents',
        ],
    },
    {
        title: 'Explore Salesforce Help',
        type: 'links',
        links: [
            { label: 'Set up guide', href: 'https://help.salesforce.com/' },
            {
                label: 'Admin best practices',
                href: 'https://help.salesforce.com/',
            },
        ],
    },
    {
        title: 'Learn on Trailhead',
        type: 'links',
        links: [
            { label: 'Getting started module', href: 'https://trailhead.salesforce.com/' },
            { label: 'Advanced techniques trail', href: 'https://trailhead.salesforce.com/' },
        ],
    },
];

export const SECTIONS = [
    { id: 'get-started-with-agentforce', label: 'Get Started with Agentforce' },
    { id: 'set-up-sales', label: 'Set Up Sales' },
    { id: 'service-and-commerce', label: 'Service & Commerce' },
    { id: 'administer-your-org', label: 'Administer Your Org' },
];

export const FEATURES = [
    /* --- Agentforce Feature Cards --------------------------------------
     * These use the same sfg-feature-card component as any other card;
     * the only distinguishing convention is the title pattern
     * "Agentforce for <Cloud Name>". They all live in the
     * `get-started-with-agentforce` section, so the landing renders
     * them under the existing "Get Started with Agentforce" divider.
     *
     * Product rule: ONLY Agentforce feature cards belong under the
     * Get Started with Agentforce divider. Non-Agentforce features
     * that happen to have AI heritage (e.g. Einstein Activity Capture,
     * which is Sales-cloud native) live in their cloud-native section
     * (Set Up Sales) so this divider stays a clean Agentforce family
     * showcase.
     *
     * States are intentionally varied so this one section demoes the
     * full card lifecycle at glance-scale (Suggested / In Progress /
     * Not Started / Upsell). Descriptions lean into the "autonomous
     * agent" narrative so the copy reads consistently across the
     * Agentforce family without each entry needing bespoke text.
     */
    {
        id: 'agentforce-sales',
        cloud: 'sales',
        section: 'get-started-with-agentforce',
        type: 'agentforce',
        title: 'Agentforce for Sales',
        description:
            'Deploy autonomous agents that qualify leads, follow up on opportunities, and log activity so reps focus on selling.',
        state: 'suggested',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'agentforce-service',
        cloud: 'service',
        section: 'get-started-with-agentforce',
        type: 'agentforce',
        title: 'Agentforce for Service',
        description:
            'Let Agentforce handle tier-1 cases end-to-end so your team can focus on the ones that need a human touch.',
        state: 'in-progress',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'agentforce-marketing',
        cloud: 'marketing',
        section: 'get-started-with-agentforce',
        type: 'agentforce',
        title: 'Agentforce for Marketing',
        description:
            'Generate campaign briefs, segment audiences, and draft journeys — all with a marketing-savvy Agentforce copilot.',
        state: 'not-started',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'agentforce-commerce',
        cloud: 'commerce',
        section: 'get-started-with-agentforce',
        type: 'agentforce',
        title: 'Agentforce for Commerce',
        description:
            'Serve every shopper a personalized storefront agent that guides them from discovery to purchase.',
        state: 'upsell',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'agentforce-financial-services',
        cloud: 'financial-services',
        section: 'get-started-with-agentforce',
        type: 'agentforce',
        title: 'Agentforce for Financial Services',
        description:
            'Give advisors a compliance-aware agent that pulls household context, drafts client emails, and files action items.',
        state: 'suggested',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'agentforce-field-service',
        cloud: 'field-service',
        section: 'get-started-with-agentforce',
        type: 'agentforce',
        title: 'Agentforce for Field Service',
        description:
            'Route the right technician to every job, brief them on-site, and auto-summarize the visit when they leave.',
        state: 'not-started',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },

    {
        // Sales-cloud native — moved here from the Agentforce section
        // so the Get Started with Agentforce divider stays a pure
        // Agentforce showcase (product rule; see the Agentforce block
        // above).
        id: 'einstein-activity-capture',
        cloud: 'sales',
        section: 'set-up-sales',
        title: 'Einstein Activity Capture',
        description: SAMPLE_DESCRIPTION,
        state: 'suggested',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'pipeline-inspection',
        cloud: 'sales',
        section: 'set-up-sales',
        title: 'Pipeline Inspection',
        description: SAMPLE_DESCRIPTION,
        state: 'in-progress',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'revenue-intelligence',
        cloud: 'revenue',
        section: 'set-up-sales',
        title: 'Revenue Intelligence',
        description: SAMPLE_DESCRIPTION,
        state: 'upsell',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'territory-management',
        cloud: 'field-service',
        section: 'set-up-sales',
        title: 'Territory Management',
        description: SAMPLE_DESCRIPTION,
        state: 'complete',
        optionalLinks: SAMPLE_LINKS,
        secondaryButtons: [
            { id: 'tour', label: 'Take a Tour', icon: 'utility:tour' },
        ],
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'partner-connect',
        cloud: 'partner',
        section: 'set-up-sales',
        title: 'Partner Connect',
        description:
            'Strengthen partner collaboration by securely syncing records directly to partner CRMs.',
        state: 'not-started',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
        turnOnSteps: [
            {
                id: 'pc-turn-on-eac',
                state: 'not-started',
                title: 'Turn on Einstein Activity Capture',
                href: '#',
                external: true,
                tooltip:
                    'Turns on Einstein Activity Capture so partner activity syncs into your org.',
            },
            {
                id: 'pc-turn-on-appointment-events',
                state: 'not-started',
                title: 'Turn on Publish Appointments as Platform Events',
                href: '#',
                external: true,
                tooltip:
                    'Publishes appointment platform events so downstream integrations can subscribe.',
            },
        ],
        requiredSteps: [
            {
                id: 'pc-req-partner-feature-settings',
                type: 'system',
                state: 'active',
                title: 'Set up Einstein Activity Capture for Partners',
                description:
                    'Enable partner users to sync their email and calendar data with Salesforce.',
                hidePrimaryAction: true,
                hideLearnMore: true,
                expandable: true,
                expandedInitially: true,
                nestedStepList: [
                    {
                        id: 'pc-req-enable-partner-connect',
                        type: 'system',
                        state: 'active',
                        title: 'Manage User Access for Partner Users',
                        description:
                            'To give partner users access to Einstein Activity Capture, assign them the Sales Cloud Einstein for Partners permission set.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Manage',
                        primaryActionHref: '#',
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'pc-req-register-connected-app',
                        type: 'system',
                        state: 'active',
                        title: 'Create an Einstein Activity Capture Configuration',
                        description:
                            "To define how data is captured and synced between Salesforce and the partner's email account, create an Einstein Activity Capture configuration.",
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Setup',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'pc-req-configure-named-credentials',
                        type: 'system',
                        state: 'active',
                        title: 'Add Partner Users to Einstein Activity Capture Configuration',
                        description:
                            'To specify which partner users have their email and calendar data captured, add them to the Einstein Activity Capture configuration.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Manage',
                        primaryActionHref: '#',
                        primaryActionVariant: 'link',
                    },
                ],
            },
            {
                id: 'pc-req-user-access-channel',
                type: 'system',
                state: 'complete',
                actionType: 'button',
                title: 'Manage User Access for Channel Managers and Admins',
                description:
                    'Give channel managers and admins access to update field mappings and create flows for data sync.',
                primaryActionLabel: 'Manage',
                primaryActionHref: '#',
                primaryActionVariant: 'link',
                insightMessage: '1 user is assigned to Set Up and Manage Partner Connect Sync',
            },
            {
                id: 'pc-req-user-access-partners',
                type: 'system',
                state: 'complete',
                actionType: 'button',
                title: 'Manage User Access for Partners',
                description:
                    'Give partners access to sync vendor records to their CRM.',
                primaryActionLabel: 'Manage',
                primaryActionHref: '#',
                primaryActionVariant: 'link',
                insightMessage: '2 users are assigned to Partner Connect',
            },
            {
                id: 'pc-req-create-connection',
                type: 'manual',
                state: 'active',
                actionType: 'button',
                title: 'Create Connection for a Partner',
                description:
                    'Create a Salesforce connection by using the integration user credentials shared by your partner.',
                primaryActionLabel: 'Create Connection for a Partner',
                primaryActionHref: '#',
                primaryActionExternal: true,
                primaryActionVariant: 'link',
            },
            {
                id: 'pc-req-map-account',
                type: 'manual',
                state: 'active',
                actionType: 'button',
                title: "Map Partner's Account to a Connection",
                description:
                    'Map a partner account to a connection so objects and fields can be synced between vendor and partner CRMs.',
                primaryActionLabel: 'Manage',
                primaryActionHref: '#',
                primaryActionVariant: 'link',
            },
        ],
    },
    {
        id: 'calendar-sync-partner',
        cloud: 'partner',
        section: 'set-up-sales',
        title: 'Calendar Sync for Partner',
        description:
            'Keep partner calendars in sync so customers can book meetings with confidence. Enable scheduling, automatically capture meeting activity, and give partner users a seamless scheduling experience.',
        state: 'not-started',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
        turnOn: {
            title: 'Turn On Calendar Sync for Partners',
            description:
                'Configure Calendar Sync for Partner users by setting up Scheduler, Einstein Activity Capture, and required feature permissions.',
            longRunningNote: 'This may take several minutes...',
        },
        turnOnSteps: [
            {
                id: 'csp-step-eac',
                state: 'not-started',
                title: 'Turn on Einstein Activity Capture',
                href: '#',
                external: true,
                tooltip: 'Turns on Einstein Activity Capture so partner activity syncs into your org.',
            },
            {
                id: 'csp-step-appointment-events',
                state: 'not-started',
                title: 'Turn on Publish Appointments as Platform Events',
                href: '#',
                external: true,
                tooltip: 'Publishes appointment platform events so downstream integrations can subscribe.',
            },
        ],
        requiredSteps: [
            {
                id: 'csp-req-partner-feature-settings',
                type: 'system',
                state: 'active',
                title: 'Set up Einstein Activity Capture for Partners',
                description:
                    'Enable partner users to sync their email and calendar data with Salesforce.',
                hidePrimaryAction: true,
                hideLearnMore: true,
                expandable: true,
                expandedInitially: true,
                nestedStepList: [
                    {
                        id: 'csp-req-manage-user-access',
                        type: 'system',
                        state: 'active',
                        title: 'Manage User Access for Partner Users',
                        description:
                            'To give partner users access to Einstein Activity Capture, assign them the Sales Cloud Einstein for Partners permission set.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Manage',
                        primaryActionHref: '#',
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'csp-req-eac-partner-portal',
                        type: 'system',
                        state: 'active',
                        title: 'Create an Einstein Activity Capture Configuration',
                        description:
                            "To define how data is captured and synced between Salesforce and the partner's email account, create an Einstein Activity Capture configuration.",
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Setup',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'csp-req-connected-components',
                        type: 'system',
                        state: 'active',
                        title: 'Add Partner Users to Einstein Activity Capture Configuration',
                        description:
                            'To specify which partner users have their email and calendar data captured, add them to the Einstein Activity Capture configuration.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Manage',
                        primaryActionHref: '#',
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'csp-req-eac-sync-settings',
                        type: 'system',
                        state: 'active',
                        title: 'Configure Partner Portal for Einstein Activity Capture',
                        description:
                            'To let partner users connect their email accounts with Salesforce, add the Connected Account component to the partner portal in Experience Builder.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Setup',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                ],
            },
            {
                id: 'csp-req-configure-scheduler',
                type: 'system',
                state: 'active',
                title: 'Configure Salesforce Scheduler',
                description:
                    'Configure Salesforce Scheduler for appointment booking and external calendar integration.',
                hidePrimaryAction: true,
                hideLearnMore: true,
                expandable: true,
                expandedInitially: true,
                nestedStepList: [
                    {
                        id: 'csp-req-scheduling-policy',
                        type: 'system',
                        state: 'active',
                        title: 'Configure Salesforce Scheduler Setup Assistant',
                        description:
                            'Complete the scheduler settings in Get Started with Salesforce Scheduler, Set Up a Service Resource and Assign a Skill, and Set Up a Service Appointment Topic and Template sections.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Setup',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'csp-req-scheduler-service-resources',
                        type: 'system',
                        state: 'active',
                        title: 'Manage Scheduling Policy',
                        description:
                            'To define rules for appointment booking, create a new scheduling policy or update an existing policy. Under Target and Adjustment Type, enable Built-In External Calendar Integration Using EAC Free/Busy API.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Setup',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'csp-req-scheduler-operating-hours',
                        type: 'manual',
                        state: 'active',
                        title: 'Update Appointment Flows',
                        description:
                            'To apply the scheduling policy for appointment booking, update the Default Value field for the SchedulingPolicyName variable in the Inbound New Appointment or Inbound New Guest Appointment flow with your policy name. You can further customize the flows as needed.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Setup',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                    {
                        id: 'csp-req-scheduler-flows-followup',
                        type: 'system',
                        state: 'active',
                        title: 'Add Flow Component to Customer Portal',
                        description:
                            'To let customers view partner user availability and schedule meetings, add the Flow component to your customer portal.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Help',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                ],
            },
            {
                id: 'csp-req-configure-scheduler-extra',
                type: 'system',
                state: 'active',
                title: 'Unlock Advanced Functionality',
                description: '',
                hidePrimaryAction: true,
                hideLearnMore: true,
                expandable: true,
                expandedInitially: true,
                nestedStepList: [
                    {
                        id: 'csp-adv-guest-user-access',
                        type: 'system',
                        state: 'active',
                        title: 'Manage Access for Guest Users',
                        description:
                            'To allow guest users to schedule appointments with partner users, grant object permissions, flow access, and record access to guest user profiles.',
                        hideLearnMore: true,
                        primaryActionLabel: 'Go to Help',
                        primaryActionHref: '#',
                        primaryActionExternal: true,
                        primaryActionVariant: 'link',
                    },
                ],
            },
        ],
    },
    {
        id: 'case-assignment',
        cloud: 'service',
        section: 'service-and-commerce',
        title: 'Case Assignment',
        description: SAMPLE_DESCRIPTION,
        state: 'complete',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'journey-builder',
        cloud: 'marketing',
        section: 'service-and-commerce',
        title: 'Journey Builder',
        description: SAMPLE_DESCRIPTION,
        state: 'not-started',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'storefront-insights',
        cloud: 'commerce',
        section: 'service-and-commerce',
        title: 'Storefront Insights',
        description: SAMPLE_DESCRIPTION,
        state: 'view-only',
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
    {
        id: 'license-usage',
        cloud: 'data',
        section: 'administer-your-org',
        title: 'License Usage',
        state: 'monitor',
        progressItems: [
            { label: 'Assigned 300', value: 300, total: 600 },
            { label: 'Active 300', value: 300, total: 600 },
        ],
        optionalLinks: SAMPLE_LINKS,
        resources: SAMPLE_RESOURCES,
    },
];

/**
 * Default resource-section content used on every feature page that
 * doesn't declare its own `resources` field. Exposed so consumers
 * can fall back to it explicitly (see page/feature/feature.js). Kept
 * separate from the per-feature `resources` field so a future
 * feature can override without redeclaring the shared default.
 */
export function getDefaultResources() {
    return SAMPLE_RESOURCES;
}

/**
 * Sample Turn-On automation steps — projected into the Turn On
 * section's body slot via <sfg-automation-steps>. By product rule
 * the Turn On section only accepts Automation-type steps; each row
 * links out to a Setup destination and carries a status indicator
 * (not-started / in-progress / complete) plus optional description
 * and green "progress insight" metadata.
 *
 * Each entry maps 1:1 onto sfg-automation-step's props (see
 * sfg/automationStep/automationStep.js for the full shape). `id`
 * is optional but recommended so consumers can identify which step
 * fired the stepclick / infoclick event.
 */
const SAMPLE_TURN_ON_STEPS = [
    {
        id: 'step-optimal-speaker-separation',
        state: 'not-started',
        title: 'Turn on Optimal Speaker Separation',
        href: '#',
        external: true,
        tooltip: 'Improves transcript accuracy when multiple speakers are on the call.',
    },
    {
        id: 'step-related-record-matching',
        state: 'not-started',
        title: 'Turn on Related Record Matching',
        href: '#',
        external: true,
        tooltip: 'Associates activity with the right accounts, opportunities, and cases.',
    },
    {
        id: 'step-assign-manager-access',
        state: 'not-started',
        title: 'Assign Manager Access',
        href: '#',
        external: false,
        tooltip: 'Give managers visibility into their team\u2019s activity data.',
    },
];

/**
 * Sample Turn-On automation steps used by Agentforce feature pages
 * when no per-record `turnOnSteps` is supplied. The three steps model
 * the provisioning arc for a cloud-scoped Agentforce deployment:
 * provision the runtime → assign the permission set → deploy the base
 * agent. Cloud-specific step lists can still override via
 * `feature.turnOnSteps` on the feature record.
 */
const SAMPLE_AGENTFORCE_TURN_ON_STEPS = [
    {
        id: 'af-step-enable-runtime',
        state: 'not-started',
        title: 'Enable the Agentforce runtime',
        href: '#',
        external: true,
        tooltip: 'Provisions the Agentforce workspace for this cloud in your org.',
    },
    {
        id: 'af-step-permissions',
        state: 'not-started',
        title: 'Assign the Agentforce permission set',
        href: '#',
        external: true,
        tooltip: 'Grants users the permissions they need to invoke agents from this cloud.',
    },
    {
        id: 'af-step-deploy-base-agent',
        state: 'not-started',
        title: 'Deploy the base agent',
        href: '#',
        external: true,
        tooltip: 'Installs the default cloud-scoped agent so you have something to start from.',
    },
];

/**
 * Resolve the Turn-On steps array for a feature. Precedence:
 *   1. `feature.turnOnSteps` if the record supplies its own
 *   2. Agentforce-specific default when `feature.type === 'agentforce'`
 *   3. Shared ECI-flavored default for standard features
 *
 * Falling back per type keeps every page rendering a populated Turn
 * On section without each record having to opt in.
 */
export function getFeatureTurnOnSteps(feature) {
    if (feature && Array.isArray(feature.turnOnSteps)) {
        return feature.turnOnSteps;
    }
    if (feature?.type === 'agentforce') {
        return SAMPLE_AGENTFORCE_TURN_ON_STEPS;
    }
    return SAMPLE_TURN_ON_STEPS;
}

/**
 * Sample Steps — projected into a general section's body slot via
 * <sfg-step>. These are the "Config / Setting" style steps from
 * Figma node 17161-50967. Each step is a richer object than an
 * automation step: title + description + learn-more + tinted insight
 * row + optional Optional/Limited-Access pills + primary/secondary
 * action buttons + a body slot for future sub-steps.
 *
 * Product rule (established in chat): steps of this shape live in
 * general-type sections (PEC / Required / Advanced Functionality).
 * They must NOT be placed inside the Turn On section — that section
 * accepts automation-style steps only.
 *
 * The three sample entries below all live in the "active" state so
 * PEC on every feature page reads as a clean, happy-path checklist:
 *   1. active + manual  — click the checkbox to mark complete
 *   2. active + system  — grey ring, Manage button
 *   3. active + system  — grey ring, Manage button
 *
 * To demo blocked / error variants, override the `state` field on a
 * per-step basis or supply a full `feature.steps` array on the
 * feature record.
 */
const SAMPLE_STEPS = [
    {
        id: 'step-record-types',
        type: 'manual',
        state: 'active',
        title: 'Configure record types',
        description:
            'Set up the record types this feature uses so the right layouts and picklists appear for each team. Check the box when this is done — we can\u2019t detect it automatically.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
        primaryActionLabel: 'Manage',
        primaryActionHref: '#',
        insightMessage: 'Progress Insights',
    },
    {
        id: 'step-sharing-rules',
        state: 'active',
        title: 'Set up sharing rules',
        description:
            'Grant the right groups access to the records this feature manages before you turn it on.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
        primaryActionLabel: 'Manage',
        primaryActionHref: '#',
    },
    {
        id: 'step-field-level-security',
        state: 'active',
        title: 'Enable field-level security',
        description:
            'Make the fields this feature reads and writes visible on user profiles.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
        primaryActionLabel: 'Manage',
        primaryActionHref: '#',
    },
];

/**
 * Resolve the general Steps array for a feature (used inside PEC,
 * Required, and Advanced Functionality sections — never inside the
 * Turn On section). Falls back to the shared sample so every feature
 * page renders a populated PEC section without each record having
 * to opt in.
 */
export function getFeatureSteps(feature) {
    if (feature && Array.isArray(feature.steps)) {
        return feature.steps;
    }
    return SAMPLE_STEPS;
}

/**
 * Sample automation steps nested inside the "Turn on Voice Recorders"
 * step in the Required section. Each sub-step is one of the three
 * dialer integrations a voice-recorder-capable org can choose from,
 * with an info tooltip explaining what the integration enables. Same
 * shape as SAMPLE_TURN_ON_STEPS (see the Automation Step atom in
 * sfg/automationStep) so the nested list renders as a proper
 * connected timeline.
 */
const SAMPLE_VOICE_RECORDER_NESTED = [
    {
        id: 'nested-aircall',
        state: 'not-started',
        title: 'Turn on Aircall, Amazon Connect, Dialpad, or RingCentral',
        href: '#',
        external: true,
        tooltip:
            'Enable a supported cloud telephony provider so ECI can access call audio.',
    },
    {
        id: 'nested-sales-dialer',
        state: 'not-started',
        title: 'Turn on Sales Dialer',
        href: '#',
        external: true,
        tooltip: 'Use the built-in Sales Dialer as the recording source.',
    },
    {
        id: 'nested-service-cloud-voice',
        state: 'not-started',
        title: 'Turn on Service Cloud Voice',
        href: '#',
        external: true,
        tooltip: 'Use Service Cloud Voice as the recording source.',
    },
];

/**
 * Sample Required-Steps stack — projected into the Required section's
 * body slot on every feature page. Mirrors Figma node 22239-95722 so
 * the on-screen layout matches the reference at a glance:
 *
 *   1. Turn on ECI                 — system state=complete, toggle On,
 *                                    description + learn-more
 *   2. Turn on Voice Recorders     — system state=active, toggle Off,
 *                                    description + learn-more, WITH
 *                                    three nested automation steps
 *                                    projected via the body slot
 *   3. Manage User Access          — system state=active, Manage
 *                                    button, description + learn-more
 *
 * The presence of `nestedSteps` on step 2 is a hint to the feature
 * page template — it renders <sfg-automation-steps> in that step's
 * body slot when the array is populated. Steps without nestedSteps
 * render with an empty body (which sfg-step hides so no phantom gap
 * is introduced between stacked steps).
 */
const SAMPLE_REQUIRED_STEPS = [
    {
        id: 'req-turn-on-eci',
        type: 'system',
        state: 'complete',
        actionType: 'toggle',
        toggleOn: true,
        title: 'Turn on ECI',
        description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
    },
    {
        id: 'req-turn-on-voice-recorders',
        type: 'system',
        state: 'active',
        actionType: 'toggle',
        toggleOn: false,
        title: 'Turn on Voice Recorders',
        description: 'Voice recorders allow ECI to analyze call recordings.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
        nestedSteps: SAMPLE_VOICE_RECORDER_NESTED,
    },
    {
        id: 'req-manage-user-access',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Manage User Access',
        description: 'Manage ECI permissions for all managers and users.',
        primaryActionLabel: 'Manage',
        primaryActionHref: '#',
    },
];

/**
 * Resolve the Required-section Steps array for a feature. Falls back
 * to the shared sample so every feature page renders a populated
 * Required section that mirrors Figma 22239-95722 without each record
 * having to opt in. Consumers can override via `feature.requiredSteps`.
 */
export function getFeatureRequiredSteps(feature) {
    if (feature && Array.isArray(feature.requiredSteps)) {
        return feature.requiredSteps;
    }
    return SAMPLE_REQUIRED_STEPS;
}

/**
 * Sample Advanced-Functionality Steps — projected into the Advanced
 * section's body slot on every feature page. Everything here is
 * optional (the section already carries the "Optional" pill in its
 * header), so the step content leans into nice-to-have integrations
 * and settings. Mixes toggle and button actions plus one Limited
 * Access pill so the section demoes multiple sfg-step variants:
 *
 *   1. Enable advanced analytics reporting — toggle Off (opt-in)
 *   2. Configure custom API integrations   — Manage button,
 *                                            Limited Access pill
 *   3. Set up webhook notifications        — Manage button
 */
const SAMPLE_ADVANCED_STEPS = [
    {
        id: 'adv-analytics',
        type: 'system',
        state: 'active',
        actionType: 'toggle',
        toggleOn: false,
        title: 'Enable advanced analytics reporting',
        description:
            'Turn on detailed usage analytics so admins can see how the feature is being adopted across teams.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
    },
    {
        id: 'adv-custom-integrations',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Configure custom API integrations',
        description:
            'Connect this feature to your existing tooling via custom REST or GraphQL endpoints.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
        primaryActionLabel: 'Manage',
        primaryActionHref: '#',
        showLimitedAccessBadge: true,
    },
    {
        id: 'adv-webhooks',
        type: 'system',
        state: 'active',
        actionType: 'button',
        title: 'Set up webhook notifications',
        description:
            'Push real-time events to your own systems whenever key actions happen inside this feature.',
        learnMoreLabel: 'Learn More in Help',
        learnMoreHref: '#',
        learnMoreExternal: true,
        primaryActionLabel: 'Manage',
        primaryActionHref: '#',
    },
];

/**
 * Resolve the Advanced-Functionality Steps array for a feature.
 * Falls back to the shared sample so every feature page renders a
 * populated Advanced section without each record having to opt in.
 * Consumers can override via `feature.advancedSteps`.
 */
export function getFeatureAdvancedSteps(feature) {
    if (feature && Array.isArray(feature.advancedSteps)) {
        return feature.advancedSteps;
    }
    return SAMPLE_ADVANCED_STEPS;
}

/**
 * Resolve the resources array for a feature. Falls back to the
 * shared default when the feature record omits `resources`, so
 * every feature page renders the Resources card without each
 * record having to opt in.
 */
export function getFeatureResources(feature) {
    if (feature && Array.isArray(feature.resources)) {
        return feature.resources;
    }
    return SAMPLE_RESOURCES;
}

/**
 * Map card state → Purchase Options accordion type.
 *
 *   'upsell' → 'purchase'   User doesn't own the feature → show the
 *                           3-tier Purchase pricing cards.
 *   otherwise → 'upgrade'   User already has some form of access →
 *                           show the single-row Upgrade promo.
 */
export function getPurchaseType(cardState) {
    return cardState === 'upsell' ? 'purchase' : 'upgrade';
}

/**
 * Resolve the Purchase Options tier list for a feature (used when
 * type === 'purchase'). Falls back to the shared sample when the
 * feature record omits `purchaseTiers`.
 */
export function getFeaturePurchaseTiers(feature) {
    if (feature && Array.isArray(feature.purchaseTiers)) {
        return feature.purchaseTiers;
    }
    return SAMPLE_PURCHASE_TIERS;
}

/**
 * Resolve the Benefits array for a feature. Falls back to the
 * shared default when the feature record omits `benefits`, so every
 * feature page renders the Benefits section without each record
 * having to opt in.
 */
export function getFeatureBenefits(feature) {
    if (feature && Array.isArray(feature.benefits)) {
        return feature.benefits;
    }
    return SAMPLE_BENEFITS;
}

/**
 * Resolve the Upgrade block for a feature (used when type ===
 * 'upgrade'). Interpolates `{featureTitle}` in the title so the
 * shared sample reads correctly for any feature — e.g. "Einstein
 * Conversation Insights (Full Version)" — without per-feature
 * boilerplate. Consumers can still fully override by supplying
 * `upgradeInfo` on the feature record.
 */
export function getFeatureUpgradeInfo(feature) {
    const base =
        feature && feature.upgradeInfo
            ? feature.upgradeInfo
            : SAMPLE_UPGRADE_INFO;
    const title = base.title || '';
    return {
        ...base,
        title: title.replace('{featureTitle}', (feature && feature.title) || ''),
    };
}

/* --- In-session card-state overrides --------------------------------------
 *
 * The FEATURES array above is the *authored* baseline; a prototype user
 * flipping a switch on the feature page (e.g. clicking "Get Started" on a
 * not-started feature to move it into in-progress) needs that change to
 * ride along with them for the rest of the session — otherwise the
 * Salesforce Go landing would still show "Not Started" the moment they
 * navigate back, and a page refresh would revert everything.
 *
 * The overlay is per-tab (sessionStorage), keyed by featureId, and stores
 * only the fields the user can drive from the UI (currently `state`; the
 * shape leaves room for more per-feature overrides later without another
 * migration). Every public feature-reader below (`getFeature`, `getFeatures`,
 * `getFeaturesInSection`, and transitively `getFeaturesBySection`) runs
 * results through `applyOverride` so all consumers see the same view.
 *
 * The in-memory `_overridesShadow` doubles as a fast-path read and as the
 * fallback when sessionStorage isn't available (SSR, privacy mode).
 */

const OVERRIDE_STORAGE_KEY = 'sfg.featureOverrides.v1';

let _overridesShadow = null;

function _canUseSessionStorage() {
    try {
        return typeof sessionStorage !== 'undefined' && sessionStorage !== null;
    } catch (_) {
        return false;
    }
}

function _readOverrides() {
    if (_overridesShadow) return _overridesShadow;
    if (!_canUseSessionStorage()) {
        _overridesShadow = {};
        return _overridesShadow;
    }
    try {
        const raw = sessionStorage.getItem(OVERRIDE_STORAGE_KEY);
        _overridesShadow = raw ? JSON.parse(raw) : {};
    } catch (_) {
        _overridesShadow = {};
    }
    return _overridesShadow;
}

function _writeOverrides(next) {
    _overridesShadow = next || {};
    if (!_canUseSessionStorage()) return;
    try {
        sessionStorage.setItem(
            OVERRIDE_STORAGE_KEY,
            JSON.stringify(_overridesShadow),
        );
    } catch (_) {
        // non-fatal — in-memory shadow still serves reads this session
    }
}

function applyOverride(feature) {
    if (!feature) return feature;
    const overrides = _readOverrides();
    const ov = overrides[feature.id];
    if (!ov) return feature;
    return { ...feature, ...ov };
}

/**
 * Persist a card-state change for a single feature. Every subsequent
 * read via getFeature / getFeatures / getFeaturesInSection returns the
 * new state, so a state flip on the feature page is instantly visible
 * on the Salesforce Go landing when the user navigates back.
 *
 * Pass `null` (or an unknown state) to unset the override for that
 * feature so it falls back to its authored baseline.
 *
 * REPLACE semantics — the write drops any other fields previously held
 * in the override (e.g. `turnOnActivated`). That's deliberate: a state
 * change is a lifecycle transition, so we want a clean slate rather
 * than sub-flags leaking across phases. For narrow, mergeable patches
 * use setFeatureOverride below.
 */
export function setFeatureCardState(featureId, state) {
    if (!featureId) return;
    const overrides = { ..._readOverrides() };
    if (!state) {
        delete overrides[featureId];
    } else {
        overrides[featureId] = { state };
    }
    _writeOverrides(overrides);
}

/**
 * Merge an arbitrary patch into a feature's override record.
 *
 * Unlike setFeatureCardState (which replaces), this keeps whatever else
 * is already in the override and layers new fields on top. Use it for
 * sub-lifecycle flags that ride alongside the base state — e.g.
 * `turnOnActivated: true` for in-progress features once the user has
 * hit the Turn On CTA.
 *
 * Every field written here becomes a real property on the objects
 * returned by getFeature / getFeatures / getFeaturesInSection (see
 * applyOverride), so consumers can read them like any other feature
 * field.
 */
export function setFeatureOverride(featureId, patch) {
    if (!featureId || !patch || typeof patch !== 'object') return;
    const overrides = { ..._readOverrides() };
    overrides[featureId] = { ...(overrides[featureId] || {}), ...patch };
    _writeOverrides(overrides);
}

/** Wipe every override — used by tests and a future "reset prototype" hook. */
export function clearFeatureCardStateOverrides() {
    _writeOverrides({});
}

export function getFeatures() {
    return FEATURES.map((f) => applyOverride({ ...f }));
}

export function getFeature(id) {
    if (!id) return undefined;
    const base = FEATURES.find((f) => f.id === id);
    return base ? applyOverride({ ...base }) : undefined;
}

export function getSections() {
    return SECTIONS.map((s) => ({ ...s }));
}

export function getSection(id) {
    if (!id) return undefined;
    return SECTIONS.find((s) => s.id === id);
}

export function getFeaturesInSection(sectionId) {
    if (!sectionId) return [];
    return FEATURES.filter((f) => f.section === sectionId).map((f) =>
        applyOverride({ ...f }),
    );
}

/**
 * Ordered list of sections with their contained features. Skips any section
 * that has zero features — the landing shouldn't render an empty divider.
 * Sections appear in the order declared in SECTIONS.
 *
 * @returns {Array<{ section: {id,label,count}, features: Feature[] }>}
 */
export function getFeaturesBySection() {
    return SECTIONS
        .map((section) => {
            const features = getFeaturesInSection(section.id);
            return {
                section: { ...section, count: features.length },
                features,
            };
        })
        .filter((group) => group.features.length > 0);
}

/**
 * Resolve the breadcrumb crumb shown between "Salesforce Go" and the
 * feature title on the feature-page header. Uses the section label as the
 * one source of truth; falls back to a generic placeholder for features
 * that haven't been assigned to a section.
 */
export function getFeatureSectionLabel(feature) {
    if (!feature) return 'Feature Set Name (JTBD)';
    const section = getSection(feature.section);
    return section ? section.label : 'Feature Set Name (JTBD)';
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
