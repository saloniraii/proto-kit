/**
 * IT Compliance Agent — a Teams **Personal App** that opens the
 * "compliance" rail destination.  Ports the Slack app-shell's
 * IT Compliance Agent prototype (multi-persona + multi-use-case) to
 * Microsoft Teams using Adaptive-Cards-styled surfaces.
 *
 * Structure mirrors the Slack source verbatim:
 *   - Personal App Tab header (app icon, name, tagline).
 *   - Persona switcher (Employee | Compliance Officer | Manager) as
 *     a ColumnSet-style tab strip.
 *   - Pill nav per persona (ColumnSet-style pill row).
 *   - Persona-and-pill dispatch to the corresponding use-case view.
 *
 * Data + interactive states are identical to the Slack version
 * (see `./compliance/complianceData.ts`).  Interactions live at this
 * root and are threaded down into the persona components.
 */
import { useState } from 'react'
import {
  ActionSet,
  ActionSubmit,
  Divider,
  FactSet,
  InputText,
  TaskModuleModal,
  TextBlock,
} from './compliance/AdaptiveCard'
import {
  EmployeeAcknowledge,
  EmployeeAsk,
  EmployeeEvidence,
  EmployeeHome,
  EmployeeRisk,
} from './compliance/EmployeeViews'
import {
  OfficerCampaigns,
  OfficerControls,
  OfficerEvidenceReview,
  OfficerRiskPosture,
  OfficerReminders,
} from './compliance/OfficerViews'
import { ManagerReminders, ManagerTeamStatus } from './compliance/ManagerViews'
import {
  AGENT_NAME,
  AGENT_TAGLINE,
  EVIDENCE_SUBMISSIONS,
  OVERDUE_EMPLOYEES,
  PERSONA_TABS,
  PILL_NAV,
  POLICY,
  TEAM_MEMBERS,
  issueReceipt,
  type AcknowledgeReceipt,
  type EvidenceStatus,
  type Persona,
  type RiskAnswers,
} from './compliance/complianceData'

