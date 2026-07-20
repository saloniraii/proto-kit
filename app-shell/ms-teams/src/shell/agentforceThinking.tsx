/**
 * Agentforce "thinking" indicator — shared module.
 *
 * Extracted from `OmegaChannelStage.tsx` on Jul 13 1:35 PM PST as
 * part of the rollout that lifts the shimmering-violet-label +
 * twinkling-sparkles pattern out of the Chat Channel and into
 * every surface where Agentforce is replying (`OmegaChannelStage`
 * / `SalesforceAppAgentforceChatPanel` / `CopilotStage` /
 * `AgentforceStage`).  All four surfaces import from here so the
 * visual treatment + label copy + delay tuning stays consistent
 * across every variant that opts in.
 *
 * **Opt-in variants** — see {@link AGENTFORCE_THINKING_VARIANTS}
 * below.  Started as pilot-only on Jul 13, promoted to include
 * `gadesign` + `productdesign` on Jul 13 2:15 PM PST per the
 * "add Agentforce thinking to GA + Post-GA" ask.
 *
 * On any variant NOT listed in `AGENTFORCE_THINKING_VARIANTS`
 * (`mvpdesign` / `accenture` / `demo`) the callsites keep their
 * historical three-dot `TypingBubble` chrome and their historical
 * fixed `setTimeout` delays — everything in this module either
 * short-circuits back to legacy behavior via the gate inside
 * {@link randomAgentforceThinkDelayMs} or is only mounted when
 * the caller's own `shouldRenderAgentforceThinking` gate lets it
 * through.
 *
 * See `VARIANT_DIVERGENCES.md` rows 59, 60, 61, 62 for the full
 * history + spec.
 */

import { useEffect, useState } from 'react'

/**
 * Variants that render the branded Agentforce thinking indicator
 * (shimmering violet label + twinkling sparkles) instead of the
 * neutral three-dot `TypingBubble` on Agentforce-authored typing
 * rows, AND that use the randomized 1-7s / 0.5-2s delays from
 * {@link randomAgentforceThinkDelayMs} instead of the historical
 * fixed 2200ms / 1400ms values.
 *
 * Membership carefully chosen:
 *   - `pilot` — original opt-in (Jul 13 11:15 AM PST, row 59).
 *   - `gadesign` — added Jul 13 2:15 PM PST (row 62) per the
 *     "add Agentforce thinking to GA and Post-GA" ask.  GA's
 *     Agentforce narratives (Julie Sweet walkthrough, Chat
 *     Channel Agentforce beats, Cassidy / Christy chats) all
 *     get the branded indicator + randomized cadence.
 *   - `productdesign` — added Jul 13 2:15 PM PST (row 62)
 *     alongside GA.  Post-GA is a copy of GA with additive
 *     features on top, so keeping the pair in lock-step here is
 *     the least-surprise default — no reason for Post-GA to
 *     regress on a visual polish GA carries.
 *
 * Deliberately excluded:
 *   - `mvpdesign` — MVP demo scripts rely on deterministic
 *     2200ms/1400ms waits (auto-fire dwells + choreography
 *     tests would false-negative on random 1-7s rolls).  Kept
 *     on the neutral three-dot pill so the MVP story stays
 *     predictable in every rehearsal.
 *   - `accenture` — Julie Sweet's Sweet Day walkthrough uses
 *     fixed timing to sync with the on-stage narration cues; a
 *     random roll would risk landing responses off-beat with
 *     the presenter's talking points.
 *   - `demo` — the generic Demo bundle inherits its scripted
 *     cadence from the accenture narrative, so it stays paired
 *     with accenture here for the same reason.
 */
export const AGENTFORCE_THINKING_VARIANTS: ReadonlyArray<string> = [
  'pilot',
  'gadesign',
  'productdesign',
]

function isAgentforceThinkingVariant(): boolean {
  return AGENTFORCE_THINKING_VARIANTS.includes('gadesign')
}

