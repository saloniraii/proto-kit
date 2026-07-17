/**
 * Single source of truth for app routes.
 * Consumed by router.js (matching, titles) and app (nav maps, nav items).
 *
 * Fields:
 *   path         - URL pattern (use :param for dynamic segments). Logical, no app prefix.
 *   component    - LWC component name (must be registered in app.js ROUTE_COMPONENTS)
 *   title        - Document title (string or (params) => string)
 *   navPage      - Id for nav active state and navigate({ page }) (omit to hide from nav)
 *   navLabel     - Label shown in nav bar and in the Console object switcher
 *   navPath      - Optional; for dynamic routes, path used in nav links (e.g. /users/42)
 *   navIcon      - SLDS icon token used by the Suite vertical rail (chrome-vertical-nav)
 *                  and the App Launcher "All Items" list. Required for any route
 *                  with navPage so it can render on the Suite rail.
 *   navHighlight - Optional; nav page id to highlight when this route is active (for child routes that don't create a tab)
 *   navDescription - Optional short phrase shown in the App Launcher "All Items" section.
 */

export const routes = [
  {
    path: '/',
    component: 'page-home',
    title: 'Home',
    navPage: 'home',
    navLabel: 'Home',
    navIcon: 'utility:home',
    navDescription: 'Review your day with dashboards and productive actions.',
  },
  {
    path: '/icons',
    component: 'page-icon-test',
    title: 'Icons',
    navPage: 'icons',
    navLabel: 'Icons',
    navIcon: 'utility:apps',
    navDescription: 'Reference gallery of SLDS icons.',
  },
  {
    // Chrome-less builder surface. Intentionally NO navPage/navLabel/navIcon:
    // the builder must not appear in any other app's nav.
    // Logical path is '/canvas' (matched after the '/builder' app prefix is
    // stripped); the full URL is '/builder/canvas'. A bare '/builder' would
    // strip to '/' and collide with the home route.
    path: '/canvas',
    component: 'page-builder',
    title: 'Builder',
  },
  {
    path: '/users/:id',
    component: 'page-user',
    title: (params) => `User ${params.id}`,
    navPage: 'user',
    navLabel: 'Your Account',
    navPath: '/users/42',
    navIcon: 'cloud:your_account',
    navDescription: 'Dynamic-route example with path params.',
  },
  {
    path: '/users/:id/nbf',
    component: 'page-nbf-select-edition',
    title: 'Select Edition',
    navHighlight: 'user',
  },
  {
    path: '/users/:id/nbf/payment',
    component: 'page-nbf-payment',
    title: 'Enter Payment Info',
    navHighlight: 'user',
  },
  {
    path: '/users/:id/nbf/review',
    component: 'page-nbf-review',
    title: 'Review Order',
    navHighlight: 'user',
  },
  {
    path: '/users/:id/nbf/confirmation',
    component: 'page-nbf-confirmation',
    title: 'Order Confirmed',
    navHighlight: 'user',
  },
  {
    path: '/contacts',
    component: 'page-contacts',
    title: 'Contacts',
    navPage: 'contacts',
    navLabel: 'Contacts',
    navIcon: 'utility:groups',
    navDescription: 'Store details about individual people associated with accounts.',
  },
  {
    path: '/contacts/:id',
    component: 'page-contact-detail',
    title: (params) => `Contact ${params.id}`,
    navHighlight: 'contacts',
  },
  {
    path: '/gate-gallery',
    component: 'page-gate-gallery',
    title: 'Gate Gallery',
    navPage: 'gateGallery',
    navLabel: 'Gate Gallery',
    navIcon: 'utility:lock',
    navDescription: 'Dev-only: showcase of every Phase C gating primitive.',
  },
  {
    path: '/accounts',
    component: 'page-accounts',
    title: 'Accounts',
    navPage: 'accounts',
    navLabel: 'Accounts',
    navIcon: 'utility:company',
    navDescription: 'Store information about companies and people you do business with.',
  },
  {
    path: '/accounts/:id',
    component: 'page-account-detail',
    title: (params) => `Account ${params.id}`,
    navHighlight: 'accounts',
  },
  {
    path: '/leads',
    component: 'page-leads',
    title: 'Leads',
    navPage: 'leads',
    navLabel: 'Leads',
    navIcon: 'cloud:sales',
    navDescription: 'Track prospects that have not yet been qualified.',
  },
  {
    path: '/leads/:id',
    component: 'page-lead-detail',
    title: (params) => `Lead ${params.id}`,
    navHighlight: 'leads',
  },
  {
    path: '/opportunities',
    component: 'page-opportunities',
    title: 'Opportunities',
    navPage: 'opportunities',
    navLabel: 'Opportunities',
    navIcon: 'utility:opportunity',
    navDescription: 'Manage your sales pipeline and track deals through each stage.',
  },
  {
    path: '/opportunities/:id',
    component: 'page-opportunity-detail',
    title: (params) => `Opportunity ${params.id}`,
    navHighlight: 'opportunities',
  },
  {
    path: '/cases',
    component: 'page-cases',
    title: 'Cases',
    navPage: 'cases',
    navLabel: 'Service',
    navIcon: 'cloud:service',
    navDescription: 'Customer service issues, incidents, and inquiries.',
  },
  {
    path: '/cases/:id',
    component: 'page-case-detail',
    title: (params) => `Case ${params.id}`,
    navHighlight: 'cases',
  },
  {
    path: '/reports',
    component: 'page-reports',
    title: 'Reports',
    navPage: 'reports',
    navLabel: 'Reports',
    navIcon: 'utility:metrics',
    navDescription: 'Analyze business data with reports and charts.',
  },
  {
    path: '/dashboards',
    component: 'page-dashboards',
    title: 'Dashboards',
    navPage: 'dashboards',
    navLabel: 'Dashboards',
    navIcon: 'utility:chart',
    navDescription: 'View key metrics at a glance in dashboards.',
  },
  {
    path: '/quotes',
    component: 'page-quotes',
    title: 'Quotes',
    navPage: 'quotes',
    navLabel: 'Quotes',
    navIcon: 'utility:quote',
    navDescription: 'Generate and manage professional quotes for opportunities.',
  },
  {
    path: '/freeQuote',
    component: 'page-free-quote',
    title: 'Quotes',
    navHighlight: 'quotes',
  },
  {
    path: '/marketing',
    component: 'page-marketing',
    title: 'Marketing',
    navPage: 'marketing',
    navLabel: 'Marketing',
    navIcon: 'cloud:marketing',
    navDescription: 'Activate marketing features to segment audiences, track campaigns, and more.',
  },
  {
    path: '/commerce',
    component: 'page-commerce',
    title: 'Commerce',
    navPage: 'commerce',
    navLabel: 'Commerce',
    navIcon: 'utility:cart',
    navDescription: 'Create storefronts, generate payment links, and manage your sales.',
  },
  {
    path: '/cards',
    component: 'page-digital-wallet',
    title: 'Consumption Cards',
    navPage: 'consumptionCards',
    navLabel: 'Consumption Cards',
    navIcon: 'utility:credit_card',
    navDescription: 'Manage Flex Credits and other consumption-based products on your account.',
  },
  {
    path: '/analytics',
    component: 'page-digital-wallet',
    title: 'Consumption Analytics',
    navPage: 'consumptionAnalytics',
    navLabel: 'Consumption Analytics',
    navIcon: 'utility:metrics',
    navDescription: 'Trends and insights across your consumption usage.',
  },
  {
    path: '/tags',
    component: 'page-digital-wallet',
    title: 'Consumption Tags',
    navPage: 'consumptionTags',
    navLabel: 'Consumption Tags',
    navIcon: 'utility:tags',
    navDescription: 'Tag and group consumption activity for reporting.',
  },
  {
    path: '/utilization',
    component: 'page-digital-wallet',
    title: 'License Utilization',
    navPage: 'licenseUtilization',
    navLabel: 'License Utilization',
    navIcon: 'utility:percent',
    navDescription: 'Track license usage against your purchased entitlements.',
  },
];
