/**
 * Compliance Officer persona for the IT Compliance Agent — five use
 * cases (Campaign Dashboard, Send Reminders, Evidence Review, Risk
 * Posture, Controls Coverage).  Interaction parity with the Slack
 * source.
 */
import {
  ActionSet,
  ActionSubmit,
  AdaptiveCard,
  Avatar,
  CardHeader,
  Column,
  ColumnSet,
  Container,
  Divider,
  ProgressBar,
  StatusPill,
  TextBlock,
} from './AdaptiveCard'
import { EVIDENCE_SUBMISSIONS, OVERDUE_EMPLOYEES } from './complianceData'

/* ─── Campaign Dashboard ─────────────────────────────────────── */

export function OfficerCampaigns({
  bulkReminderSent,
  onSendBulkReminder,
  onExport,
}: {
  bulkReminderSent: boolean
  onSendBulkReminder: () => void
  onExport: (format: 'csv' | 'pdf') => void
}) {
  return (
    <AdaptiveCard>
      <CardHeader>🛡️ Active Campaigns</CardHeader>

      <div className="rounded-md border border-[#e0e0e0] bg-teams-surface p-4">
        <ColumnSet>
          <Column>
            <TextBlock weight="bolder">Data Protection & Privacy Policy v2.1</TextBlock>
          </Column>
          <Column width="auto">
            <StatusPill tone="info">In progress</StatusPill>
          </Column>
        </ColumnSet>

        <div className="mt-3 grid grid-cols-4 gap-2">
          <CampaignStat value="847" label="Sent" />
          <CampaignStat value="612" label="Acknowledged" />
          <CampaignStat value="235" label="Pending" />
          <CampaignStat value="42" label="Overdue" tone="danger" />
        </div>

        <div className="mt-4">
          <ProgressBar percent={72} />
          <TextBlock size="small" color="subtle" className="mt-1">
            72% acknowledged
          </TextBlock>
        </div>

        <Divider />

        <ActionSet>
          <ActionSubmit
            title={bulkReminderSent ? '✅ Reminder sent to 42 overdue' : 'Send Reminder to All Overdue'}
            style="positive"
            onClick={onSendBulkReminder}
            disabled={bulkReminderSent}
          />
          <ActionSubmit title="Export Audit Log (CSV)" onClick={() => onExport('csv')} />
          <ActionSubmit title="Export Audit Log (PDF)" onClick={() => onExport('pdf')} />
        </ActionSet>
      </div>
    </AdaptiveCard>
  )
}

function CampaignStat({
  value,
  label,
  tone,
}: {
  value: string
  label: string
  tone?: 'danger'
}) {
  return (
    <div className="flex flex-col rounded bg-white px-3 py-2 text-center shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
      <span
        className={`text-[22px] leading-7 font-semibold ${
          tone === 'danger' ? 'text-[#c50f1f]' : 'text-teams-text-primary'
        }`}
      >
        {value}
      </span>
      <span className="text-[11px] text-teams-text-secondary">{label}</span>
    </div>
  )
}

/* ─── Send Reminders ─────────────────────────────────────────── */

export function OfficerReminders({
  nudgedIds,
  onNudge,
  onBulkNudge,
}: {
  nudgedIds: Set<string>
  onNudge: (id: string) => void
  onBulkNudge: () => void
}) {
  const allNudged = OVERDUE_EMPLOYEES.every((e) => nudgedIds.has(e.id))
  return (
    <AdaptiveCard>
      <ColumnSet>
        <Column>
          <CardHeader>🛡️ Overdue — Data Protection Policy v2.1</CardHeader>
        </Column>
        <Column width="auto">
          <ActionSubmit
            title={allNudged ? 'All Nudged' : 'Send Bulk Reminder'}
            style="positive"
            onClick={onBulkNudge}
            disabled={allNudged}
          />
        </Column>
      </ColumnSet>

      <div className="flex flex-col">
        {OVERDUE_EMPLOYEES.map((emp) => {
          const wasNudged = nudgedIds.has(emp.id)
          return (
            <div
              key={emp.id}
              className="flex items-center gap-3 border-t border-teams-border-subtle py-2 first:border-t-0"
            >
              <Avatar name={emp.name} />
              <div className="min-w-0 flex-1">
                <TextBlock weight="bolder">{emp.name}</TextBlock>
                {wasNudged ? (
                  <TextBlock size="small" color="subtle">
                    ✅ Reminder sent to {emp.name} via Teams DM
                  </TextBlock>
                ) : (
                  <TextBlock size="small" color="subtle">
                    🔴 Overdue — Data Protection Policy v2.1
                  </TextBlock>
                )}
              </div>
              <StatusPill tone="danger">{emp.daysOverdue}d overdue</StatusPill>
              <ActionSubmit
                title={wasNudged ? 'Nudged' : 'Nudge'}
                onClick={() => onNudge(emp.id)}
                disabled={wasNudged}
              />
            </div>
          )
        })}
      </div>
    </AdaptiveCard>
  )
}

