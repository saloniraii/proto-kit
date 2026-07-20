import '@testing-library/jest-dom/vitest'

// jsdom has no layout engine, so it omits layout-dependent browser APIs that
// the Teams chrome wires up in effects. Stub them so the full App tree can
// mount under the test environment.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = globalThis.ResizeObserver ?? ResizeObserverStub
