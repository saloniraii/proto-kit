/**
 * Personas and design versions for the Majji Design Kit.
 *
 * personas - user roles the prototype can be viewed as. Each persona can
 *            tailor the content shown on the home page.
 * versions - design iterations. Switching versions lets you compare different
 *            takes on the same screens for a given persona.
 *
 * The active persona + version live in src/store/designContext.js and are
 * persisted to localStorage so a refresh keeps your selection.
 */

export const PERSONA_STORAGE_KEY = 'majji-current-persona';
export const VERSION_STORAGE_KEY = 'majji-current-version';

export const personas = [
  {
    id: 'service_rep',
    label: 'Service Rep',
    tagline: 'Handle live calls with the context you need, front and center.',
    icon: 'standard:contact',
  },
  {
    id: 'sales_rep',
    label: 'Sales Rep',
    tagline: 'Work live calls and follow-ups from a sales-ready console.',
    icon: 'standard:opportunity',
  },
];

export const versions = [
  {
    id: '262ga',
    label: 'GA',
    description: 'Streamlined 262: Phone tab with no softphone tab strip (Dialpad plus auto in-call view).',
  },
  {
    id: '262',
    label: 'GA +',
    description: 'Inbox-first docked panel with Inbox/Phone tabs, a redesigned call card view, and a bottom action grid.',
  },
  {
    id: '262util',
    label: 'GA - Utility bar',
    description: 'GA omni inbox surfaced from a docked bottom utility bar (no left rail).',
  },
  {
    id: 'omni_softphone',
    label: 'Softphone Vision',
    description: 'Service Rep console with a vertical utility rail and a docked softphone that pushes content.',
  },
  {
    id: 'v1',
    label: 'Explorations',
    description: 'Classic floating softphone overlay on the Service Rep console.',
  },
];

export const DEFAULT_PERSONA_ID = 'service_rep';
export const DEFAULT_VERSION_ID = '262ga';

export function getPersonaById(id) {
  return personas.find((p) => p.id === id) ?? null;
}

export function getVersionById(id) {
  return versions.find((v) => v.id === id) ?? null;
}

/** Last-used persona id from localStorage, or DEFAULT_PERSONA_ID. */
export function getPersistedPersonaId() {
  try {
    const stored = localStorage.getItem(PERSONA_STORAGE_KEY);
    return stored && getPersonaById(stored) ? stored : DEFAULT_PERSONA_ID;
  } catch {
    return DEFAULT_PERSONA_ID;
  }
}

/** Last-used version id from localStorage, or DEFAULT_VERSION_ID. */
export function getPersistedVersionId() {
  try {
    const stored = localStorage.getItem(VERSION_STORAGE_KEY);
    return stored && getVersionById(stored) ? stored : DEFAULT_VERSION_ID;
  } catch {
    return DEFAULT_VERSION_ID;
  }
}
