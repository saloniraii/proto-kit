/**
 * Single source of truth for "apps" — a layer above routes.
 *
 * Each app declares:
 *   id          - Stable identifier used in storage and events
 *   label       - Display name shown in the App Launcher (waffle)
 *   variant     - Navigation layout: "standard" (tabs), "console" (object switcher),
 *                 or "suite" (Starter/Pro/Freemium Suite chrome)
 *   shell       - Chrome to render: "horizontal" (existing globalNavigation bar)
 *                 or "vertical" (canonical Suite left-rail, see chrome/verticalNav)
 *   pathPrefix  - URL prefix that scopes the app's routes (e.g. /app, /console)
 *   defaultPath - Where to land when the app is opened from the App Launcher
 *   edition     - "full" | "starter" | "prosuite" | "freemium". Drives gating
 *                 via build/editionGates.js. "full" = no gating (sandbox apps).
 *   brandColor  - Accent-color key: "slds-brand" for Standard/Console,
 *                 "cloud-blue" for the Suite editions (maps to
 *                 --slds-g-color-palette-cloud-blue-* hooks in teaser/upgrade UI).
 *   description - One-paragraph summary shown on the App Launcher card.
 *   icon        - SLDS icon token used by the App Launcher card.
 *   pages       - Ordered list of navPage ids (from routes.config.js) the app
 *                 surfaces in its primary navigation. Pages can be shared
 *                 across multiple apps.
 *
 * Routes themselves stay in routes.config.js with logical (un-prefixed) paths;
 * the router strips/prepends the active app's prefix on the way in/out.
 */

export const APP_STORAGE_KEY = 'shell-current-app';

export const apps = [
  {
    id: 'standard',
    label: 'Standard App',
    variant: 'standard',
    shell: 'horizontal',
    pathPrefix: '/app',
    defaultPath: '/app',
    edition: 'full',
    brandColor: 'slds-brand',
    icon: 'standard:home',
    description:
      'The default developer/gallery app. Showcases Lightning Base Components, icons, and routing primitives.',
    pages: ['home', 'icons', 'user', 'contacts', 'accounts', 'leads', 'opportunities', 'cases', 'reports', 'dashboards', 'quotes', 'gateGallery'],
  },
  {
    id: 'sales',
    label: 'Sales',
    variant: 'standard',
    shell: 'horizontal',
    pathPrefix: '/sales',
    defaultPath: '/sales',
    edition: 'full',
    brandColor: 'slds-brand',
    icon: 'standard:opportunity',
    description:
      'App shell for sales cloud experiences to vibe into. Standard horizontal nav with leads, opportunities, accounts, and contacts.',
    pages: ['home', 'leads', 'opportunities', 'accounts', 'contacts', 'reports', 'dashboards', 'user'],
  },
  {
    id: 'console',
    label: 'Console App',
    variant: 'console',
    shell: 'horizontal',
    pathPrefix: '/console',
    defaultPath: '/console/contacts',
    edition: 'full',
    brandColor: 'slds-brand',
    icon: 'standard:service_console',
    description:
      'Workspace-style app with the Console object switcher. Optimised for handling multiple records on one screen.',
    pages: ['contacts', 'user'],
  },
  {
    id: 'builder',
    label: 'Builder',
    variant: 'builder',
    shell: 'builder',
    pathPrefix: '/builder',
    // Distinct logical sub-path: routes are matched AFTER the app prefix is
    // stripped, so a bare '/builder' would strip to '/' and collide with the
    // home route. '/builder/canvas' strips to '/canvas' and resolves uniquely.
    defaultPath: '/builder/canvas',
    edition: 'full',
    brandColor: 'slds-brand',
    icon: 'utility:builder',
    description:
      'Standalone builder surface: a chrome-less canvas for composing layouts. No global nav or docked panels.',
    pages: [],
  },
  {
    id: 'starter',
    label: 'Starter Suite',
    variant: 'suite',
    shell: 'vertical',
    pathPrefix: '/starter',
    defaultPath: '/starter',
    edition: 'starter',
    brandColor: 'cloud-blue',
    icon: 'standard:opportunity',
    description:
      'For Starter orgs: manage your sales process with accounts, leads, opportunities, and more. Left-rail navigation, Home, and Spotlight.',
    pages: [
      'home',
      'contacts',
      'accounts',
      'leads',
      'cases',
      'marketing',
      'commerce',
      'user',
    ],
  },
  {
    id: 'prosuite',
    label: 'Pro Suite',
    variant: 'suite',
    shell: 'vertical',
    pathPrefix: '/prosuite',
    defaultPath: '/prosuite',
    edition: 'prosuite',
    brandColor: 'cloud-blue',
    icon: 'standard:service_contract',
    description:
      'All of Starter plus the Service Console, incidents, macros, omni-channel routing, and the full Pro Suite feature set.',
    pages: [
      'home',
      'contacts',
      'accounts',
      'leads',
      'cases',
      'marketing',
      'commerce',
      'user',
    ],
  },
  {
    id: 'freemium',
    label: 'Freemium',
    variant: 'suite',
    shell: 'vertical',
    pathPrefix: '/freemium',
    defaultPath: '/freemium',
    edition: 'freemium',
    brandColor: 'cloud-blue',
    icon: 'standard:education',
    description:
      'The free edition. A subset of Starter with golden-lock teasers on paid features. Explore, then upgrade to Pro Suite.',
    pages: [
      'home',
      'contacts',
      'accounts',
      'cases',
      'marketing',
      'commerce',
      'user',
    ],
  },
  {
    id: 'digital-wallet',
    label: 'Digital Wallet',
    variant: 'standard',
    shell: 'horizontal',
    pathPrefix: '/dw',
    defaultPath: '/dw/cards',
    edition: 'full',
    brandColor: 'slds-brand',
    icon: 'utility:credit_card',
    description:
      'Manage your consumption-based Salesforce products: Flex Credits, agent tokens, and pay-per-use SKUs.',
    pages: [
      'consumptionCards',
      'consumptionAnalytics',
      'consumptionTags',
      'licenseUtilization',
    ],
  },
];

