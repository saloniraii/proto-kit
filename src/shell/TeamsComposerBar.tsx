import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, Ref } from 'react'
import { Button, ToggleButton } from '@fluentui/react-components'
import {
  Add20Regular,
  Attach20Regular,
  Code20Regular,
  Delete20Regular,
  Emoji20Regular,
  Link20Regular,
  MoreHorizontal20Regular,
  Send20Regular,
  Sticker20Regular,
  TextBulletList20Regular,
  TextEditStyle20Regular,
} from '@fluentui/react-icons'

/**
 * Shared Teams-style chat composer chrome.
 *
 * Matches the inline-icon Teams composer reference:
 *
 *   ┌──────────────────────────────────────────────────────────────┐
 *   │  Type a message                  Aa  ☺  ⎘  ⊚  ＋  ➤         │
 *   └──────────────────────────────────────────────────────────────┘
 *
 * The previous two-row composer (textarea on top, icon row beneath)
 * has been retired in favor of this single-row layout. Formatting
 * mode still expands a toolbar above the textarea so the existing
 * markdown helpers stay reachable, but the resting state matches
 * the simpler Teams design.
 */

type Props = {
  draft: string
  setDraft: (value: string) => void
  onSend: () => void
  /**
   * Optional content rendered just below the composer. Used by the
   * legacy chat surface to host the "Test agent" affordance + reply
   * preview without coupling those concerns into this presentational
   * shell.
   */
  footerSlot?: ReactNode
  /** Override placeholder copy (default: "Type a message"). */
  placeholder?: string
  /**
   * Optional focus handler. Used by the Agentforce surface to drive
   * a scripted typewriter "auto-fill" when the user clicks into the
   * composer at certain steps of the demo flow.
   */
  onFocus?: () => void
  /**
   * Optional handler fired when the user presses Enter while the
   * composer is empty. The Agentforce demo surface uses this to kick
   * off the same scripted typewriter that focus does, so a user can
   * trigger the simulated typing by either clicking the composer or
   * just hitting Enter from anywhere it's focused.
   */
  onEmptyEnter?: () => void
  /**
   * Optional handler fired when the seller clicks the composer's
   * "+" (More actions) icon.  Used by the GA + Post-GA "Record
   * Mention" Demo Link flow (see {@link recordMentionScene}) to
   * pop the {@link RecordMentionAppPickerOverlay}.  When omitted
   * the button stays a decorative no-op (its historical behaviour).
   *
   * Handler receives the button's screen-space bounding rect so
   * the overlay can position itself directly above the icon
   * without a second DOM query.
   */
  onAddClick?: (rect: DOMRect) => void
  /**
   * Optional above-the-textarea attachment slot rendered INSIDE the
   * bordered composer shell.  Consumed by the Record Mention flow
   * to preview the picked Salesforce record before the seller hits
   * Send.  Border-bottom divider paints only when the slot is
   * populated so the composer keeps its resting 1-row height when
   * no attachment is active.
   */
  attachmentSlot?: ReactNode
}

