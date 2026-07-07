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
    {
        id: 'einstein-activity-capture',
        cloud: 'sales',
        section: 'get-started-with-agentforce',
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
            { id: 'configure', label: 'Manage Configuration' },
        ],
        resources: SAMPLE_RESOURCES,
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

export function getFeatures() {
    return FEATURES.map((f) => ({ ...f }));
}

export function getFeature(id) {
    if (!id) return undefined;
    return FEATURES.find((f) => f.id === id);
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
    return FEATURES.filter((f) => f.section === sectionId).map((f) => ({ ...f }));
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