export const DEFAULT_APP_ID = 'standard';

export function getAppById(id) {
  return apps.find((a) => a.id === id) ?? null;
}

/**
 * Find which app owns a logical path by longest matching prefix.
 * Returns null if no app prefix matches (e.g. bare "/").
 */
export function getAppForPath(logicalPath) {
  if (!logicalPath) return null;
  const sorted = [...apps].sort(
    (a, b) => b.pathPrefix.length - a.pathPrefix.length
  );
  for (const app of sorted) {
    if (
      logicalPath === app.pathPrefix ||
      logicalPath.startsWith(`${app.pathPrefix}/`)
    ) {
      return app;
    }
  }
  return null;
}

/** Strip an app's prefix off a logical path. Returns "/" for the bare prefix. */
export function stripAppPrefix(logicalPath, app) {
  if (!app) return logicalPath;
  if (logicalPath === app.pathPrefix) return '/';
  if (logicalPath.startsWith(`${app.pathPrefix}/`)) {
    return logicalPath.slice(app.pathPrefix.length);
  }
  return logicalPath;
}

/** Prepend an app's prefix to a logical path. "/" becomes the bare prefix. */
export function withAppPrefix(logicalPath, app) {
  if (!app) return logicalPath;
  if (logicalPath === '/' || !logicalPath) return app.pathPrefix;
  return `${app.pathPrefix}${logicalPath}`;
}

/** Last-used app id from localStorage, or DEFAULT_APP_ID. */
export function getPersistedAppId() {
  try {
    const stored = localStorage.getItem(APP_STORAGE_KEY);
    return stored && getAppById(stored) ? stored : DEFAULT_APP_ID;
  } catch {
    return DEFAULT_APP_ID;
  }
}

export function persistAppId(id) {
  try {
    localStorage.setItem(APP_STORAGE_KEY, id);
  } catch {
    /* storage unavailable; non-fatal */
  }
}
