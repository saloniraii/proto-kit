import { forwardRef, type ReactNode } from 'react'
import { TeamsComposerBar } from './TeamsComposerBar'

/**
 * Chat conversation composer.
 *
 * Thin wrapper around the shared {@link TeamsComposerBar} chrome
 * that keeps the legacy "Test agent" demo control + reply preview
 * pinned beneath the composer (consumed by `MainStage`).
 *
 * Visual chrome — input row, icon set, and formatting toolbar —
 * lives in `TeamsComposerBar` so the Agentforce empty-state and
 * the chat surface stay pixel-aligned.
 */
export type ChatComposerProps = {
  draft: string
  setDraft: (value: string) => void
  onSend: () => void
  reply: string | null
  loading: boolean
  onTryAgent: () => void
  /**
   * When false, hides the "Test agent" demo affordance (and any
   * pending agent reply preview) from beneath the composer.  Used
   * by polished demo threads (e.g. the live Cassidy Alvarez chat)
   * where the testing button is off-message.  Defaults to `true`
   * so every other chat surface keeps the legacy affordance.
   */
  showTestAgent?: boolean
  /**
   * Forwarded straight into {@link TeamsComposerBar} — click handler
   * for the composer's "+" (More actions) icon.  Consumed by the
   * GA + Post-GA Record Mention flow (see
   * {@link recordMentionScene}) to open the
   * {@link RecordMentionAppPickerOverlay}.  Receives the button's
   * screen-space bounding rect so the overlay can anchor itself
   * against the icon.
   */
  onAddClick?: (rect: DOMRect) => void
  /**
   * Forwarded straight into {@link TeamsComposerBar} — an
   * above-the-textarea attachment preview slot rendered inside the
   * composer's bordered shell.  Used by the Record Mention flow to
   * preview the picked Salesforce record before send.
   */
  attachmentSlot?: ReactNode
}

export const ChatComposer = forwardRef<HTMLTextAreaElement, ChatComposerProps>(function ChatComposer(
  {
    draft,
    setDraft,
    onSend,
    reply,
    loading,
    onTryAgent,
    showTestAgent = true,
    onAddClick,
    attachmentSlot,
  },
  ref,
) {
  /*
   * When the host opts out of the Test agent affordance, drop the
   * entire footer slot rather than passing an empty `<div>` — that
   * keeps the composer's bottom padding tight and avoids a stray
   * 1-row reserved area beneath the input.
   */
  const footerSlot = showTestAgent ? (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={() => void onTryAgent()}
        disabled={loading}
        className="self-start rounded px-1 py-0.5 text-[11px] font-medium text-teams-brand hover:bg-teams-brand-tint disabled:opacity-50"
      >
        {loading ? 'Calling agent…' : 'Test agent'}
      </button>
      {reply ? (
        <p className="rounded bg-teams-brand-tint px-2 py-1.5 text-xs text-teams-text-primary sm:max-w-[70%]">
          {reply}
        </p>
      ) : null}
    </div>
  ) : undefined

  return (
    <TeamsComposerBar
      ref={ref}
      draft={draft}
      setDraft={setDraft}
      onSend={onSend}
      footerSlot={footerSlot}
      onAddClick={onAddClick}
      attachmentSlot={attachmentSlot}
    />
  )
})
