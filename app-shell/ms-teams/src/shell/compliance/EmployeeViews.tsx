/**
 * Employee persona for the IT Compliance Agent — five use cases
 * (Home, Acknowledge Policy, Ask a Question, Submit Evidence,
 * Risk Assessment) rendered as Adaptive-Cards-styled surfaces.
 *
 * Behaviour parity with the Slack shell's
 * compliance-conversation-view is intentional; only the presentation
 * primitives differ (Adaptive Cards ≈ Block Kit).
 */
import { useState } from 'react'
import {
  ActionSet,
  ActionSubmit,
  AdaptiveCard,
  CardHeader,
  Column,
  ColumnSet,
  Container,
  Divider,
  FactSet,
  InputChoicePills,
  InputChoiceRadios,
  OfficialBadge,
  ProgressBar,
  StatusPill,
  TextBlock,
} from './AdaptiveCard'
import {
  CURRENT_USER,
  LOW_CONF_QA,
  POLICY,
  SEED_QA,
  type AcknowledgeReceipt,
  type EvidenceStatus,
  type QAExchange,
  type RiskAnswers,
} from './complianceData'

/* ─── Home ───────────────────────────────────────────────────── */

export function EmployeeHome({ onQuickAction }: { onQuickAction: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <AdaptiveCard>
        <CardHeader>🛡️ Hi Sarah, here&apos;s your compliance status</CardHeader>

        <div className="flex flex-col gap-2">
          <StatusRow
            emoji="🔴"
            label="Overdue"
            detail="Data Protection Policy v2.1 acknowledgement — due July 15"
            tone="attention"
          />
          <StatusRow
            emoji="🟡"
            label="Pending"
            detail="Access Control Review evidence — due Aug 15"
            tone="warning"
          />
          <StatusRow
            emoji="✅"
            label="Completed"
            detail="3 acknowledgements this quarter"
            tone="good"
          />
        </div>

        <Divider />

        <TextBlock weight="bolder">Quick actions</TextBlock>
        <ActionSet>
          <ActionSubmit
            title="Acknowledge Now"
            style="positive"
            onClick={() => onQuickAction('acknowledge-now')}
          />
          <ActionSubmit title="Ask a Question" onClick={() => onQuickAction('ask-question')} />
          <ActionSubmit
            title="Submit Evidence"
            onClick={() => onQuickAction('submit-evidence')}
          />
        </ActionSet>
      </AdaptiveCard>

      <AdaptiveCard variant="nudge">
        <TextBlock>
          <strong>Heads up</strong> — your Data Protection Policy acknowledgement is{' '}
          <strong>overdue</strong>. Acknowledge now to stay compliant.
        </TextBlock>
        <ActionSet>
          <ActionSubmit
            title="Acknowledge Now"
            style="positive"
            onClick={() => onQuickAction('acknowledge-now')}
          />
        </ActionSet>
      </AdaptiveCard>
    </div>
  )
}

function StatusRow({
  emoji,
  label,
  detail,
  tone,
}: {
  emoji: string
  label: string
  detail: string
  tone: 'attention' | 'warning' | 'good'
}) {
  return (
    <Container style={tone} className="p-3">
      <ColumnSet>
        <Column width="auto" className="flex items-center justify-center pr-1">
          <span className="text-[18px]" aria-hidden>
            {emoji}
          </span>
        </Column>
        <Column>
          <TextBlock weight="bolder">{label}</TextBlock>
          <TextBlock color="subtle">{detail}</TextBlock>
        </Column>
      </ColumnSet>
    </Container>
  )
}

/* ─── Acknowledge Policy ─────────────────────────────────────── */