/**
 * Default 10-entry random label pool.  Used whenever a typing
 * row omits its per-flow `thinkingLabels` override — the
 * component picks a uniform-random starting index on mount and
 * loops indefinitely so back-to-back typing rows on unrelated
 * flows still feel varied.
 *
 * Kept intentionally generic (no flow-specific verbs like
 * "Querying pipeline") so the random pool reads as coherent
 * regardless of what the seller just prompted.  Flow-specific
 * beats live in {@link AGENTFORCE_FLOW_LABELS} instead.
 */
export const AGENTFORCE_THINKING_LABELS_DEFAULT = [
  'Analyzing your request…',
  'Reviewing your data…',
  'Understanding your request…',
  'Consulting your Salesforce data…',
  'Compiling response…',
  'Determining next steps…',
  'Working on it…',
  'Synthesizing insights…',
  'Preparing response…',
  'Almost ready…',
] as const

/**
 * Flow-specific ordered label sequences — used with
 * `thinkingSequential: true` on the typing row so the labels
 * narrate the actual work happening in the corresponding
 * scripted flow runner (rather than defaulting to the generic
 * random pool).  Progresses in order, holds on the last entry
 * until the real reply lands, and re-fires with a fresh sequence
 * on every new typing beat within a multi-beat flow.
 *
 * Coverage:
 *   - `pullOpportunities`   — Agentforce querying / listing
 *                             opportunities from the pipeline
 *   - `revealRecord`        — Agentforce fetching a specific
 *                             record (typically triggered by
 *                             clicking a row in an opportunities
 *                             list, so kept snappy and
 *                             record-focused)
 *   - `updateRecord`        — Agentforce staging + committing a
 *                             record edit (close-date update,
 *                             inline-edit save, confirm-update
 *                             success beat)
 *   - `createRecord`        — Agentforce creating a new record
 *   - `draftEmail`          — Agentforce drafting an email
 *                             (both ack + card beats of the
 *                             draft-follow-up-email flow)
 *   - `synthesizeArtifact`  — Agentforce synthesizing an
 *                             artifact from context (call
 *                             summary, close plan)
 *   - `delegateTask`        — Agentforce handing off to another
 *                             agent (assign, confirm-handoff,
 *                             help-me-log-in — sub-agent
 *                             delegation beats surfaced in the
 *                             {@link AgentforceStage} demo
 *                             narratives)
 *
 * Flows without a matching sequence fall through to
 * {@link AGENTFORCE_THINKING_LABELS_DEFAULT} via
 * {@link AgentforceThinkingBubble}'s default prop.
 */
export const AGENTFORCE_FLOW_LABELS = {
  pullOpportunities: [
    'Understanding your request…',
    'Querying your pipeline…',
    'Ranking opportunities by close date…',
    'Preparing your list…',
  ],
  revealRecord: [
    'Retrieving the record…',
    'Loading record details…',
    'Almost ready…',
  ],
  updateRecord: [
    'Understanding your request…',
    'Identifying the record…',
    'Preparing the update…',
    'Almost ready…',
  ],
  createRecord: [
    'Understanding your request…',
    'Preparing the new record…',
    'Validating fields…',
    'Almost ready…',
  ],
  draftEmail: [
    'Understanding your request…',
    'Gathering account context…',
    'Reviewing recent activity…',
    'Drafting the email…',
    'Almost ready…',
  ],
  synthesizeArtifact: [
    'Understanding your request…',
    'Gathering context…',
    'Synthesizing insights…',
    'Preparing your draft…',
    'Almost ready…',
  ],
  delegateTask: [
    'Understanding your request…',
    'Selecting the right agent…',
    'Handing off to specialist…',
    'Almost ready…',
  ],
} as const

/**
 * Randomized "Agentforce is thinking" delay for scripted flow
 * runners.  Returns a uniform-random integer in one of two
 * ranges on variants listed in
 * {@link AGENTFORCE_THINKING_VARIANTS} (currently `pilot` +
 * `gadesign` + `productdesign`), and a legacy fixed value on
 * every other variant so historical choreography timing stays
 * deterministic for MVP + Accenture + Demo scripts that depend
 * on it.
 *
 * Opted-in variants:
 *   - `'primary'` → 1000–7000ms (inclusive) — the beat that
 *     produces the substantive output (record card, email draft,
 *     opportunities list, pending-update card, summary).
 *   - `'ack'` → 500–2000ms (inclusive) — the short
 *     acknowledgement beat in multi-beat flows (e.g. "On it —
 *     drafting the meeting request now.").
 *
 * Non-opted-in fallback: `'primary'` → 2200ms; `'ack'` → 1400ms.
 *
 * Callers that need a bespoke fixed timing on opted-in bundles
 * (e.g. 1600ms record-edit confirmations, 1200ms row-click
 * reveals) should keep their existing hardcoded value rather than
 * call this helper — those beats are user-triggered follow-ups
 * where the seller expects a snappy response even on the
 * opted-in variants.
 */
