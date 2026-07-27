/**
 * One-shot scene handoff for {@link PinnacleCustomerCollabStage}.
 *
 * The "3.3 • Meeting recap" Demo Link (and any future entry
 * point that wants to land the seller mid-narrative on the
 * Pinnacle Customer Collab channel) needs a way to tell the
 * stage which point in the meeting timeline to render on mount:
 *
 *   - `'post'` — the meeting has already happened.  Channel
 *     feed renders the yesterday agenda thread AND today's
 *     `Meeting started · 9:00 AM` + `Meeting ended · 9:30 AM`
 *     event chips so the post-meeting timeline is visible
 *     without the seller having to walk through Join → in-
 *     meeting → return.
 *   - `null` (or absent) — default pre-meeting state.  Channel
 *     reads as "Jane + Julie traded agenda items yesterday;
 *     meeting about to start" and Join in the header opens the
 *     pre-join UI inline.
 *
 * One-shot consumer pattern (matches `pinnacleRecapHandoff.ts`)
 * — `consume*` clears the slot so a re-mount via tab switching
 * doesn't accidentally re-arm the same scene.  Demo Link
 * handlers in `TeamsChrome.tsx` call `arm*` immediately
 * before flipping the rail to the Pinnacle Customer Collab
 * channel; the stage reads the slot inside its mount effect
 * and seeds its `meetingPhase` accordingly.
 */

export type PinnacleMeetingScene = 'post'

let _scene: PinnacleMeetingScene | null = null

export function armPinnacleMeetingScene(scene: PinnacleMeetingScene): void {
  _scene = scene
}

export function consumePinnacleMeetingScene(): PinnacleMeetingScene | null {
  const scene = _scene
  _scene = null
  return scene
}
