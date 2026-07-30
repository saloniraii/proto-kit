/**
 * Manager persona for the IT Compliance Agent — two use cases (My
 * Team Status, Send Reminders).  Mirrors the Slack shell's behaviour
 * end-to-end.
 */
import { useState } from 'react'
import {
  ActionSet,
  ActionSubmit,
  AdaptiveCard,
  Avatar,
  CardHeader,
  Column,
  ColumnSet,
  InputText,
  StatusPill,
  TextBlock,
} from './AdaptiveCard'
import { TEAM_MEMBERS } from './complianceData'

export function ManagerTeamStatus({ onGoToReminders }: { onGoToReminders: () => void }) {
  const compliant = TEAM_MEMBERS.filter((m) => m.status === 'complete').length

  return (
    <AdaptiveCard>
      <CardHeader>🛡️ Your team&apos;s compliance status</CardHeader>
      <TextBlock>
        <strong>
          {compliant} of {TEAM_MEMBERS.length}
        </strong>{' '}
        team members fully compliant.
      </TextBlock>

      <div className="flex flex-col">
        {TEAM_MEMBERS.map((m) => {
          const emoji = m.status === 'complete' ? '✅' : m.status === 'overdue' ? '🔴' : '🟡'
          const tone: 'good' | 'danger' | 'warning' =
            m.status === 'complete' ? 'good' : m.status === 'overdue' ? 'danger' : 'warning'
          const pillLabel =
            m.status === 'complete' ? 'All complete' : m.status === 'overdue' ? m.detail : 'Pending'
          return (
            <div
              key={m.id}
              className="flex items-center gap-3 border-t border-teams-border-subtle py-2 first:border-t-0"
            >
              <Avatar name={m.name} />
              <div className="min-w-0 flex-1">
                <TextBlock weight="bolder">
                  {emoji} {m.name}
                </TextBlock>
                <TextBlock size="small" color="subtle">
                  {m.overdueItem ? `Overdue: ${m.overdueItem}` : m.detail}
                </TextBlock>
              </div>
              <StatusPill tone={tone}>{pillLabel}</StatusPill>
            </div>
          )
        })}
      </div>

      <ActionSet>
        <ActionSubmit
          title="Send Reminder to Non-Compliant Members"
          style="positive"
          onClick={onGoToReminders}
        />
      </ActionSet>
    </AdaptiveCard>
  )
}

export function ManagerReminders({
  nudgedIds,
  onNudge,
}: {
  nudgedIds: Set<string>
  onNudge: (id: string, note: string) => void
}) {
  const [notes, setNotes] = useState<Record<string, string>>({})
  const nonCompliant = TEAM_MEMBERS.filter((m) => m.status === 'overdue')

  return (
    <AdaptiveCard>
      <CardHeader>🛡️ Non-compliant direct reports</CardHeader>

      <div className="flex flex-col gap-3">
        {nonCompliant.map((m) => {
          const wasNudged = nudgedIds.has(m.id)
          const note = notes[m.id] ?? ''
          return (
            <div
              key={m.id}
              className="flex flex-col gap-3 rounded-md border border-teams-border-subtle bg-teams-surface p-3"
            >
              <ColumnSet className="items-center">
                <Column width="auto">
                  <Avatar name={m.name} />
                </Column>
                <Column>
                  <TextBlock weight="bolder">🔴 {m.name}</TextBlock>
                  <TextBlock size="small" color="subtle">
                    Overdue: {m.overdueItem}
                  </TextBlock>
                </Column>
                <Column width="auto">
                  <StatusPill tone="danger">Overdue</StatusPill>
                </Column>
              </ColumnSet>

              {wasNudged ? (
                <TextBlock size="small" color="subtle">
                  ✅ Reminder sent to <strong>{m.name}</strong> — they&apos;ll receive a DM from IT
                  Compliance Agent
                  {note && (
                    <>
                      <br />
                      With your note: &ldquo;<em>{note}</em>&rdquo;
                    </>
                  )}
                </TextBlock>
              ) : (
                <>
                  <InputText
                    label="Add a personal note (optional)"
                    placeholder="e.g. 'Hey — please knock this out today, audit prep starts Monday.'"
                    value={note}
                    onChange={(v) => setNotes((prev) => ({ ...prev, [m.id]: v }))}
                    isMultiline
                    rows={2}
                  />
                  <ActionSet>
                    <ActionSubmit
                      title="Nudge"
                      style="positive"
                      onClick={() => onNudge(m.id, note)}
                    />
                  </ActionSet>
                </>
              )}
            </div>
          )
        })}
      </div>
    </AdaptiveCard>
  )
}