export const TeamsComposerBar = forwardRef<HTMLTextAreaElement, Props>(function TeamsComposerBar(
  {
    draft,
    setDraft,
    onSend,
    footerSlot,
    placeholder = 'Type a message',
    onFocus,
    onEmptyEnter,
    onAddClick,
    attachmentSlot,
  },
  ref: Ref<HTMLTextAreaElement>,
) {
  const [formatOpen, setFormatOpen] = useState(false)
  /**
   * Internal handle to the textarea DOM node. We need a local ref so
   * `useLayoutEffect` can resize the textarea whenever `draft` changes
   * — including programmatic updates from the Omega channel's
   * scripted typewriter, which `onInput` would miss because no real
   * DOM input event fires. The local ref is mirrored into the
   * forwarded `ref` via {@link setComposerRef} so parents still keep
   * imperative access (focus(), selection, …).
   */
  const innerRef = useRef<HTMLTextAreaElement | null>(null)

  /**
   * Callback ref that mirrors the textarea node into both the local
   * `innerRef` (for the resize effect) and the externally-forwarded
   * `ref` so consumers like `OmegaChannelStage` and `AgentforceStage`
   * can still call `composerRef.current?.focus()`.
   */
  const setComposerRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref && typeof ref === 'object') {
        // React's `MutableRefObject` shape — safe because forwardRef
        // hands us a `Ref<…>` which is either a function or a mutable
        // ref object.
        ;(ref as { current: HTMLTextAreaElement | null }).current = node
      }
    },
    [ref],
  )

  /**
   * Whenever the draft changes (user typing OR the scripted
   * typewriter calling `setDraft` from `OmegaChannelStage`), recompute
   * the textarea height to fit the new content (capped at 120px) and
   * scroll the textarea to its bottom so the caret / latest line
   * stays visible. This fixes the bug where the second line of a
   * wrapped scripted prompt was clipped because the textarea was
   * locked at its initial 24px height.
   */
  useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
    el.scrollTop = el.scrollHeight
  }, [draft])

  function getTextarea(): HTMLTextAreaElement | null {
    return innerRef.current
  }

  function wrapSelection(before: string, after: string) {
    const el = getTextarea()
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const mid = draft.slice(start, end)
    const next = draft.slice(0, start) + before + mid + after + draft.slice(end)
    setDraft(next)
    const newStart = start + before.length
    const newEnd = newStart + mid.length
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(newStart, newEnd)
    })
  }

  function insertAtCursor(text: string) {
    const el = getTextarea()
    if (!el) {
      setDraft(draft + text)
      return
    }
    const start = el.selectionStart
    const end = el.selectionEnd
    const next = draft.slice(0, start) + text + draft.slice(end)
    setDraft(next)
    const pos = start + text.length
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(pos, pos)
    })
  }

  function onLink() {
    const url = window.prompt('Link URL', 'https://')
    if (url == null || url === '') return
    const label = window.prompt('Link text', 'link') ?? 'link'
    insertAtCursor(`[${label}](${url})`)
  }

  const canSend = !!draft.trim()

  return (
    <div className="mx-auto w-full min-w-0 max-w-[920px]">
      <label className="sr-only" htmlFor="teams-composer">
        {placeholder}
      </label>
      <div
        data-has-draft={canSend ? 'true' : undefined}
        className="group relative overflow-hidden rounded-md border border-[#e0e0e0] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] focus-within:border-teams-brand"
      >
        {formatOpen ? (
          <div
            role="toolbar"
            aria-label="Text formatting"
            className="flex flex-wrap items-center gap-0.5 border-b border-teams-border-subtle bg-teams-surface px-1.5 py-1"
          >
            <FormatToolbarBtn label="Bold" onClick={() => wrapSelection('**', '**')}>
              <span className="font-bold">B</span>
            </FormatToolbarBtn>
            <FormatToolbarBtn label="Italic" onClick={() => wrapSelection('*', '*')}>
              <span className="italic">I</span>
            </FormatToolbarBtn>
            <FormatToolbarBtn label="Strikethrough" onClick={() => wrapSelection('~~', '~~')}>
              <span className="line-through">S</span>
            </FormatToolbarBtn>
            <span className="mx-0.5 h-5 w-px shrink-0 bg-teams-border-subtle" aria-hidden />
            <FormatToolbarBtn label="Bulleted list" onClick={() => insertAtCursor('\n- ')}>
              <TextBulletList20Regular className="size-[18px] shrink-0" />
            </FormatToolbarBtn>
            <FormatToolbarBtn label="Numbered list" onClick={() => insertAtCursor('\n1. ')}>
              <span className="font-mono text-[11px] leading-none">1.</span>
            </FormatToolbarBtn>
            <span className="mx-0.5 h-5 w-px shrink-0 bg-teams-border-subtle" aria-hidden />
            <FormatToolbarBtn label="Code" onClick={() => wrapSelection('`', '`')}>
              <Code20Regular className="size-[18px] shrink-0" />
            </FormatToolbarBtn>
            <FormatToolbarBtn label="Insert link" onClick={onLink}>
              <Link20Regular className="size-[18px] shrink-0" />
            </FormatToolbarBtn>
            <FormatToolbarBtn label="More formatting" onClick={() => {}}>
              <MoreHorizontal20Regular className="size-[18px] shrink-0" />
            </FormatToolbarBtn>
            <span className="mx-0.5 h-5 w-px shrink-0 bg-teams-border-subtle" aria-hidden />
            <FormatToolbarBtn
              label="Clear message"
              onClick={() => {
                setDraft('')
                queueMicrotask(() => getTextarea()?.focus())
              }}
            >
              <Delete20Regular className="size-[18px] shrink-0" />
            </FormatToolbarBtn>
          </div>
        ) : null}

        {attachmentSlot ? (
          /*
            Above-the-textarea attachment preview slot (GA + Post-GA
            Record Mention flow — see {@link recordMentionScene}).
            Paints inside the composer's rounded-1-px border so the
            attached record card reads as an in-composer draft
            attachment (matches the reference Record_Mention_4).
            Bottom divider only paints when the slot is populated;
            resting composers stay a single-row shell with no
            reserved vertical dead-space.
          */
          <div className="border-b border-teams-border-subtle bg-white px-3 pt-3 pb-3">
            {attachmentSlot}
          </div>
        ) : null}

        <div className="flex min-h-[44px] items-center gap-1 px-3">
          <textarea
            id="teams-composer"
            ref={setComposerRef}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={onFocus}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey) return
              e.preventDefault()
              if (!draft.trim() && onEmptyEnter) {
                onEmptyEnter()
                return
              }
              onSend()
            }}
            placeholder={placeholder}
            className="max-h-[120px] min-h-[24px] min-w-0 flex-1 resize-none overflow-y-auto border-0 bg-transparent py-2.5 text-[13px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary"
          />
          <div className="flex shrink-0 items-center gap-0.5">
            <ToggleButton
              appearance="subtle"
              size="small"
              checked={formatOpen}
              aria-label={formatOpen ? 'Hide formatting' : 'Open formatting'}
              onClick={() => setFormatOpen((o) => !o)}
              icon={
                <TextEditStyle20Regular
                  className={`size-[18px] shrink-0 ${formatOpen ? 'text-teams-brand' : 'text-teams-icon'}`}
                />
              }
            />
            <Button
              appearance="subtle"
              size="small"
              aria-label="Emoji"
              onClick={() => insertAtCursor('😊')}
              icon={<Emoji20Regular className="size-[18px] shrink-0 text-teams-icon" />}
            />
            <Button
              appearance="subtle"
              size="small"
              aria-label="Attach"
              icon={<Attach20Regular className="size-[18px] shrink-0 text-teams-icon" />}
            />
            <Button
              appearance="subtle"
              size="small"
              aria-label="Stickers"
              icon={<Sticker20Regular className="size-[18px] shrink-0 text-teams-icon" />}
            />
            <Button
              appearance="subtle"
              size="small"
              aria-label="More actions"
              onClick={(event) => {
                if (!onAddClick) return
                onAddClick((event.currentTarget as HTMLElement).getBoundingClientRect())
              }}
              icon={<Add20Regular className="size-[18px] shrink-0 text-teams-icon" />}
            />
            <Button
              appearance="subtle"
              size="small"
              aria-label="Send message"
              disabled={!canSend}
              onClick={onSend}
              icon={
                <Send20Regular
                  className={`size-[18px] shrink-0 ${canSend ? 'text-teams-brand' : 'text-teams-icon'}`}
                />
              }
            />
          </div>
        </div>
      </div>

      {footerSlot ? <div className="mt-2">{footerSlot}</div> : null}
    </div>
  )
})

function FormatToolbarBtn({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button appearance="subtle" size="small" aria-label={label} onClick={onClick}>
      {children}
    </Button>
  )
}