export function ComplianceAgentStage() {
  const [persona, setPersona] = useState<Persona>('employee')
  const [pill, setPill] = useState<string>('home')

  // Employee state
  const [ackReceipt, setAckReceipt] = useState<AcknowledgeReceipt | null>(null)
  const [reAckReceipt, setReAckReceipt] = useState<AcknowledgeReceipt | null>(null)
  const [isPolicyOpen, setIsPolicyOpen] = useState(false)
  const [evidenceStatus, setEvidenceStatus] = useState<EvidenceStatus>('not-submitted')
  const [evidenceReceiptId, setEvidenceReceiptId] = useState<string | null>(null)
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false)
  const [evidenceFile, setEvidenceFile] = useState<string | null>(null)
  const [evidenceNotes, setEvidenceNotes] = useState('')
  const [assessmentStarted, setAssessmentStarted] = useState(false)
  const [assessmentAnswers, setAssessmentAnswers] = useState<RiskAnswers>({})
  const [assessmentCompleted, setAssessmentCompleted] = useState(false)

  // Officer state
  const [bulkReminderSent, setBulkReminderSent] = useState(false)
  const [officerNudges, setOfficerNudges] = useState<Set<string>>(new Set())
  const [evidenceReviewState, setEvidenceReviewState] = useState<
    Record<string, 'pending' | 'accepted' | 'rejected'>
  >(() => {
    const init: Record<string, 'pending' | 'accepted' | 'rejected'> = {}
    for (const s of EVIDENCE_SUBMISSIONS) init[s.id] = s.initialStatus
    return init
  })

  // Manager state
  const [managerNudges, setManagerNudges] = useState<Set<string>>(new Set())

  // Toast
  const [toast, setToast] = useState<string | null>(null)

  function showToast(message: string) {
    setToast(message)
    setTimeout(() => setToast(null), 2400)
  }

  function switchPersona(next: Persona) {
    setPersona(next)
    setPill(PILL_NAV[next][0].id)
  }

  function handleQuickAction(id: string) {
    if (id === 'acknowledge-now') setPill('acknowledge')
    else if (id === 'ask-question') setPill('ask')
    else if (id === 'submit-evidence') setPill('evidence')
  }

  function submitEvidenceFromModal() {
    const seq = String(1 + Math.floor(Math.random() * 999)).padStart(3, '0')
    const rid = `#EVD-20260730-${seq}`
    setEvidenceReceiptId(rid)
    setEvidenceStatus('pending')
    setIsEvidenceModalOpen(false)
    showToast(`Evidence submitted. Receipt ID: ${rid}`)
  }

  function cycleEvidenceStatus() {
    setEvidenceStatus((prev) => {
      if (prev === 'pending') return 'submitted'
      if (prev === 'submitted') return 'accepted'
      return prev
    })
  }

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-teams-canvas"
      data-name="ComplianceAgentStage"
    >
      {/*
       * Personal App tab header (name + tagline + persona switcher +
       * pill nav) — a fixed strip at the top so the scrollable body
       * below can render the use-case cards without duplicating the
       * chrome per pill.
       */}
      <header className="flex flex-col gap-4 border-b border-teams-border bg-teams-surface-strong px-8 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-teams-brand text-white shadow-[0_0_1px_rgb(0_0_0/0.12),0_4px_8px_rgb(0_0_0/0.14)]"
            aria-hidden
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
              <path d="M12 2 4 5v6c0 5.25 3.5 9.75 8 12 4.5-2.25 8-6.75 8-12V5l-8-3Zm-1.1 6.6L9.5 12.3l-1.75-1.75a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.06 0l4.75-4.75a.75.75 0 0 0-1.06-1.06L10.9 8.6Z" />
            </svg>
          </span>
          <div className="min-w-0">
            <h1 className="text-[18px] font-semibold leading-6 text-teams-text-primary">
              {AGENT_NAME}
            </h1>
            <p className="text-[13px] leading-5 text-teams-text-secondary">{AGENT_TAGLINE}</p>
          </div>
        </div>

        {/* Persona switcher — ColumnSet-style tabs. */}
        <div role="tablist" aria-label="Persona" className="flex items-center gap-1">
          {PERSONA_TABS.map((tab) => {
            const isActive = tab.id === persona
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => switchPersona(tab.id)}
                className={`relative rounded-none border-b-2 px-3 py-2 text-[13px] leading-5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teams-brand/40 ${
                  isActive
                    ? 'border-teams-brand text-teams-brand'
                    : 'border-transparent text-teams-text-secondary hover:text-teams-text-primary'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Pill nav per persona. */}
        <div role="tablist" aria-label="Use case" className="flex flex-wrap items-center gap-2">
          {PILL_NAV[persona].map((p) => {
            const isActive = p.id === pill
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPill(p.id)}
                className={`rounded-full border px-3 py-1 text-[13px] font-medium leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teams-brand/40 ${
                  isActive
                    ? 'border-teams-brand bg-teams-brand-tint text-teams-brand'
                    : 'border-[#d1d1d1] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </header>

      {/* Scrollable body. */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
          {/* Employee views */}
          {persona === 'employee' && pill === 'home' && (
            <EmployeeHome onQuickAction={handleQuickAction} />
          )}
          {persona === 'employee' && pill === 'acknowledge' && (
            <EmployeeAcknowledge
              receipt={ackReceipt}
              reAckReceipt={reAckReceipt}
              onAcknowledge={() => setAckReceipt(issueReceipt('ACK'))}
              onReAcknowledge={() => setReAckReceipt(issueReceipt('ACK'))}
              onReadFull={() => setIsPolicyOpen(true)}
            />
          )}
          {persona === 'employee' && pill === 'ask' && (
            <EmployeeAsk
              onReadFull={() => setIsPolicyOpen(true)}
              onEscalate={() => showToast('Escalated to compliance officer')}
            />
          )}
          {persona === 'employee' && pill === 'evidence' && (
            <EmployeeEvidence
              status={evidenceStatus}
              receiptId={evidenceReceiptId}
              onOpenUpload={() => setIsEvidenceModalOpen(true)}
              onCycleStatus={cycleEvidenceStatus}
            />
          )}
          {persona === 'employee' && pill === 'risk' && (
            <EmployeeRisk
              started={assessmentStarted}
              answers={assessmentAnswers}
              completed={assessmentCompleted}
              onStart={() => setAssessmentStarted(true)}
              onAnswer={(patch) => setAssessmentAnswers((prev) => ({ ...prev, ...patch }))}
              onComplete={() => setAssessmentCompleted(true)}
            />
          )}

          {/* Officer views */}
          {persona === 'officer' && pill === 'campaigns' && (
            <OfficerCampaigns
              bulkReminderSent={bulkReminderSent}
              onSendBulkReminder={() => {
                setBulkReminderSent(true)
                showToast('Reminder sent to 42 overdue employees')
              }}
              onExport={(format) => showToast(`Audit log exported (${format.toUpperCase()})`)}
            />
          )}
          {persona === 'officer' && pill === 'reminders' && (
            <OfficerReminders
              nudgedIds={officerNudges}
              onNudge={(id) => {
                setOfficerNudges((prev) => {
                  const next = new Set(prev)
                  next.add(id)
                  return next
                })
                const emp = OVERDUE_EMPLOYEES.find((e) => e.id === id)
                showToast(`Reminder sent to ${emp?.name ?? 'employee'}`)
              }}
              onBulkNudge={() => {
                setOfficerNudges(new Set(OVERDUE_EMPLOYEES.map((e) => e.id)))
                showToast('Bulk reminder sent to 5 employees')
              }}
            />
          )}
          {persona === 'officer' && pill === 'evidence-review' && (
            <OfficerEvidenceReview
              reviewState={evidenceReviewState}
              onDecision={(id, decision) =>
                setEvidenceReviewState((prev) => ({ ...prev, [id]: decision }))
              }
            />
          )}
          {persona === 'officer' && pill === 'risk-posture' && <OfficerRiskPosture />}
          {persona === 'officer' && pill === 'controls' && <OfficerControls />}

          {/* Manager views */}
          {persona === 'manager' && pill === 'team-status' && (
            <ManagerTeamStatus onGoToReminders={() => setPill('manager-reminders')} />
          )}
          {persona === 'manager' && pill === 'manager-reminders' && (
            <ManagerReminders
              nudgedIds={managerNudges}
              onNudge={(id) => {
                setManagerNudges((prev) => {
                  const next = new Set(prev)
                  next.add(id)
                  return next
                })
                const emp = TEAM_MEMBERS.find((m) => m.id === id)
                showToast(`Reminder sent to ${emp?.name ?? 'report'}`)
              }}
            />
          )}
        </div>
      </div>

      {/* Full policy task-module modal. */}
      {isPolicyOpen && (
        <TaskModuleModal
          title={`${POLICY.title} ${POLICY.version}`}
          onClose={() => setIsPolicyOpen(false)}
          submitLabel={ackReceipt ? 'Close' : 'Acknowledge'}
          cancelLabel="Close"
          onSubmit={
            ackReceipt
              ? () => setIsPolicyOpen(false)
              : () => {
                  setAckReceipt(issueReceipt('ACK'))
                  setIsPolicyOpen(false)
                }
          }
        >
          <FactSet
            facts={[
              { title: 'Policy', value: 'Data Protection & Privacy Policy' },
              { title: 'Version', value: 'v2.1' },
              { title: 'Effective date', value: 'July 1, 2026' },
              { title: 'Owner', value: 'Acme Inc Compliance' },
              { title: 'Applies to', value: 'All employees & contractors' },
              { title: 'Review cadence', value: 'Annual' },
            ]}
          />
          <Divider />
          <TextBlock weight="bolder">1. Purpose</TextBlock>
          <TextBlock>
            This policy defines how Acme Inc collects, stores, uses, and shares personal data. It
            exists to protect the privacy of our customers, employees, and partners, to comply
            with applicable data-protection laws (including GDPR, CCPA, and equivalents), and to
            keep Acme&apos;s data practices consistent and trustworthy.
          </TextBlock>
          <TextBlock weight="bolder">2. Scope</TextBlock>
          <TextBlock>
            Applies to every full-time and part-time employee, contractor, intern, and third party
            who processes Acme Inc data. Covers customer data, employee data, prospect data, and
            any personal data received from integrated third-party systems.
          </TextBlock>
          <TextBlock weight="bolder">5. Retention & deletion</TextBlock>
          <TextBlock>
            Personal data is retained only as long as necessary for the business purpose that
            justified collecting it. Deletion requests from data subjects are honored within 30
            days unless a legal hold applies.
          </TextBlock>
          <TextBlock weight="bolder">6. Third-party integrations</TextBlock>
          <TextBlock>
            Before connecting any new third-party tool, submit a Data Processing Review (DPR).
            Integrations without an approved DPR and signed DPA must be disconnected within 30
            days of discovery.
          </TextBlock>
          <Divider />
          <TextBlock size="small" color="subtle">
            Version 2.1 · Effective July 1, 2026 · Questions? Ask <strong>#compliance</strong>.
          </TextBlock>
        </TaskModuleModal>
      )}

      {/* Upload-evidence task-module modal. */}
      {isEvidenceModalOpen && (
        <TaskModuleModal
          title="Upload Evidence — CC6.1 Access Control Review"
          onClose={() => setIsEvidenceModalOpen(false)}
          submitLabel="Submit"
          onSubmit={submitEvidenceFromModal}
        >
          <TextBlock>
            Upload your <strong>Q2 2026 access review log</strong> for control{' '}
            <strong>CC6.1</strong>.
          </TextBlock>

          <label className="flex cursor-pointer items-center gap-2 rounded border border-dashed border-teams-border bg-white px-3 py-3 text-[13px] leading-5 text-teams-text-primary hover:bg-teams-surface-icon-hover">
            <svg viewBox="0 0 16 16" className="size-4 text-teams-brand" fill="currentColor" aria-hidden>
              <path d="M4 1a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V5a.5.5 0 0 0-.15-.35l-3.5-3.5A.5.5 0 0 0 7 1H4Zm5 1.5V5H11.5L9 2.5ZM6 8v2a.5.5 0 0 1-1 0V8H3a.5.5 0 0 1 0-1h2V5a.5.5 0 0 1 1 0v2h2a.5.5 0 0 1 0 1H6Z" />
            </svg>
            <span className="flex-1 truncate">
              {evidenceFile ?? 'Choose file (PDF or image)'}
            </span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,image/*"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) setEvidenceFile(f.name)
              }}
            />
          </label>

          <InputText
            label="Notes (optional)"
            placeholder="Anything the reviewer should know about this evidence?"
            value={evidenceNotes}
            onChange={setEvidenceNotes}
            isMultiline
            rows={3}
          />

          {/* Cancel intentionally handled by the modal footer; keeps a
              second Cancel out of the body per Fluent guidance. */}
          <ActionSet>
            <ActionSubmit
              title="Submit"
              style="positive"
              onClick={submitEvidenceFromModal}
              disabled={!evidenceFile}
            />
          </ActionSet>
        </TaskModuleModal>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 rounded-md bg-[#2c2c2c] px-4 py-2 text-[13px] leading-5 text-white shadow-[0_8px_16px_rgb(0_0_0/0.24)]"
        >
          {toast}
        </div>
      )}
    </main>
  )
}
