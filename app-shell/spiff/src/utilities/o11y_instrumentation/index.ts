// Stub o11y instrumentation for proto-kit app-shell. No-op.
export const initializeInstrumentation = () => {}
export const handleO11yPageChange = (_location: Location) => {}
export const reportError = (_err: unknown, _ctx?: Record<string, unknown>) => {}
export const ErrorTracer = {
  notify: (_err: unknown, _ctx?: unknown) => {},
}
