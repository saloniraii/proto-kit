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
    navLabel: 'User',
    navPath: '/users/42',
    navIcon: 'utility:user',
    navDescription: 'Dynamic-route example with path params.',
  },
  {
    path: '/contacts',
    component: 'page-contacts',
    title: 'Contacts',
    navPage: 'contacts',
    navLabel: 'Contacts',
    navIcon: 'utility:people',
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
];
