import { getAppById, DEFAULT_APP_ID } from '../apps.config.js';

const EDITIONS = Object.freeze(['full', 'starter', 'prosuite', 'freemium']);
const listeners = new Set();
let _currentEdition = deriveEdition(DEFAULT_APP_ID);

function deriveEdition(appId) { const app = getAppById(appId); return app?.edition || 'full'; }

export function getCurrentEdition() { return _currentEdition; }

export function setEditionFromApp(appId) {
  const next = deriveEdition(appId);
  if (next === _currentEdition) return;
  _currentEdition = next;
  listeners.forEach((cb) => cb(next));
}

export function subscribe(callback) {
  listeners.add(callback);
  callback(_currentEdition);
  return () => listeners.delete(callback);
}

export { EDITIONS };