/* ─── Evidence Review ────────────────────────────────────────── */

export function OfficerEvidenceReview({
  reviewState,
  onDecision,
}: {
  reviewState: Record<string, 'pending' | 'accepted' | 'rejected'>
  onDecision: (id: string, decision: 'accepted' | 'rejected') => void
}) {
  return (
    <AdaptiveCard>
      <CardHeader>🛡️ Recent evidence submissions</CardHeader>
      <div className="flex flex-col">
        {EVIDENCE_SUBMISSIONS.map((sub) => {
          const state = reviewState[sub.id]
          const isAccepted = state === 'accepted'
          const isRejected = state === 'rejected'
          const isPending = state === 'pending'
          return (
            <div
              key={sub.id}
              className="flex flex-wrap items-center gap-3 border-t border-teams-border-subtle py-3 first:border-t-0"
            >
              <div className="min-w-0 flex-1">
                <TextBlock weight="bolder">{sub.title}</TextBlock>
                <TextBlock size="small" color="subtle">
                  Submitted by {sub.submittedBy} · {sub.submittedDate}
                </TextBlock>
              </div>
              {isAccepted && <StatusPill tone="good">✅ Accepted</StatusPill>}
              {isRejected && <StatusPill tone="danger">🔴 Rejected</StatusPill>}
              {isPending && (
                <div className="flex items-center gap-2">
                  <ActionSubmit
                    title="Accept"
                    style="positive"
                    onClick={() => onDecision(sub.id, 'accepted')}
                  />
                  <ActionSubmit
                    title="Reject"
                    style="destructive"
                    onClick={() => onDecision(sub.id, 'rejected')}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </AdaptiveCard>
  )
}

/* ─── Risk Posture ───────────────────────────────────────────── */

export function OfficerRiskPosture() {
  const risks = [
    { name: 'Patching Risk', score: 62, level: 'Medium' as const },
    { name: 'Mobile Device Risk', score: 78, level: 'High' as const },
    { name: 'Access Control Risk', score: 34, level: 'Low' as const },
  ]

  return (
    <AdaptiveCard>
      <CardHeader>🛡️ Current IT Risk Posture</CardHeader>
      <TextBlock size="small" color="subtle">
        As of July 30, 2026 · updated daily
      </TextBlock>

      <div className="flex flex-col gap-3">
        {risks.map((r) => {
          const pillTone: 'danger' | 'warning' | 'good' =
            r.level === 'High' ? 'danger' : r.level === 'Medium' ? 'warning' : 'good'
          const barTone: 'danger' | 'warning' | 'good' =
            r.level === 'High' ? 'danger' : r.level === 'Medium' ? 'warning' : 'good'
          return (
            <div key={r.name} className="flex flex-col gap-1.5">
              <ColumnSet>
                <Column>
                  <TextBlock weight="bolder">{r.name}</TextBlock>
                </Column>
                <Column width="auto" className="flex items-center gap-3">
                  <TextBlock size="small" color="subtle">
                    {r.score}/100
                  </TextBlock>
                  <StatusPill tone={pillTone}>{r.level}</StatusPill>
                </Column>
              </ColumnSet>
              <ProgressBar percent={r.score} tone={barTone} />
            </div>
          )
        })}
      </div>

      <Divider />

      <Container style="emphasis" className="p-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-teams-brand">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
            <path d="M8 1a1 1 0 0 1 .95.7l1 3.1a1 1 0 0 0 .65.65l3.1 1a1 1 0 0 1 0 1.9l-3.1 1a1 1 0 0 0-.65.65l-1 3.1a1 1 0 0 1-1.9 0l-1-3.1a1 1 0 0 0-.65-.65l-3.1-1a1 1 0 0 1 0-1.9l3.1-1a1 1 0 0 0 .65-.65l1-3.1A1 1 0 0 1 8 1Z" />
          </svg>
          <TextBlock size="small" weight="bolder" color="accent">
            AI-generated summary
          </TextBlock>
        </div>
        <TextBlock>
          Your highest risk area is <strong>Mobile Device Security</strong>, driven by 23% of
          employees not enrolled in MDM. Recommended control:{' '}
          <strong>enforce MDM enrollment policy</strong> across all corporate-issued and personal
          devices accessing company data.
        </TextBlock>
      </Container>

      <ActionSet>
        <ActionSubmit title="View Full Risk Report" style="positive" />
      </ActionSet>
    </AdaptiveCard>
  )
}

/* ─── Controls Coverage ──────────────────────────────────────── */

export function OfficerControls() {
  const controls = [
    {
      code: 'CC6.1',
      name: 'Access Control',
      status: 'covered' as const,
      detail: 'Q2 2026 access review log accepted',
    },
    {
      code: 'CC7.2',
      name: 'System Monitoring',
      status: 'gap' as const,
      detail: 'No evidence submitted for Q2 2026 monitoring review',
    },
    {
      code: 'CC9.1',
      name: 'Risk Mitigation',
      status: 'covered' as const,
      detail: 'Enterprise risk register updated July 10, 2026',
    },
  ]

  return (
    <AdaptiveCard>
      <CardHeader>🛡️ AI Controls Coverage Analysis — SOC 2 Type II</CardHeader>

      <ColumnSet className="items-center">
        <Column width="auto">
          <span className="text-[32px] leading-9 font-semibold text-teams-text-primary">
            42 / 61
          </span>
        </Column>
        <Column>
          <TextBlock weight="bolder">Controls mapped</TextBlock>
          <TextBlock size="small" color="subtle">
            69% coverage
          </TextBlock>
        </Column>
      </ColumnSet>

      <ProgressBar percent={69} />

      <Divider />

      <div className="flex flex-col">
        {controls.map((c) => {
          const isGap = c.status === 'gap'
          return (
            <div
              key={c.code}
              className="flex items-start gap-3 border-t border-teams-border-subtle py-2 first:border-t-0"
            >
              <div className="min-w-0 flex-1">
                <ColumnSet className="items-baseline gap-2">
                  <Column width="auto">
                    <TextBlock weight="bolder" color="accent">
                      {c.code}
                    </TextBlock>
                  </Column>
                  <Column width="auto">
                    <TextBlock weight="bolder">{c.name}</TextBlock>
                  </Column>
                </ColumnSet>
                <TextBlock size="small" color="subtle">
                  {c.detail}
                </TextBlock>
              </div>
              <StatusPill tone={isGap ? 'warning' : 'good'}>
                {isGap ? '⚠️ Gap' : '✅ Covered'}
              </StatusPill>
            </div>
          )
        })}
      </div>

      <Container style="emphasis" className="p-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-teams-brand">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
            <path d="M8 1a1 1 0 0 1 .95.7l1 3.1a1 1 0 0 0 .65.65l3.1 1a1 1 0 0 1 0 1.9l-3.1 1a1 1 0 0 0-.65.65l-1 3.1a1 1 0 0 1-1.9 0l-1-3.1a1 1 0 0 0-.65-.65l-3.1-1a1 1 0 0 1 0-1.9l3.1-1a1 1 0 0 0 .65-.65l1-3.1A1 1 0 0 1 8 1Z" />
          </svg>
          <TextBlock size="small" weight="bolder" color="accent">
            AI recommendation
          </TextBlock>
        </div>
        <TextBlock>
          <strong>CC7.2 — System Monitoring</strong> has no evidence for Q2 2026. Suggest
          requesting the SIEM alert-tuning report from the Security Ops team to close this gap.
        </TextBlock>
      </Container>

      <ActionSet>
        <ActionSubmit title="View All Gaps" />
        <ActionSubmit title="Suggest Controls (AI)" style="positive" />
      </ActionSet>
    </AdaptiveCard>
  )
}
