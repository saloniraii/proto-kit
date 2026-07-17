/**
 * Shared Teams-style "quick reactions" hover strip.
 *
 * Renders a row of common emoji reactions plus a `…` overflow,
 * floating just above the message bubble. Visibility is gated by
 * the `group/msgwrap` Tailwind group on the bubble's positioning
 * wrapper:
 *
 *   <div className="group/msgwrap relative …">
 *     <MessageHoverReactions onReact={…} />
 *     <div className="…the actual bubble…">…</div>
 *   </div>
 *
 * The strip stays hidden (`opacity-0`, `pointer-events-none`) until
 * the wrapper is hovered or contains keyboard focus, matching the
 * Teams interaction pattern. Used by both the regular chat surface
 * (`MainStage`) and the Agentforce chat surface (`AgentforceStage`)
 * so reactions look identical everywhere.
 *
 * `onReact` is optional. When omitted, the buttons are still
 * keyboard/mouse focusable but otherwise inert (the original
 * presentational behavior). Pass a handler to record the reaction
 * in upstream state — e.g. the Agentforce demo flow listens for
 * the 👍 click on the Top-5-Leads message to badge the Activity and
 * Chat rails and stage the Omega channel hand-off.
 */

const THUMBS_UP = '\u{1F44D}'

const QUICK_REACTIONS = [THUMBS_UP, '\u2764\uFE0F', '\u{1F604}', '\u{1F929}', '\u{1F3B2}'] as const

export type QuickReactionEmoji = (typeof QUICK_REACTIONS)[number]

export const QUICK_REACTION_THUMBS_UP: QuickReactionEmoji = THUMBS_UP

export function MessageHoverReactions({
  onReact,
}: {
  onReact?: (emoji: QuickReactionEmoji) => void
}) {
  return (
    <div
      role="toolbar"
      aria-label="Quick reactions"
      // `pb-1` (rather than `mb-1`) keeps the visible 4px gap
      // between the toolbar and the bubble *inside* the toolbar's
      // hit area as transparent padding. Without this, the cursor
      // crosses a dead 4px margin on its way from the bubble to
      // the buttons, the wrapper's :hover flips off, the toolbar
      // becomes pointer-events-none, and the user can't reach the
      // emojis. With padding, the wrapper stays hovered the whole
      // way up because the gap is part of a child element of the
      // wrapper.
      className="pointer-events-none absolute right-0 bottom-full z-10 pb-1 flex items-center gap-0.5 rounded-md border border-[#e0e0e0] bg-white px-1 py-0.5 opacity-0 shadow-[0_2px_8px_rgb(0_0_0/0.14)] transition-opacity duration-150 ease-out group-hover/msgwrap:pointer-events-auto group-hover/msgwrap:opacity-100 group-focus-within/msgwrap:pointer-events-auto group-focus-within/msgwrap:opacity-100"
    >
      {QUICK_REACTIONS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onReact?.(emoji)}
          className="flex size-8 shrink-0 items-center justify-center rounded text-lg leading-none text-teams-text-primary hover:bg-black/[0.05] active:bg-black/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
          aria-label={`React with ${emoji}`}
        >
          <span aria-hidden>{emoji}</span>
        </button>
      ))}
      <button
        type="button"
        aria-label="More reactions"
        className="flex size-8 shrink-0 items-center justify-center rounded text-teams-icon hover:bg-black/[0.05] active:bg-black/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
      >
        <span className="text-base font-bold leading-none tracking-tighter" aria-hidden>
          ···
        </span>
      </button>
    </div>
  )
}

/**
 * Persistent reaction badge — small rounded pill that hangs off the
 * bottom-left edge of a message bubble after a reaction is applied,
 * matching the Teams placement (see the Decisions reference shot —
 * the 👍 sits just below the bubble's bottom-left corner with a
 * brand-purple focus ring on hover). The pill shows the emoji
 * glyph and a count when the reaction has been applied more than
 * once.
 */
export function MessageReactionBadge({
  emoji,
  count = 1,
  onClick,
}: {
  emoji: QuickReactionEmoji
  count?: number
  onClick?: () => void
}) {
  const interactive = typeof onClick === 'function'
  const Tag = interactive ? 'button' : 'span'
  return (
    <Tag
      {...(interactive ? { type: 'button' as const, onClick } : {})}
      aria-label={`Reacted with ${emoji}${count > 1 ? ` (${count})` : ''}`}
      className={`pointer-events-auto absolute left-2 -bottom-2 z-10 inline-flex h-[22px] items-center gap-1 rounded-full border border-teams-border-subtle bg-white px-1.5 text-[11px] leading-none text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.08)] ${
        interactive
          ? 'transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
    >
      <span aria-hidden className="text-[14px] leading-none">
        {emoji}
      </span>
      {count > 1 ? <span className="font-medium tabular-nums">{count}</span> : null}
    </Tag>
  )
}
