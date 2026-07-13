export const FEATURES = {
  relatedLists: { freemium: 'limited', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  quotes: { freemium: 'limit-1', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  incidents: { freemium: 'locked', starter: 'locked', prosuite: 'enabled', full: 'enabled' },
  macros: { freemium: 'enabled', starter: 'locked', prosuite: 'enabled', full: 'enabled' },
  salesCadences: { freemium: 'locked', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  eacInbox: { freemium: 'locked', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  peopleScoring: { freemium: 'locked', starter: 'locked', prosuite: 'enabled', full: 'enabled' },
  brandStyles: { freemium: 'locked', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  commerceApp: { freemium: 'fake-app', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  marketingApp: { freemium: 'fake-app', starter: 'enabled', prosuite: 'enabled', full: 'enabled' },
  userSeats: { freemium: 2, starter: 10, prosuite: 50, full: Infinity },
};

export const UPGRADE_PATHS = {
  freemium: { name: 'Pro Suite', sku: '200008681', label: 'Pro Suite Edition' },
  starter: { name: 'Pro Suite', sku: '200008681', label: 'Pro Suite Edition' },
  prosuite: { name: 'Enterprise', sku: 'EE', label: 'Enterprise Edition' },
  full: null,
};

export const TEASER_DATA = {};

export function gateFor(feature, edition) { const row = FEATURES[feature]; if (!row) return 'enabled'; return row[edition] ?? 'enabled'; }
export function upgradeFor(edition) { return UPGRADE_PATHS[edition] ?? null; }
export function getTeaserInfo(teaserId, teaserType, edition) { const key = `${teaserId}:${teaserType}`; const entry = TEASER_DATA[key]; if (!entry) return { isAvailable: false }; const state = gateFor(entry.feature, edition); if (state === 'enabled') return { isAvailable: false }; return { isAvailable: true, state, ...entry }; }