export function randomAgentforceThinkDelayMs(kind: 'primary' | 'ack'): number {
  if (!isAgentforceThinkingVariant()) {
    return kind === 'primary' ? 2200 : 1400
  }
  if (kind === 'ack') {
    return 500 + Math.floor(Math.random() * 1501)
  }
  return 1000 + Math.floor(Math.random() * 6001)
}

/**
 * Shared predicate — should the given typing row render the
 * `AgentforceThinkingBubble` instead of the neutral three-dot
 * `TypingBubble`?  Each surface has its own author-kind literal
 * (`'sf'` in `OmegaChannelStage` + `SalesforceAppAgentforceChatPanel`,
 * `'copilot'` in `CopilotStage`, `'agent'` in `AgentforceStage`) so
 * the callsite passes an already-resolved boolean instead of
 * threading the raw author shape here.
 *
 * Callers:
 *   `shouldRenderAgentforceThinking(isTyping, isAgentforceAuthored)`
 *
 * Both booleans must be true for the swap to fire — the shipping
 * `gadesign` bundle is a member of
 * {@link AGENTFORCE_THINKING_VARIANTS}, so the branded thinking
 * indicator is always eligible.  A non-typing / non-Agentforce
 * row falls through to the surface's legacy `TypingBubble` chrome.
 */
export function shouldRenderAgentforceThinking(
  isTyping: boolean,
  isAgentforceAuthored: boolean,
): boolean {
  return (
    isTyping && isAgentforceAuthored && isAgentforceThinkingVariant()
  )
}

const AGENTFORCE_THINKING_LABEL_DURATION_MS = 1500
const AGENTFORCE_THINKING_LABEL_CROSSFADE_MS = 250

/**
 * "Agentforce is thinking" indicator that replaces the neutral
 * three-dot `TypingBubble` on Agentforce-authored typing rows
 * across every surface, on every variant listed in
 * {@link AGENTFORCE_THINKING_VARIANTS} (currently `pilot` +
 * `gadesign` + `productdesign`).
 *
 * Composition — matches the reference stills the design lead
 * shared:
 *
 *   [shimmering label text]        [✦] [✦] [✦]
 *
 * Text:
 *   - Label cycles through the passed `labels` (defaults to the
 *     10-entry random pool) every 1500ms with a 250ms
 *     cross-fade at the swap.
 *   - Default mode: random starting index + wraps on overflow so
 *     the pool loops indefinitely until the reply lands.
 *   - Sequential mode: starts at index 0, clamps on the last
 *     label once reached so the flow-specific narration reads
 *     in order and holds on the intended "closing" beat.
 *   - Base color is the Teams brand violet `#5b5fc7`.  A brighter
 *     periwinkle band (`#c7c9f0`) sweeps horizontally across the
 *     text every 2400ms via the `.animate-proto-agentforce-shimmer`
 *     class (defined in `index.css`).
 *
 * Sparkles:
 *   - Three inline SVG 4-point sparkles pinned to the right of
 *     the label at ascending sizes (10 / 12 / 14 px).  Each
 *     carries a `.animate-proto-agentforce-sparkle-twinkle`
 *     opacity + scale pulse with staggered `animation-delay`
 *     (`-0.6s` / `-0.3s` / `0s`) so the trio peaks at different
 *     moments — mirrors the three-dot bouncing cadence of the
 *     legacy `TypingBubble` so the two indicators feel like
 *     siblings in the same visual family.
 *
 * Chrome:
 *   - No bubble background — paints as freestanding content on
 *     the row canvas, unlike the neutral three-dot pill which
 *     sits on `bg-teams-surface`.  The screenshots the design
 *     lead shared render the label + sparkles inline, so the
 *     indicator reads as "the Agentforce agent is preparing
 *     something for you" rather than "a peer sent an empty
 *     message bubble".
 *   - `role="status"` + `aria-live="polite"` + `aria-label`
 *     preserved so screen readers still get "Agentforce is
 *     thinking" without having every label swap re-announce.
 *
 * Interrupt / teardown — the parent flow removes the typing
 * message from the transcript once the real reply lands.  When
 * that happens this component unmounts, the interval clears via
 * the standard `useEffect` return, and the shimmer + twinkle
 * stop mid-frame — no cleanup required beyond that.
 */
