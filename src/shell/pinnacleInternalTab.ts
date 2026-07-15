/**
 * One-shot tab handoff for {@link PinnacleInternalChannelStage}.
 *
 * Currently only `'posts'` is a valid arm — the Agentforce
 * channel-level tab was retired Jun 26 across every chat /
 * channel header (the canonical Agentforce surface now lives
 * only on the Salesforce app's Agentforce tab), so
 * "3.3 • Meeting recap" is the lone caller and lands the seller
 * on the Posts tab directly so the `@agentforce create an
 * opportunity` scripted thread can run.
 *
 * The singleton + lazy-initializer pattern is preserved (it
 * matches `pinnacleRecapHandoff` + `pinnacleMeetingScene`) so
 * future tab targets — say a Shared-tab arm for a hand-off
 * Demo Link — can plug in by widening the `PinnacleInternalTab`
 * union without touching the rest of the surface.
 *
 * Known limitation (acceptable for demo): if the seller is
 * ALREADY on the Internal channel when the Demo Link fires,
 * the existing mount won't pick up the new arm (lazy
 * initializers only run on first mount).  Re-firing the Demo
 * Link or navigating away + back consumes the arm.
 */

export type PinnacleInternalTab = 'posts'

let _tab: PinnacleInternalTab | null = null

export function armPinnacleInternalTab(tab: PinnacleInternalTab): void {
  _tab = tab
}

export function consumePinnacleInternalTab(): PinnacleInternalTab | null {
  const t = _tab
  _tab = null
  return t
}
