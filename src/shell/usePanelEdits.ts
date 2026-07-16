/**
 * Tiny edits-tracking hook shared by every Salesforce record detail
 * panel (Lead / Account / Contact / Opportunity). Lets each panel
 * track per-field user edits without baking the state plumbing into
 * every `FieldRow` call site, while keeping the read-only display
 * path identical to the un-edited case (read from the same lookup,
 * fall back to the original record value).
 *
 * Usage:
 *   const edits = usePanelEdits()
 *   <FieldRow
 *     label="Phone"
 *     edit={edits.edit('phone', lead.phone)}
 *   >
 *     {edits.get('phone', lead.phone)}
 *   </FieldRow>
 */

import { useCallback, useState } from 'react'
import type { FieldRowEditDescriptor } from './SalesforceRecordDetailShell'

export type UsePanelEdits = {
  /**
   * Resolve the field's currently-displayed string — the user's
   * pending edit if any, otherwise the original record value, with a
   * final fallback to an empty string so callers can interpolate the
   * result without first null-checking.
   */
  get: (fieldId: string, original: string | undefined) => string
  /**
   * Build an `edit` descriptor wired to this panel's state for one
   * field. The descriptor's `value` is seeded from the latest edit
   * (or the record's original value), and `onCommit` writes back
   * into the panel's edits map so subsequent `get(...)` calls reflect
   * the committed text.
   */
  edit: (
    fieldId: string,
    original: string | undefined,
    options?: { kind?: 'text' | 'select' | 'date'; choices?: readonly string[] },
  ) => FieldRowEditDescriptor
  /**
   * Raw edits map keyed by `fieldId`. Used by panels that surface a
   * footer "Confirm changes" affordance and need to push the pending
   * edit payload up to a parent (e.g. the Agentforce Opportunity
   * listview demo, which reflects panel saves back into the chat-side
   * adaptive card).
   */
  pendingEdits: Record<string, string>
  /**
   * `true` when at least one field has been edited since the last
   * `clearEdits()`. Lets footer affordances toggle their enabled
   * state without recomputing `pendingEdits` themselves.
   */
  hasPendingEdits: boolean
  /**
   * Resets all pending edits — typically called after the parent
   * accepts the patch from `pendingEdits`, so subsequent renders
   * fall back to the (now-updated) original record values.
   */
  clearEdits: () => void
}

export function usePanelEdits(): UsePanelEdits {
  const [edits, setEdits] = useState<Record<string, string>>({})

  const get = useCallback(
    (fieldId: string, original: string | undefined) =>
      edits[fieldId] ?? original ?? '',
    [edits],
  )

  const edit = useCallback(
    (
      fieldId: string,
      original: string | undefined,
      options?: { kind?: 'text' | 'select' | 'date'; choices?: readonly string[] },
    ): FieldRowEditDescriptor => ({
      kind: options?.kind,
      options: options?.choices,
      value: edits[fieldId] ?? original ?? '',
      onCommit: (next: string) => setEdits((e) => ({ ...e, [fieldId]: next })),
    }),
    [edits],
  )

  const clearEdits = useCallback(() => setEdits({}), [])

  return {
    get,
    edit,
    pendingEdits: edits,
    hasPendingEdits: Object.keys(edits).length > 0,
    clearEdits,
  }
}
