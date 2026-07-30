/**
 * Tiny one-shot handoff bus between `PinnacleCustomerCollabStage`
 * and `PinnacleInternalChannelStage`.
 *
 * Flow choreographed across the two stages:
 *
 *   1. Seller clicks "Copy link" on the Agentforce meeting-recap
 *      bubble inside the **Pinnacle Customer Collab** channel.
 *      `arm()` is called → the singleton flips to `armed = true`.
 *   2. Seller navigates to the **Pinnacle Industries / Internal
 *      Sales Team** channel via the left-rail.
 *   3. `PinnacleInternalChannelStage` mounts (or re-mounts on
 *      route change) → calls `consume()` exactly once.  If the
 *      flag is armed, the stage kicks off the scripted "Julie
 *      pings @agentforce → Agentforce summarises → Draft
 *      Opportunity" thread under today's date divider.
 *
 * Kept as a module-scoped singleton rather than React context
 * because:
 *   • The two stages don't share a parent (`MainStage` swaps
 *     between them by `activeChatId`) so context would need to
 *     be hoisted up to `TeamsChrome` and threaded back down,
 *     which is overkill for a single one-shot boolean.
 *   • The handoff is single-fire — `consume()` clears the flag
 *     so a stage remount (e.g. variant swap) won't re-trigger.
 *   • Survives the customer-collab stage being unmounted in the
 *     gap between Copy-link and channel switch, because the
 *     module persists across React mounts.
 */

let armed = false

/** Flip the handoff to armed. Idempotent. */
export function armPinnacleRecapHandoff() {
  armed = true
}

/**
 * Read + clear the flag in one step. Returns whether the flag
 * was armed at the moment of consumption.  Callers should only
 * fire the scripted flow when this returns `true`.
 */
export function consumePinnacleRecapHandoff(): boolean {
  if (!armed) return false
  armed = false
  return true
}
