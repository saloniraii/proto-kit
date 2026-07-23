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
    path: '/sales-command-center',
    component: 'page-sales-command-center',
    title: 'Sales Command Center',
    navPage: 'salesCommandCenter',
    navLabel: 'Sales Command Center',
    navIcon: 'utility:einstein',
    navDescription: 'Daily KPIs and top actions for your sales day.',
  },
  {
    path: '/guided-config',
    component: 'page-guided-config',
    title: 'Agent Home',
    navPage: 'guidedConfig',
    navLabel: 'Agent Home',
    navIcon: 'utility:einstein',
    navDescription: 'Guided config for Agentforce: agents, permissions, knowledge, channels.',
  },
  {
    path: '/agent-config',
    component: 'page-agent-config',
    title: 'Agent Configuration',
    navPage: 'agentConfig',
    navLabel: 'Agent Configuration',
    navIcon: 'utility:setup',
    navDescription: 'Step-through configuration wizard for the Buyer Engagement Agent.',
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
];
