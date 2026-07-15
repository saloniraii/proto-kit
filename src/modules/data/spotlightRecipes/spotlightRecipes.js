/**
 * Per-edition Spotlight recipe data. Mirrors the shape of the production
 * runtime_sales_easy/spotlightLibrary payload (see
 * core/ui-easy-components/modules/runtime_sales_easy/spotlightLibrary/)
 * — each recipe has a recipeId, tags, icon, title, description, and an
 * action descriptor (url / navigation / walkthrough / upgrade).
 *
 * Returned by getRecipesForEdition(edition) — feeds spotlightInternal
 * on the home page and spotlightLibrary on its full page.
 */

const TAG = {
    SALES: 'Sales',
    SERVICE: 'Service',
    MARKETING: 'Marketing',
    COMMERCE: 'Commerce',
    GENERAL: 'General',
};

const STARTER_RECIPES = [
    {
        recipeId: 'import-contacts',
        tags: [TAG.SALES],
        icon: 'standard:education',
        title: 'Import your first 100 contacts',
        description: 'Bring in your existing pipeline with the Import Wizard. Map CSV columns to Account, Contact, and Lead fields.',
        action: { type: 'navigation', path: '/contacts' },
    },
    {
        recipeId: 'set-deal-stages',
        tags: [TAG.SALES],
        icon: 'standard:opportunity',
        title: 'Define your sales pipeline stages',
        description: 'Match the stages to the way your team actually sells. Takes about 5 minutes.',
        action: { type: 'navigation', path: '/opportunities' },
    },
    {
        recipeId: 'eac-inbox-connect',
        tags: [TAG.SALES],
        icon: 'standard:email',
        title: 'Connect Einstein Activity Capture',
        description: 'Sync your inbox and calendar with Salesforce so every email and event lands on the right record.',
        action: { type: 'walkthrough', step: 'eac' },
    },
    {
        recipeId: 'invite-team',
        tags: [TAG.GENERAL],
        icon: 'standard:user',
        title: 'Invite up to 10 teammates',
        description: 'Your Starter Suite plan includes 10 seats. Bring your reps in so everyone shares the same pipeline view.',
        action: { type: 'walkthrough', step: 'invite' },
    },
    {
        recipeId: 'first-forecast',
        tags: [TAG.SALES],
        icon: 'standard:forecasts',
        title: 'Set up Collaborative Forecasting',
        description: 'Roll up your team\'s pipeline into a weekly forecast. See commit, best case, and pipeline in one view.',
        action: { type: 'navigation', path: '/opportunities' },
    },
    {
        recipeId: 'case-setup',
        tags: [TAG.SERVICE],
        icon: 'standard:case',
        title: 'Start handling cases',
        description: 'Open a case from a contact record, route it to the right rep, and close it with Macros.',
        action: { type: 'navigation', path: '/cases' },
    },
];

const PROSUITE_RECIPES = [
    ...STARTER_RECIPES.map((r) => ({ ...r, recipeId: r.recipeId })),
    {
        recipeId: 'service-console',
        tags: [TAG.SERVICE],
        icon: 'standard:service_contract',
        title: 'Activate the Service Console',
        description: 'Give your agents a workspace-style layout: multiple cases on one screen, omni-channel routing, macros.',
        action: { type: 'walkthrough', step: 'service-console' },
    },
    {
        recipeId: 'eci-setup',
        tags: [TAG.SALES],
        icon: 'standard:call',
        title: 'Turn on Einstein Conversation Insights',
        description: 'Automatic call transcripts, keyword highlights, and next-step recommendations for every sales call.',
        action: { type: 'walkthrough', step: 'eci' },
    },
    {
        recipeId: 'campaign-first',
        tags: [TAG.MARKETING],
        icon: 'standard:campaign',
        title: 'Build your first campaign',
        description: 'Segment audiences, draft an email with Email Builder Lite, and track engagement alongside your pipeline.',
        action: { type: 'navigation', path: '/marketing' },
    },
    {
        recipeId: 'invite-team-pro',
        tags: [TAG.GENERAL],
        icon: 'standard:user',
        title: 'Invite up to 50 teammates',
        description: 'Pro Suite includes 50 seats. Expand your team and customize role-based permissions.',
        action: { type: 'walkthrough', step: 'invite' },
    },
    {
        recipeId: 'macros-setup',
        tags: [TAG.SERVICE],
        icon: 'standard:macros',
        title: 'Automate agent work with Macros',
        description: 'Macros turn multi-step case workflows into one-click actions. Start with the pre-built templates.',
        action: { type: 'walkthrough', step: 'macros' },
    },
];

const FREEMIUM_RECIPES = [
    {
        recipeId: 'first-contact',
        tags: [TAG.SALES],
        icon: 'standard:contact',
        title: 'Add your first contact',
        description: 'Every CRM starts with a contact. Add one manually or paste in a few to see how it feels.',
        action: { type: 'navigation', path: '/contacts' },
    },
    {
        recipeId: 'first-email',
        tags: [TAG.MARKETING],
        icon: 'standard:email',
        title: 'Send your first email',
        description: 'Use Email Builder Lite to compose and send a single message. Tracking and templates come with upgrade.',
        action: { type: 'walkthrough', step: 'email' },
    },
    {
        recipeId: 'try-quotes',
        tags: [TAG.SALES],
        icon: 'standard:quotes',
        title: 'Try Quotes (limit 1)',
        description: 'Generate a quote from an opportunity. Freemium lets you create one; upgrade to Pro for unlimited.',
        action: { type: 'navigation', path: '/freeQuote' },
    },
    {
        recipeId: 'slack-connect',
        tags: [TAG.GENERAL],
        icon: 'standard:service_crew',
        title: 'Connect Slack to your org',
        description: 'Bring your team chat into Salesforce. Mention records, share files, and sync updates automatically.',
        action: { type: 'walkthrough', step: 'slack' },
    },
    {
        recipeId: 'explore-marketing',
        tags: [TAG.MARKETING],
        icon: 'standard:marketing_actions',
        title: 'Explore Marketing',
        description: 'See what full Marketing looks like — campaigns, flows, CMS, audience segmentation.',
        action: { type: 'navigation', path: '/marketing' },
    },
    {
        recipeId: 'upgrade-nudge',
        tags: [TAG.GENERAL],
        icon: 'utility:diamond',
        title: 'Explore upgrades',
        description: 'Compare Freemium with Pro Suite and see every feature you\'d unlock. Takes 30 seconds.',
        action: { type: 'upgrade' },
    },
];

const BY_EDITION = {
    starter: STARTER_RECIPES,
    prosuite: PROSUITE_RECIPES,
    freemium: FREEMIUM_RECIPES,
    full: STARTER_RECIPES, // fallback — "full" demos the Starter recipe set
};

export function getRecipesForEdition(edition) {
    return [...(BY_EDITION[edition] || STARTER_RECIPES)];
}

export { TAG };
