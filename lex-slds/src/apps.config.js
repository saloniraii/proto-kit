export const APP_STORAGE_KEY = 'shell-current-app';

export const apps = [
  { id: 'channel-home', label: 'Channel Home', variant: 'standard', shell: 'horizontal', pathPrefix: '', defaultPath: '/', edition: 'full', brandColor: 'slds-brand', icon: 'utility:partner', description: 'Partner cloud management dashboard.', pages: ['home'] },
];

export const DEFAULT_APP_ID = 'channel-home';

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
