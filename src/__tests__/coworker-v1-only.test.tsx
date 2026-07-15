import { describe, it, expect } from 'vitest'

describe('coworker v1 only', () => {
  it('does not ship agentforceThinkingV2', async () => {
    /*
     * Hold the specifier in a variable (+ @vite-ignore) so Vite's
     * import-analysis doesn't statically resolve it at transform
     * time — a bare string literal for a deleted module fails the
     * whole suite to load instead of producing the runtime
     * rejection we're asserting here.
     */
    const v2Module = '../shell/agentforceThinkingV2'
    await expect(import(/* @vite-ignore */ v2Module)).rejects.toThrow()
  })
  it('still ships the v1 thinking bubble', async () => {
    const v1 = await import('../shell/agentforceThinking')
    expect(v1.AgentforceThinkingBubble).toBeTypeOf('function')
  })
})
