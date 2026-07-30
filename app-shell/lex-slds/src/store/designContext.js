/**
 * Tiny pub/sub store for the active design context (persona + version).
 *
 * Components call subscribe() to react to changes and setPersona()/setVersion()
 * to update the selection. The selection is persisted to localStorage so it
 * survives a page refresh.
 */

import {
  PERSONA_STORAGE_KEY,
  VERSION_STORAGE_KEY,
  getPersistedPersonaId,
  getPersistedVersionId,
} from '../personas.config';

let state = {
  personaId: getPersistedPersonaId(),
  versionId: getPersistedVersionId(),
};

const listeners = new Set();

function emit() {
  for (const listener of listeners) {
    try {
      listener({ ...state });
    } catch {
      /* a misbehaving listener must not break the others */
    }
  }
}

function persist() {
  try {
    localStorage.setItem(PERSONA_STORAGE_KEY, state.personaId);
    localStorage.setItem(VERSION_STORAGE_KEY, state.versionId);
  } catch {
    /* storage unavailable; non-fatal */
  }
}

/** Current snapshot of the design context. */
export function getDesignContext() {
  return { ...state };
}

/**
 * Subscribe to design-context changes. The callback fires immediately with the
 * current state, then again on every change. Returns an unsubscribe function.
 */
export function subscribe(listener) {
  listeners.add(listener);
  listener({ ...state });
  return () => listeners.delete(listener);
}

export function setPersona(personaId) {
  if (!personaId || personaId === state.personaId) return;
  state = { ...state, personaId };
  persist();
  emit();
}

export function setVersion(versionId) {
  if (!versionId || versionId === state.versionId) return;
  state = { ...state, versionId };
  persist();
  emit();
}
