/**
 * Edition gates — feature availability table + teaser data registry.
 *
 * Mirrors production patterns from core/ui-easy-components/modules/runtime_sales_easy/
 *   - FEATURES table: analog of the per-feature @salesforce/accessCheck imports
 *   - TEASER_DATA  : analog of UnlockExperienceTeaserData in unlockExperienceTeaserDataUtil.js
 *   - UPGRADE_PATHS: analog of runtime_online_sales/starterUpgrade's edition-compare table
 *
 * Gate states:
 *   'enabled'  — feature is fully available
 *   'locked'   — feature is unavailable; render teaser/lock instead of real content
 *   'fake-app' — app-level gate; render fakeApp instead of routing to real app page
 *   'limit-N'  — N records allowed, then gate (e.g. 'limit-1', 'limit-2')
 */

/**
 * Feature-level availability per edition.
 * Editions: 'full' | 'starter' | 'prosuite' | 'freemium'.
 * Hierarchy (upgrade ladder): freemium < starter < prosuite < full.
 */
export const FEATURES = {
    // Record-page-level gates
    relatedLists: { freemium: 'limited', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    quotes:       { freemium: 'limit-1', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    incidents:    { freemium: 'locked',  starter: 'locked',  prosuite: 'enabled', full: 'enabled' },
    macros:       { freemium: 'enabled', starter: 'locked',  prosuite: 'enabled', full: 'enabled' },
    salesCadences:{ freemium: 'locked',  starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    eacInbox:     { freemium: 'locked',  starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    peopleScoring:{ freemium: 'locked',  starter: 'locked',  prosuite: 'enabled', full: 'enabled' },
    brandStyles:  { freemium: 'locked',  starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    // App-level gates
    commerceApp:  { freemium: 'fake-app', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    marketingApp: { freemium: 'fake-app', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
    // Entitlement gates
    userSeats:    { freemium: 2, starter: 10, prosuite: 50, full: Infinity },
};

/**
 * Upgrade destinations per current edition.
 * Production SKUs: Starter 200003024, Pro Suite 200008681.
 */
export const UPGRADE_PATHS = {
    freemium: { name: 'Pro Suite',  sku: '200008681', label: 'Pro Suite Edition' },
    starter:  { name: 'Pro Suite',  sku: '200008681', label: 'Pro Suite Edition' },
    prosuite: { name: 'Enterprise', sku: 'EE',        label: 'Enterprise Edition' },
    full:     null,
};

/**
 * Teaser registry. Mirrors UnlockExperienceTeaserData in production.
 * Keyed by `${teaserId}:${teaserType}` where teaserType ∈ cardTeaser|buttonTeaser|popoverTeaser.
 *
 * Each entry maps to a `feature` key in FEATURES; the teaser is "available" (renders)
 * in editions where that feature is NOT 'enabled'. This replaces production's
 * per-edition `@salesforce/accessCheck` imports with a client-side lookup.
 */
export const TEASER_DATA = {
    'addUserTeaser:cardTeaser': {
        feature: 'userSeats',
        title: 'Add more users',
        description: 'You have reached the 2-user limit. Upgrade to Pro Suite to add up to 50 users.',
        badgeText: 'Limit Reached',
        icon: 'utility:diamond',
        buttonText: 'Explore Upgrades',
        buttonVariant: 'brand',
        hasIcon: true,
        action: { type: 'modal', modal: 'upgradeModal', params: { sku: '200008681' } },
    },
    'quotesTeaser:cardTeaser': {
        feature: 'quotes',
        title: 'Unlock Quotes',
        description: 'Close deals faster with professional quotes. Upgrade to Pro Suite to generate, send, and track unlimited quotes.',
        badgeText: 'Paid Feature',
        icon: 'utility:diamond',
        buttonText: 'Learn More',
        buttonVariant: 'base',
        hasIcon: false,
        action: { type: 'url', params: { url: '/freemium/freeQuote' } },
    },
    'addBrandStylesMktgHomeTeaser:popoverTeaser': {
        feature: 'brandStyles',
        title: 'Upgrade to get access to brand styles',
        description: 'Customize your emails with brand colors, fonts, and logos.',
        buttonText: 'Explore Upgrades',
        hasIcon: true,
        action: { type: 'modal', modal: 'upgradeModal' },
    },
    'addBrandStylesTeaserForEBL:popoverTeaser': {
        feature: 'brandStyles',
        title: 'Upgrade to customize brand styles',
        description: 'Bring your brand into every email you send.',
        buttonText: 'Explore Upgrades',
        hasIcon: true,
        action: { type: 'modal', modal: 'upgradeModal' },
    },
    'quotesTeaserUpgrade:buttonTeaser': {
        feature: 'quotes',
        buttonText: 'Upgrade Now',
        buttonVariant: 'brand',
        hasIcon: false,
        action: { type: 'modal', modal: 'upgradeModal' },
    },
    'quotesTeaserTakeATour:buttonTeaser': {
        feature: 'quotes',
        buttonText: 'Take A Tour',
        buttonVariant: 'brand-outline',
        icon: 'utility:tour',
        hasIcon: true,
        action: { type: 'modal', modal: 'quotesTourModal' },
    },
    'peopleScoringTeaser:cardTeaser': {
        feature: 'peopleScoring',
        title: 'Unlock People Scoring',
        description: 'Prioritize the leads most likely to convert with AI-powered scoring.',
        badgeText: 'Paid Feature',
        icon: 'utility:diamond',
        buttonText: 'Explore Upgrades',
        buttonVariant: 'brand',
        hasIcon: true,
        action: { type: 'modal', modal: 'upgradeModal' },
    },
    'salesCadencesTeaser:cardTeaser': {
        feature: 'salesCadences',
        title: 'Unlock Sales Cadences',
        description: 'Automate multi-step outreach with pre-built cadences that keep your reps on task.',
        badgeText: 'Paid Feature',
        icon: 'utility:diamond',
        buttonText: 'Explore Upgrades',
        buttonVariant: 'brand',
        hasIcon: true,
        action: { type: 'modal', modal: 'upgradeModal' },
    },
    'incidentsTeaser:cardTeaser': {
        feature: 'incidents',
        title: 'Unlock Incident Management',
        description: 'Track and resolve major service incidents across teams. Included with Pro Suite.',
        badgeText: 'Pro Suite',
        icon: 'utility:diamond',
        buttonText: 'Explore Upgrades',
        buttonVariant: 'brand',
        hasIcon: true,
        action: { type: 'modal', modal: 'upgradeModal' },
    },
};

/**
 * Returns the gate state for a feature in an edition.
 * @returns {'enabled' | 'locked' | 'fake-app' | 'limit-1' | 'limit-2' | number}
 */
export function gateFor(feature, edition) {
    const row = FEATURES[feature];
    if (!row) return 'enabled';
    const state = row[edition];
    return state ?? 'enabled';
}

/** Returns the upgrade destination for an edition, or null for 'full'. */
export function upgradeFor(edition) {
    return UPGRADE_PATHS[edition] ?? null;
}

/**
 * Looks up teaser data for a given `teaserId`, `teaserType`, and current `edition`.
 * Mirrors getUnlockExperienceTeaserInfo(teaserId, teaserType) in production.
 *
 * The teaser is available (`isAvailable: true`) when the underlying feature is
 * NOT 'enabled' in this edition. Otherwise returns { isAvailable: false } so
 * the consuming component can render its <slot/> fallback (the real content).
 */
export function getTeaserInfo(teaserId, teaserType, edition) {
    const key = `${teaserId}:${teaserType}`;
    const entry = TEASER_DATA[key];
    if (!entry) return { isAvailable: false };
    const state = gateFor(entry.feature, edition);
    if (state === 'enabled') return { isAvailable: false };
    return { isAvailable: true, state, ...entry };
}
