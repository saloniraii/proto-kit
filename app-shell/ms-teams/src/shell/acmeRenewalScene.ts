/**
 * One-shot scene handoff for the Acme renewal nudge experience
 * inside {@link OmegaChannelStage}.
 *
 * Lets the renewal experience be reached from the GA-tab Demo Link
 * "Chat • Draft Email" without baking the renewal seed into the
 * channel's default `CONVERSATION`.
 *
 *   armed = true  → on the next mount of `OmegaChannelStage`,
 *                   replace the default MVP seed with the
 *                   `[...ACME_LAST_WEEK_TEAMMATE_MESSAGES,
 *                   ACME_RENEWAL_NUDGE_MESSAGE]` seed so the
 *                   seller lands on the renewal bubble + Draft
 *                   Email CTA flow.
 *   armed = false → default channel seed.
 *
 * One-shot consumer pattern (mirrors `pinnacleMeetingScene.ts` /
 * `pinnacleRecapHandoff.ts`) — `consumeAcmeRenewalScene()`
 * clears the flag so a re-mount via tab switching doesn't
 * accidentally re-arm the same scene.  Demo Link handlers in
 * `TeamsChrome.tsx` call `armAcmeRenewalScene()` immediately
 * before flipping the rail to the Omega channel + bumping
 * `omegaChannelResetKey` so the stage re-mounts and consumes the
 * arm on its very next render.
 */

let _armed = false

export function armAcmeRenewalScene(): void {
  _armed = true
}

export function consumeAcmeRenewalScene(): boolean {
  const armed = _armed
  _armed = false
  return armed
}