export function EmployeeAcknowledge({
  receipt,
  reAckReceipt,
  onAcknowledge,
  onReAcknowledge,
  onReadFull,
}: {
  receipt: AcknowledgeReceipt | null
  reAckReceipt: AcknowledgeReceipt | null
  onAcknowledge: () => void
  onReAcknowledge: () => void
  onReadFull: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <AdaptiveCard variant="official">
        <OfficialBadge icon="shield">Official compliance notification</OfficialBadge>
        {!receipt ? (
          <>
            <CardHeader>🛡️ Policy acknowledgement required</CardHeader>
            <FactSet
              facts={[
                { title: 'Policy', value: POLICY.title },
                { title: 'Version', value: POLICY.version },
                { title: 'Effective date', value: POLICY.effectiveDate },
              ]}
            />
            <Divider />
            <TextBlock>{POLICY.summary}</TextBlock>
            <ActionSet>
              <ActionSubmit title="Acknowledge" style="positive" onClick={onAcknowledge} />
              <ActionSubmit title="Read Full Policy" onClick={onReadFull} />
            </ActionSet>
            <TextBlock size="small" color="subtle">
              Due before <strong>{POLICY.effectiveDate}</strong> · Sent to @{CURRENT_USER}
            </TextBlock>
          </>
        ) : (
          <>
            <CardHeader>✅ Acknowledged</CardHeader>
            <TextBlock>
              You acknowledged this policy on <strong>{receipt.date}</strong>.
            </TextBlock>
            <FactSet
              facts={[
                { title: 'Policy', value: `${POLICY.title} ${POLICY.version}` },
                { title: 'Receipt ID', value: receipt.receiptId },
                { title: 'Acknowledged by', value: CURRENT_USER },
              ]}
            />
            <TextBlock size="small" color="subtle">
              A record of this acknowledgement has been filed with Acme Inc Compliance.
            </TextBlock>
          </>
        )}
      </AdaptiveCard>

      <AdaptiveCard variant="official">
        <OfficialBadge icon="warning">Re-acknowledgement required</OfficialBadge>
        {!reAckReceipt ? (
          <>
            <CardHeader>🛡️ This policy was updated</CardHeader>
            <TextBlock>
              <strong>
                {POLICY.title} {POLICY.version}
              </strong>{' '}
              was updated on <strong>{POLICY.updatedDate}</strong>. Here&apos;s what changed:
            </TextBlock>
            <TextBlock>{POLICY.changeSummary}</TextBlock>
            <TextBlock size="small" color="subtle">
              Please re-acknowledge to confirm you&apos;ve read the updates.
            </TextBlock>
            <ActionSet>
              <ActionSubmit title="Acknowledge" style="positive" onClick={onReAcknowledge} />
              <ActionSubmit title="Read Full Policy" onClick={onReadFull} />
            </ActionSet>
          </>
        ) : (
          <>
            <CardHeader>✅ Re-acknowledged</CardHeader>
            <TextBlock>
              You re-acknowledged the updated policy on <strong>{reAckReceipt.date}</strong>.
            </TextBlock>
            <FactSet
              facts={[
                { title: 'Version', value: POLICY.version },
                { title: 'Receipt ID', value: reAckReceipt.receiptId },
              ]}
            />
          </>
        )}
      </AdaptiveCard>
    </div>
  )
}

/* ─── Ask a Question ─────────────────────────────────────────── */

export function EmployeeAsk({
  onReadFull,
  onEscalate,
}: {
  onReadFull: () => void
  onEscalate: () => void
}) {
  const [input, setInput] = useState('')
  const [escalatedIds, setEscalatedIds] = useState<Set<string>>(new Set())
  const exchanges: QAExchange[] = [...SEED_QA, LOW_CONF_QA]

  function handleEscalate(id: string) {
    setEscalatedIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
    onEscalate()
  }

  return (
    <div className="flex flex-col gap-4">
      {exchanges.map((qa, idx) => {
        const id = `qa-${idx}`
        const escalated = escalatedIds.has(id)
        return (
          <div key={id} className="flex flex-col gap-2">
            <UserBubble>{qa.question}</UserBubble>
            <AdaptiveCard>
              <TextBlock>{qa.answer}</TextBlock>

              {qa.lowConfidence && (
                <Container style="warning" className="flex items-start gap-2 p-3">
                  <svg
                    viewBox="0 0 16 16"
                    className="mt-0.5 size-4 shrink-0 text-[#c19c00]"
                    fill="currentColor"
                    aria-hidden
                  >
                    <path d="M7.14 2.34a1 1 0 0 1 1.72 0l5.5 9.5A1 1 0 0 1 13.5 13.5h-11a1 1 0 0 1-.86-1.66l5.5-9.5ZM8 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 1 0v-3A.5.5 0 0 0 8 6Zm0 5.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
                  </svg>
                  <TextBlock>
                    I&apos;m not fully confident in this answer — would you like me to connect you
                    with a compliance officer?
                  </TextBlock>
                </Container>
              )}

              <Container style="emphasis" className="p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-teams-brand">
                  <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
                    <path d="M8 1 3 3v4c0 3.5 2 6 5 8 3-2 5-4.5 5-8V3l-5-2Zm-.4 4.4L7 8.2l-1-1a.5.5 0 0 0-.7.7l1.4 1.4a.5.5 0 0 0 .7 0l3-3.2a.5.5 0 0 0-.7-.7L7.6 5.4Z" />
                  </svg>
                  <TextBlock size="small" weight="bolder" color="accent">
                    Cited from
                  </TextBlock>
                </div>
                <FactSet
                  facts={[
                    { title: 'Policy', value: qa.citation.policy },
                    { title: 'Version', value: qa.citation.version },
                    { title: 'Effective', value: qa.citation.effective },
                    { title: 'Clause', value: qa.citation.clause },
                  ]}
                />
              </Container>

              {escalated ? (
                <TextBlock size="small" color="subtle">
                  ✅ Escalated to <strong>@compliance-officer</strong>. They&apos;ll follow up in
                  this thread.
                </TextBlock>
              ) : (
                <ActionSet>
                  <ActionSubmit title="Read Full Policy" onClick={onReadFull} />
                  <ActionSubmit
                    title="Escalate to Compliance Officer"
                    style={qa.lowConfidence ? 'positive' : 'default'}
                    onClick={() => handleEscalate(id)}
                  />
                </ActionSet>
              )}
            </AdaptiveCard>
          </div>
        )
      })}

      <div className="flex items-center gap-2 rounded-md border border-[#d1d1d1] bg-white px-2 py-2 shadow-[0_0_1px_rgb(0_0_0/0.12),0_2px_4px_rgb(0_0_0/0.08)]">
        <input
          type="text"
          className="flex-1 border-none bg-transparent text-[13px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary"
          placeholder="Ask a policy question…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Ask a policy question"
        />
        <button
          type="button"
          disabled={!input.trim()}
          className="inline-flex size-8 items-center justify-center rounded bg-teams-brand text-white transition-colors hover:bg-[#4b4fbf] disabled:cursor-not-allowed disabled:bg-[#c9cdec]"
          aria-label="Send"
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
            <path d="m1.7 1.6 12.6 6a.5.5 0 0 1 0 .9L1.7 14.5a.5.5 0 0 1-.7-.6l1.4-5.4L8 8l-5.6-.5-1.4-5.4a.5.5 0 0 1 .7-.5Z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="ml-auto max-w-[520px] rounded-lg rounded-tr-none bg-teams-bubble-mine px-3 py-2 text-[13px] leading-5 text-teams-text-primary">
      {children}
    </div>
  )
}

