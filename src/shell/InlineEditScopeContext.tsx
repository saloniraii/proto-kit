/**
 * Cross-cutting context that tells the embedded
 * {@link SalesforceOpportunityUnfurlCard} (and its Lead / Account /
 * Contact siblings, when extended) whether the host surface is in
 * the "edit on the card" scope introduced by the Jun 22 design
 * call.
 *
 * Why a context (not props):
 *
 *   The chat-style surfaces (`OmegaChannelStage`, `CopilotStage`,
 *   `ActivityStage`, `MainStage`) layer the unfurl card 2–4 levels
 *   deep inside `ChannelPosts → MessageRow → MessageBubble` (or
 *   the Copilot / Activity equivalents).  Threading
 *   `inlineEditable` + `onLiveEdit` through every intermediate
 *   prop bag would bloat each layer's prop list for a concern
 *   none of them actually own.  A scoped context lets the host
 *   declare the policy once, and the leaf card reads it directly.
 *
 * Default (no provider):  `inlineEditable: false`, no
 * `onLiveEdit` — every surface that hasn't opted in keeps the
 * legacy "click card → side panel" behavior.  Hosts that want the
 * new pattern wrap their tree in
 * `<InlineEditScopeProvider value={...}>` so descendants can
 * consult `useInlineEditScope()` at render time.
 */

import { createContext, useContext, type ReactNode } from 'react'

export type InlineEditScopeValue = {
  /**
   * `true` whenever the host surface is in the Jun 22 inline-edit
   * scope (every left-nav surface OUTSIDE the Salesforce app, on
   * every variant scope except `productdesign + mvp`).  Leaf cards
   * read this to swap the right-rail click-through for per-field
   * inline editing.
   */
  inlineEditable: boolean
  /**
   * Optional live-edit firehose.  Fires from the leaf card on every
   * per-field commit.  Hosts hook it into their record-overrides
   * map so sibling surfaces (other cards, the side panel) re-render
   * with the new values immediately.  Pass `recordId` so a host
   * with multiple records in view can route the patch back to the
   * correct override slot.
   */
  onLiveEdit?: (recordId: string, patch: Record<string, string>) => void
}

const InlineEditScopeContext = createContext<InlineEditScopeValue>({
  inlineEditable: false,
})

export function InlineEditScopeProvider({
  value,
  children,
}: {
  value: InlineEditScopeValue
  children: ReactNode
}) {
  return (
    <InlineEditScopeContext.Provider value={value}>
      {children}
    </InlineEditScopeContext.Provider>
  )
}

export function useInlineEditScope(): InlineEditScopeValue {
  return useContext(InlineEditScopeContext)
}
