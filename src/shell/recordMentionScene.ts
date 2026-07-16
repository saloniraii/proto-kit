/**
 * One-shot scene handoff for the "Record Mention" scripted flow
 * surfaced by the `record-summary-mention` Demo Link.
 *
 * The Beth Davies DM shipped with a generic 2-bubble stub
 * (`Can we sync tomorrow morning?` → `9:30 works — invite on the
 * way.`) since day 1.  This scene rewrites that thread + arms the
 * composer + `+`-button to walk the seller through the canonical
 * Salesforce record-mention choreography (app-picker overlay →
 * Salesforce search modal → Omega opportunity attached to the
 * composer draft → hands-free "FYI to reference for our meeting
 * tomorrow" typewriter → Send lands a `mine` bubble carrying the
 * Omega opportunity card).
 *
 *   armed = true  → on the next {@link ChatMainStage} render for
 *                   `activeChatId === 'beth-davies'`, replace the
 *                   default 2-bubble stub with the Omega-flavoured
 *                   thread + suppress the `Test agent` affordance +
 *                   wire the `+` button in the composer to the
 *                   `RecordMentionAppPickerOverlay`.
 *   armed = false → leave the Beth Davies chat untouched (canonical
 *                   default behaviour on every other Demo Link path
 *                   that happens to route through the chat).
 *
 * Mirrors the one-shot pattern used by {@link acmeRenewalScene} +
 * {@link pinnacleMeetingScene} + {@link pinnacleRecapHandoff}:
 * `consumeRecordMentionScene()` clears the flag so a re-render or
 * tab switch doesn't accidentally re-arm the same scene.  The
 * Demo Link handler in `TeamsChrome.tsx` calls
 * {@link armRecordMentionScene} immediately before flipping the
 * rail to `nav === 'chat'` + `activeChatId === 'beth-davies'` +
 * bumping the chat reset key so `ChatMainStage` re-mounts and
 * consumes the arm on its very next render.
 *
 * Only the `gadesign` + `productdesign` bundles surface the Demo
 * Link that fires this arm — the flag itself is variant-agnostic
 * so the singleton stays a leaf module with no bundle coupling.
 */

let _armed = false

export function armRecordMentionScene(): void {
  _armed = true
}

export function consumeRecordMentionScene(): boolean {
  const armed = _armed
  _armed = false
  return armed
}

export function isRecordMentionSceneArmed(): boolean {
  return _armed
}