/* ─── Submit Evidence ────────────────────────────────────────── */

export function EmployeeEvidence({
  status,
  receiptId,
  onOpenUpload,
  onCycleStatus,
}: {
  status: EvidenceStatus
  receiptId: string | null
  onOpenUpload: () => void
  onCycleStatus: () => void
}) {
  const pillTone: 'good' | 'danger' | 'info' | 'warning' =
    status === 'accepted'
      ? 'good'
      : status === 'rejected'
        ? 'danger'
        : status === 'submitted'
          ? 'info'
          : 'warning'
  const pillLabel =
    status === 'accepted'
      ? '✅ Accepted'
      : status === 'rejected'
        ? '🔴 Rejected'
        : status === 'submitted'
          ? 'Submitted'
          : 'Pending Review'

  return (
    <AdaptiveCard variant="official">
      <OfficialBadge icon="document">Evidence request</OfficialBadge>
      <CardHeader>🛡️ Evidence required</CardHeader>
      <FactSet
        facts={[
          { title: 'Control', value: 'Access Control Review — SOC 2 CC6.1' },
          { title: 'Deadline', value: 'August 15, 2026' },
        ]}
      />
      <TextBlock>
        Please upload your access review log for <strong>Q2 2026</strong> (PDF or screenshot).
        This satisfies control <strong>CC6.1</strong> of our SOC 2 Type II audit.
      </TextBlock>

      {status === 'not-submitted' ? (
        <ActionSet>
          <ActionSubmit title="Upload Evidence" style="positive" onClick={onOpenUpload} />
        </ActionSet>
      ) : (
        <>
          <Divider />
          <TextBlock>
            ✅ <strong>Evidence received.</strong>
          </TextBlock>
          <ColumnSet>
            <Column>
              <FactSet
                facts={[
                  { title: 'Receipt ID', value: receiptId ?? '' },
                  { title: 'Submitted by', value: CURRENT_USER },
                ]}
              />
            </Column>
            <Column width="auto" className="flex items-start justify-end">
              <StatusPill tone={pillTone}>{pillLabel}</StatusPill>
            </Column>
          </ColumnSet>
          <ActionSet>
            <ActionSubmit title="Check Status" onClick={onCycleStatus} />
          </ActionSet>
          <TextBlock size="small" color="subtle">
            Click <strong>Check Status</strong> to preview status transitions (Pending → Submitted
            → Accepted).
          </TextBlock>
        </>
      )}
    </AdaptiveCard>
  )
}

/* ─── Risk Assessment ────────────────────────────────────────── */