export function AgentforceThinkingBubble({
  labels = AGENTFORCE_THINKING_LABELS_DEFAULT,
  sequential = false,
}: {
  labels?: readonly string[]
  sequential?: boolean
}) {
  /*
   * Starting index.  Sequential flow rows always start at 0 so
   * the hand-authored sequence reads in order.  Everything else
   * (default pool) picks a uniform-random starting index on mount
   * so back-to-back typing rows don't always open on the same
   * label — the seller sees a fresh label sequence each time
   * without needing per-request curation.
   *
   * Guard against a zero-length `labels` array by falling back
   * to 0 — never expected in practice but keeps the component
   * safe against future callers.
   */
  const [labelIndex, setLabelIndex] = useState(() => {
    if (sequential || labels.length <= 1) return 0
    return Math.floor(Math.random() * labels.length)
  })
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    /*
     * Sequential mode + already on the last label → hold on this
     * label indefinitely (no more swap timers, no more fade-outs).
     * The parent will unmount the bubble when the real reply
     * lands, at which point the `useEffect` return runs the
     * timer cleanup — nothing else to coordinate.
     */
    const atLastSequentialLabel =
      sequential && labelIndex >= labels.length - 1
    if (atLastSequentialLabel) return undefined

    const fadeOutAt =
      AGENTFORCE_THINKING_LABEL_DURATION_MS - AGENTFORCE_THINKING_LABEL_CROSSFADE_MS
    const fadeOutTimer = window.setTimeout(() => setVisible(false), fadeOutAt)
    const swapTimer = window.setTimeout(() => {
      setLabelIndex((i) => {
        if (sequential) {
          return Math.min(i + 1, labels.length - 1)
        }
        return (i + 1) % labels.length
      })
      setVisible(true)
    }, AGENTFORCE_THINKING_LABEL_DURATION_MS)
    return () => {
      window.clearTimeout(fadeOutTimer)
      window.clearTimeout(swapTimer)
    }
  }, [labelIndex, labels.length, sequential])

  return (
    <div
      className="inline-flex items-center gap-2 self-start"
      role="status"
      aria-live="polite"
      aria-label="Agentforce is thinking"
    >
      <span
        className={`animate-proto-agentforce-shimmer text-[13px] font-semibold leading-5 transition-opacity duration-[250ms] ease-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {labels[labelIndex] ?? labels[0]}
      </span>
      <span className="inline-flex items-end gap-0.5" aria-hidden>
        {[
          { size: 10, delay: '-0.6s' },
          { size: 12, delay: '-0.3s' },
          { size: 14, delay: '0s' },
        ].map((s, i) => (
          <svg
            key={i}
            viewBox="0 0 16 16"
            className="animate-proto-agentforce-sparkle-twinkle text-[#5b5fc7]"
            style={{
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
            }}
            fill="currentColor"
            aria-hidden
          >
            {/*
              4-point sparkle.  Concave curves between the four
              cardinal points give the classic Agentforce /
              Einstein twinkle silhouette (rather than a
              geometric 4-pointed star which reads as a compass
              tick).  Rendered at 16x16 viewBox so all three
              staggered sizes stay crisp on any DPI.
            */}
            <path d="M8 0 C 8.6 4.6 11.4 7.4 16 8 C 11.4 8.6 8.6 11.4 8 16 C 7.4 11.4 4.6 8.6 0 8 C 4.6 7.4 7.4 4.6 8 0 Z" />
          </svg>
        ))}
      </span>
    </div>
  )
}
