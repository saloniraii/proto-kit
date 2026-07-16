import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
    DEFAULT_PAGE_NAME,
    resolvePageName,
    loadPageName,
    savePageName,
    STORAGE_KEY_PAGE_NAME,
} from './builderState.js';

/**
 * T3a — Builder page-name state (pure JS, TDD).
 *
 * Extracted from the upstream builder.js so the persistence + fallback logic is
 * unit-testable in the node-only vitest harness (the component template itself
 * is verified by build + dev-server, per the agreed testability boundary).
 */
describe('resolvePageName', () => {
    it('returns the trimmed name when non-empty', () => {
        expect(resolvePageName('My Page')).toBe('My Page');
    });

    it('trims surrounding whitespace', () => {
        expect(resolvePageName('  Spaced  ')).toBe('Spaced');
    });

    it('falls back to the default for empty, whitespace, null, or undefined', () => {
        expect(resolvePageName('')).toBe(DEFAULT_PAGE_NAME);
        expect(resolvePageName('   ')).toBe(DEFAULT_PAGE_NAME);
        expect(resolvePageName(null)).toBe(DEFAULT_PAGE_NAME);
        expect(resolvePageName(undefined)).toBe(DEFAULT_PAGE_NAME);
    });
});

describe('loadPageName / savePageName', () => {
    beforeEach(() => {
        const store = new Map();
        vi.stubGlobal('localStorage', {
            getItem: (k) => (store.has(k) ? store.get(k) : null),
            setItem: (k, v) => store.set(k, String(v)),
            removeItem: (k) => store.delete(k),
        });
    });

    it('loads the default when storage is empty', () => {
        expect(loadPageName()).toBe(DEFAULT_PAGE_NAME);
    });

    it('round-trips a saved name', () => {
        savePageName('Landing Page');
        expect(loadPageName()).toBe('Landing Page');
        expect(localStorage.getItem(STORAGE_KEY_PAGE_NAME)).toBe('Landing Page');
    });

    it('normalizes through the default on save of an empty value', () => {
        savePageName('   ');
        expect(loadPageName()).toBe(DEFAULT_PAGE_NAME);
    });

    it('does not throw when localStorage is unavailable', () => {
        vi.stubGlobal('localStorage', {
            getItem: () => {
                throw new Error('denied');
            },
            setItem: () => {
                throw new Error('denied');
            },
        });
        expect(() => savePageName('x')).not.toThrow();
        expect(loadPageName()).toBe(DEFAULT_PAGE_NAME);
    });
});