export function EmployeeRisk({
  started,
  answers,
  completed,
  onStart,
  onAnswer,
  onComplete,
}: {
  started: boolean
  answers: RiskAnswers
  completed: boolean
  onStart: () => void
  onAnswer: (patch: Partial<RiskAnswers>) => void
  onComplete: () => void
}) {
  const answeredCount = Object.keys(answers).length
  const canComplete =
    answers.q1 !== undefined && answers.q2 !== undefined && answers.q3 !== undefined

  return (
    <AdaptiveCard>
      {!started && !completed && (
        <>
          <CardHeader>🛡️ IT Risk Assessment invitation</CardHeader>
          <TextBlock>
            <strong>Mobile Device Security</strong> — 5 questions, ~3 mins. Your responses help us
            prioritize IT controls for the fleet.
          </TextBlock>
          <ActionSet>
            <ActionSubmit title="Start Assessment" style="positive" onClick={onStart} />
          </ActionSet>
          <TextBlock size="small" color="subtle">
            Due by August 15, 2026
          </TextBlock>
        </>
      )}

      {started && !completed && (
        <>
          <ColumnSet>
            <Column>
              <TextBlock weight="bolder">🛡️ Mobile Device Security</TextBlock>
            </Column>
            <Column width="auto">
              <TextBlock size="small" color="subtle">
                Question {Math.min(answeredCount + 1, 5)} of 5
              </TextBlock>
            </Column>
          </ColumnSet>
          <ProgressBar percent={(Math.min(answeredCount, 5) / 5) * 100} />

          <div className="flex flex-col gap-2 border-t border-teams-border-subtle pt-3">
            <TextBlock weight="bolder">1. Is your work mobile device enrolled in MDM?</TextBlock>
            <InputChoicePills
              ariaLabel="MDM enrolment"
              choices={[
                { title: 'Yes', value: 'yes' },
                { title: 'No', value: 'no' },
              ]}
              value={answers.q1}
              onChange={(v) => onAnswer({ q1: v as RiskAnswers['q1'] })}
            />
            {answers.q1 === 'no' && (
              <Container style="warning" className="flex items-start gap-2 p-3">
                <svg
                  viewBox="0 0 16 16"
                  className="mt-0.5 size-4 shrink-0 text-[#c19c00]"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M7.14 2.34a1 1 0 0 1 1.72 0l5.5 9.5A1 1 0 0 1 13.5 13.5h-11a1 1 0 0 1-.86-1.66l5.5-9.5ZM8 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 1 0v-3A.5.5 0 0 0 8 6Zm0 5.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
                </svg>
                <TextBlock>
                  Would you like help enrolling your device?{' '}
                  <strong>Contact IT Support →</strong>
                </TextBlock>
              </Container>
            )}
          </div>

          <div className="flex flex-col gap-2 border-t border-teams-border-subtle pt-3">
            <TextBlock weight="bolder">2. How often do you update your device OS?</TextBlock>
            <InputChoiceRadios
              name="q2"
              ariaLabel="OS update frequency"
              choices={[
                { title: 'Automatically', value: 'auto' },
                { title: 'Monthly', value: 'monthly' },
                { title: 'Rarely', value: 'rarely' },
                { title: 'Never', value: 'never' },
              ]}
              value={answers.q2}
              onChange={(v) => onAnswer({ q2: v as RiskAnswers['q2'] })}
            />
          </div>

          <div className="flex flex-col gap-2 border-t border-teams-border-subtle pt-3">
            <TextBlock weight="bolder">
              3. Do you access company data on personal devices?
            </TextBlock>
            <InputChoicePills
              ariaLabel="Personal device access"
              choices={[
                { title: 'Yes', value: 'yes' },
                { title: 'No', value: 'no' },
                { title: 'Sometimes', value: 'sometimes' },
              ]}
              value={answers.q3}
              onChange={(v) => onAnswer({ q3: v as RiskAnswers['q3'] })}
            />
          </div>

          <Divider />
          <ActionSet>
            <ActionSubmit
              title={canComplete ? 'Submit Assessment' : 'Answer all 3 to submit'}
              style="positive"
              onClick={() => {
                if (canComplete) onComplete()
              }}
              disabled={!canComplete}
            />
          </ActionSet>
        </>
      )}

      {completed && (
        <>
          <CardHeader>✅ Assessment complete</CardHeader>
          <TextBlock>
            Your responses have been submitted. Your risk score will be available within 24
            hours.
          </TextBlock>
          <TextBlock size="small" color="subtle">
            You&apos;ll be notified in this thread when your score is ready.
          </TextBlock>
        </>
      )}
    </AdaptiveCard>
  )
}
