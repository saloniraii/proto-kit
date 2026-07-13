export const APP_STORAGE_KEY = 'shell-current-app';

export const apps = [
  { id: 'standard', label: 'Standard App', variant: 'standard', shell: 'horizontal', pathPrefix: '/app', defaultPath: '/app', edition: 'full', brandColor: 'slds-brand', icon: 'standard:home', description: 'The default developer/gallery app.', pages: ['home', 'icons', 'user', 'contacts', 'accounts', 'leads', 'opportunities', 'cases', 'reports', 'dashboards', 'quotes', 'gateGallery'] },
  { id: 'sales', label: 'Sales', variant: 'standard', shell: 'horizontal', pathPrefix: '/sales', defaultPath: '/sales', edition: 'full', brandColor: 'slds-brand', icon: 'standard:opportunity', description: 'Sales cloud experiences.', pages: ['home', 'leads', 'opportunities', 'accounts', 'contacts', 'reports', 'dashboards', 'user'] },
  { id: 'console', label: 'Console App', variant: 'console', shell: 'horizontal', pathPrefix: '/console', defaultPath: '/console/contacts', edition: 'full', brandColor: 'slds-brand', icon: 'standard:service_console', description: 'Workspace-style app with Console object switcher.', pages: ['contacts', 'user'] },
  { id: 'builder', label: 'Builder', variant: 'builder', shell: 'builder', pathPrefix: '/builder', defaultPath: '/builder/canvas', edition: 'full', brandColor: 'slds-brand', icon: 'utility:builder', description: 'Standalone builder surface.', pages: [] },
  { id: 'starter', label: 'Starter Suite', variant: 'suite', shell: 'vertical', pathPrefix: '/starter', defaultPath: '/starter', edition: 'starter', brandColor: 'cloud-blue', icon: 'standard:opportunity', description: 'Starter edition with left-rail navigation.', pages: ['home', 'contacts', 'accounts', 'leads', 'cases', 'marketing', 'commerce', 'user'] },
  { id: 'prosuite', label: 'Pro Suite', variant: 'suite', shell: 'vertical', pathPrefix: '/prosuite', defaultPath: '/prosuite', edition: 'prosuite', brandColor: 'cloud-blue', icon: 'standard:service_contract', description: 'All of Starter plus Pro Suite features.', pages: ['home', 'contacts', 'accounts', 'leads', 'cases', 'marketing', 'commerce', 'user'] },
  { id: 'freemium', label: 'Freemium', variant: 'suite', shell: 'vertical', pathPrefix: '/freemium', defaultPath: '/freemium', edition: 'freemium', brandColor: 'cloud-blue', icon: 'standard:education', description: 'The free edition.', pages: ['home', 'contacts', 'accounts', 'cases', 'marketing', 'commerce', 'user'] },
];

export const DEFAULT_APP_ID = 'standard';

export function getAppById(id) { return apps.find((a) => a.id === id) ?? null; }

export function getAppForPath(logicalPath) {
  if (!logicalPath) return null;
  const sorted = [...apps].sort((a, b) => b.pathPrefix.length - a.pathPrefix.length);
  for (const app of sorted) {
    if (logicalPath === app.pathPrefix || logicalPath.startsWith(`${app.pathPrefix}/`)) return app;
  }
  return null;
}

export function stripAppPrefix(logicalPath, app) {
  if (!app) return logicalPath;
  if (logicalPath === app.pathPrefix) return '/';
  if (logicalPath.startsWith(`${app.pathPrefix}/`)) return logicalPath.slice(app.pathPrefix.length);
  return logicalPath;
}

export function withAppPrefix(logicalPath, app) {
  if (!app) return logicalPath;
  if (logicalPath === '/' || !logicalPath) return app.pathPrefix;
  return `${app.pathPrefix}${logicalPath}`;
}

export function getPersistedAppId() {
  try { const stored = localStorage.getItem(APP_STORAGE_KEY); return stored && getAppById(stored) ? stored : DEFAULT_APP_ID; }
  catch { return DEFAULT_APP_ID; }
}

export function persistAppId(id) {
  try { localStorage.setItem(APP_STORAGE_KEY, id); } catch { /* non-fatal */ }
}
