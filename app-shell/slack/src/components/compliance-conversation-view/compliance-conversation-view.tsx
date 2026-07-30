import { useState, type ReactNode } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import {
  ActionsBlock,
  ContextBlock,
  DividerBlock,
  HeaderBlock,
  SectionBlock,
  type MessageBlock,
} from '@slack/components/block-kit';
import { Modal } from '@slack/components/modal/modal';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './compliance-conversation-view.module.css';

// ─── Agent constants ──────────────────────────────────────────────────────

const AGENT_NAME = 'IT Compliance Agent';
const AGENT_TAGLINE =
  'Your compliance co-pilot — policies, acknowledgements, and evidence, all in one place';
const AGENT_ICON: IconName = 'verified-filled';
const CURRENT_USER = 'Sarah Chen';

// ─── Persona + pill navigation ────────────────────────────────────────────

type Persona = 'employee' | 'officer' | 'manager';

const PERSONA_TABS: { id: Persona; label: string }[] = [
  { id: 'employee', label: 'Employee' },
  { id: 'officer', label: 'Compliance Officer' },
  { id: 'manager', label: 'Manager' },
];

interface PillDef {
  id: string;
  label: string;
}

const PILL_NAV: Record<Persona, PillDef[]> = {
  employee: [
    { id: 'home', label: 'Home' },
    { id: 'acknowledge', label: 'Acknowledge Policy' },
    { id: 'ask', label: 'Ask a Question' },
    { id: 'evidence', label: 'Submit Evidence' },
    { id: 'risk', label: 'Risk Assessment' },
  ],
  officer: [
    { id: 'campaigns', label: 'Campaign Dashboard' },
    { id: 'reminders', label: 'Send Reminders' },
    { id: 'evidence-review', label: 'Evidence Review' },
    { id: 'risk-posture', label: 'Risk Posture' },
    { id: 'controls', label: 'Controls Coverage' },
  ],
  manager: [
    { id: 'team-status', label: 'My Team Status' },
    { id: 'manager-reminders', label: 'Send Reminders' },
  ],
};

// ─── Data ─────────────────────────────────────────────────────────────────

const POLICY = {
  title: 'Data Protection & Privacy Policy',
  version: 'v2.1',
  effectiveDate: 'July 1, 2026',
  summary:
    'This policy explains how we collect, store, and share personal data across Acme Inc systems. It applies to every employee and contractor and covers customer data, employee data, and third-party integrations. Read it once, follow it always — if in doubt, ask #compliance.',
  updatedDate: 'July 28, 2026',
  changeSummary:
    'Section 6 (third-party integrations) now requires a signed DPA on file before connection, and Section 5 shortens the default retention window from 60 days to 30 days for deletion requests.',
};

const OVERDUE_EMPLOYEES = [
  { id: 'emp-alex', name: 'Alex Johnson', daysOverdue: 12 },
  { id: 'emp-maria', name: 'Maria Chen', daysOverdue: 9 },
  { id: 'emp-david', name: 'David Park', daysOverdue: 6 },
  { id: 'emp-james', name: 'James Wilson', daysOverdue: 4 },
  { id: 'emp-priya', name: 'Priya Patel', daysOverdue: 2 },
];

interface TeamMember {
  id: string;
  name: string;
  status: 'complete' | 'overdue' | 'pending';
  detail: string;
  overdueItem?: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  { id: 'tm-sarah', name: 'Sarah Chen', status: 'complete', detail: 'All complete' },
  {
    id: 'tm-alex',
    name: 'Alex Johnson',
    status: 'overdue',
    detail: '1 overdue',
    overdueItem: 'Data Protection Policy v2.1',
  },
  {
    id: 'tm-maria',
    name: 'Maria Chen',
    status: 'overdue',
    detail: '2 overdue',
    overdueItem: 'Data Protection Policy v2.1 + Access Control Review',
  },
  {
    id: 'tm-david',
    name: 'David Park',
    status: 'pending',
    detail: '1 pending — Evidence due Aug 15',
  },
  { id: 'tm-priya', name: 'Priya Patel', status: 'complete', detail: 'All complete' },
];

interface EvidenceSubmission {
  id: string;
  title: string;
  submittedBy: string;
  submittedDate: string;
  initialStatus: 'pending' | 'accepted';
}

const EVIDENCE_SUBMISSIONS: EvidenceSubmission[] = [
  {
    id: 'evd-1',
    title: 'Access Control Review — Q2 2026 log',
    submittedBy: 'Sarah Chen',
    submittedDate: 'July 30, 2026',
    initialStatus: 'pending',
  },
  {
    id: 'evd-2',
    title: 'Vulnerability Scan Results — SonarQube',
    submittedBy: 'CI/CD pipeline (automated)',
    submittedDate: 'July 29, 2026',
    initialStatus: 'pending',
  },
  {
    id: 'evd-3',
    title: 'Mobile Device Enrollment Report',
    submittedBy: 'James Wilson',
    submittedDate: 'July 28, 2026',
    initialStatus: 'accepted',
  },
];

const FULL_POLICY_BLOCKS: MessageBlock[] = [
  {
    type: 'section',
    fields: [
      { label: 'Policy', value: 'Data Protection & Privacy Policy' },
      { label: 'Version', value: 'v2.1' },
      { label: 'Effective date', value: 'July 1, 2026' },
      { label: 'Owner', value: 'Acme Inc Compliance' },
      { label: 'Applies to', value: 'All employees & contractors' },
      { label: 'Review cadence', value: 'Annual' },
    ],
  },
  { type: 'divider' },
  { type: 'header', text: '1. Purpose' },
  {
    type: 'rich_text',
    content: (
      <p>
        This policy defines how Acme Inc collects, stores, uses, and shares personal data. It
        exists to protect the privacy of our customers, employees, and partners, to comply with
        applicable data-protection laws (including GDPR, CCPA, and equivalents), and to keep
        Acme's data practices consistent and trustworthy.
      </p>
    ),
  },
  { type: 'header', text: '2. Scope' },
  {
    type: 'rich_text',
    content: (
      <p>
        Applies to every full-time and part-time employee, contractor, intern, and third party
        who processes Acme Inc data. Covers customer data, employee data, prospect data, and
        any personal data received from integrated third-party systems.
      </p>
    ),
  },
  { type: 'header', text: '5. Retention & deletion' },
  {
    type: 'rich_text',
    content: (
      <p>
        Personal data is retained only as long as necessary for the business purpose that
        justified collecting it. Deletion requests from data subjects are honored within 30 days
        unless a legal hold applies.
      </p>
    ),
  },
  { type: 'header', text: '6. Third-party integrations' },
  {
    type: 'rich_text',
    content: (
      <p>
        Before connecting any new third-party tool, submit a Data Processing Review (DPR).
        Integrations without an approved DPR and signed DPA must be disconnected within 30 days
        of discovery.
      </p>
    ),
  },
  { type: 'divider' },
  {
    type: 'context',
    elements: [
      <span key="v">Version 2.1</span>,
      <span key="e">Effective July 1, 2026</span>,
      <span key="q">
        Questions? Ask <strong>#compliance</strong>.
      </span>,
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────

function formatMessageTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');
}

// ─── Message bubble wrapper ───────────────────────────────────────────────

function AgentMessage({ timestamp, children }: { timestamp: string; children: ReactNode }) {
  return (
    <div className={styles.message}>
      <div className={styles.avatar} aria-hidden="true">
        <SvgIcon name={AGENT_ICON} size="inherit" />
      </div>
      <div className={styles.messageBody}>
        <div className={styles.authorRow}>
          <span className={styles.authorName}>{AGENT_NAME}</span>
          <span className={styles.appBadge}>APP</span>
          <span className={styles.timestamp}>{timestamp}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function UserMessage({ timestamp, children }: { timestamp: string; children: ReactNode }) {
  return (
    <div className={styles.message}>
      <div className={styles.userAvatar} aria-hidden="true">
        {initials(CURRENT_USER)}
      </div>
      <div className={styles.messageBody}>
        <div className={styles.authorRow}>
          <span className={styles.authorName}>{CURRENT_USER}</span>
          <span className={styles.timestamp}>{timestamp}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// EMPLOYEE VIEWS
// ═══════════════════════════════════════════════════════════════════════════

function EmployeeHome({
  timestamp,
  onQuickAction,
}: {
  timestamp: string;
  onQuickAction: (id: string) => void;
}) {
  return (
    <>
      <AgentMessage timestamp={timestamp}>
        <div className={styles.card}>
          <HeaderBlock text={`🛡️ Hi Sarah, here's your compliance status`} />

          <div className={styles.statusList}>
            <div className={`${styles.statusCard} ${styles.statusCardOverdue}`}>
              <span className={styles.statusEmoji}>🔴</span>
              <div className={styles.statusMeta}>
                <span className={styles.statusLabel}>Overdue</span>
                <span className={styles.statusDetail}>
                  Data Protection Policy v2.1 acknowledgement — due July 15
                </span>
              </div>
            </div>
            <div className={`${styles.statusCard} ${styles.statusCardPending}`}>
              <span className={styles.statusEmoji}>🟡</span>
              <div className={styles.statusMeta}>
                <span className={styles.statusLabel}>Pending</span>
                <span className={styles.statusDetail}>
                  Access Control Review evidence — due Aug 15
                </span>
              </div>
            </div>
            <div className={`${styles.statusCard} ${styles.statusCardComplete}`}>
              <span className={styles.statusEmoji}>✅</span>
              <div className={styles.statusMeta}>
                <span className={styles.statusLabel}>Completed</span>
                <span className={styles.statusDetail}>3 acknowledgements this quarter</span>
              </div>
            </div>
          </div>

          <DividerBlock />

          <SectionBlock
            text={<p className={styles.leadText}>Quick actions</p>}
          />

          <ActionsBlock
            buttons={[
              { id: 'acknowledge-now', label: 'Acknowledge Now', variant: 'primary' },
              { id: 'ask-question', label: 'Ask a Question', variant: 'default' },
              { id: 'submit-evidence', label: 'Submit Evidence', variant: 'default' },
            ]}
            onPick={onQuickAction}
          />
        </div>
      </AgentMessage>

      <AgentMessage timestamp={timestamp}>
        <div className={`${styles.card} ${styles.cardNudge}`}>
          <SectionBlock
            text={
              <p className={styles.leadText}>
                <strong>Heads up</strong> — your Data Protection Policy acknowledgement is{' '}
                <strong>overdue</strong>. Acknowledge now to stay compliant.
              </p>
            }
          />
          <ActionsBlock
            buttons={[
              { id: 'acknowledge-now', label: 'Acknowledge Now', variant: 'primary' },
            ]}
            onPick={onQuickAction}
          />
        </div>
      </AgentMessage>
    </>
  );
}

interface AcknowledgeReceipt {
  date: string;
  receiptId: string;
}

function EmployeeAcknowledge({
  timestamp,
  receipt,
  reAckReceipt,
  onAcknowledge,
  onReAcknowledge,
  onReadFull,
}: {
  timestamp: string;
  receipt: AcknowledgeReceipt | null;
  reAckReceipt: AcknowledgeReceipt | null;
  onAcknowledge: () => void;
  onReAcknowledge: () => void;
  onReadFull: () => void;
}) {
  return (
    <>
      <AgentMessage timestamp={timestamp}>
        <div className={`${styles.card} ${styles.cardOfficial}`}>
          <div className={styles.officialBadge}>
            <SvgIcon name="verified-filled" size="16" />
            Official compliance notification
          </div>

          {!receipt ? (
            <>
              <HeaderBlock text="🛡️ Policy acknowledgement required" />

              <SectionBlock
                fields={[
                  { label: 'Policy', value: POLICY.title },
                  { label: 'Version', value: POLICY.version },
                  { label: 'Effective date', value: POLICY.effectiveDate },
                ]}
              />

              <DividerBlock />

              <SectionBlock
                text={<p className={styles.summaryText}>{POLICY.summary}</p>}
              />

              <ActionsBlock
                buttons={[
                  { id: 'acknowledge', label: 'Acknowledge', variant: 'primary' },
                  { id: 'read-full', label: 'Read Full Policy', variant: 'default' },
                ]}
                onPick={(id) => {
                  if (id === 'acknowledge') onAcknowledge();
                  else if (id === 'read-full') onReadFull();
                }}
              />

              <ContextBlock
                elements={[
                  <span key="due">
                    Due before <strong>{POLICY.effectiveDate}</strong>
                  </span>,
                  <span key="who">Sent to @{CURRENT_USER}</span>,
                ]}
              />
            </>
          ) : (
            <>
              <HeaderBlock text="✅ Acknowledged" />
              <SectionBlock
                text={
                  <p className={styles.confirmationText}>
                    You acknowledged this policy on <strong>{receipt.date}</strong>.
                  </p>
                }
              />
              <SectionBlock
                fields={[
                  { label: 'Policy', value: `${POLICY.title} ${POLICY.version}` },
                  { label: 'Receipt ID', value: receipt.receiptId },
                  { label: 'Acknowledged by', value: CURRENT_USER },
                ]}
              />
              <ContextBlock
                elements={[
                  <span key="record">
                    A record of this acknowledgement has been filed with Acme Inc Compliance.
                  </span>,
                ]}
              />
            </>
          )}
        </div>
      </AgentMessage>

      <AgentMessage timestamp={timestamp}>
        <div className={`${styles.card} ${styles.cardOfficial}`}>
          <div className={styles.officialBadge}>
            <SvgIcon name="warning-filled" size="16" />
            Re-acknowledgement required
          </div>

          {!reAckReceipt ? (
            <>
              <HeaderBlock text="🛡️ This policy was updated" />
              <SectionBlock
                text={
                  <p className={styles.leadText}>
                    <strong>{POLICY.title} {POLICY.version}</strong> was updated on{' '}
                    <strong>{POLICY.updatedDate}</strong>. Here's what changed:
                  </p>
                }
              />
              <SectionBlock
                text={<p className={styles.summaryText}>{POLICY.changeSummary}</p>}
              />
              <ContextBlock
                elements={[
                  <span key="ask">Please re-acknowledge to confirm you've read the updates.</span>,
                ]}
              />
              <ActionsBlock
                buttons={[
                  { id: 're-acknowledge', label: 'Acknowledge', variant: 'primary' },
                  { id: 'read-full-2', label: 'Read Full Policy', variant: 'default' },
                ]}
                onPick={(id) => {
                  if (id === 're-acknowledge') onReAcknowledge();
                  else if (id === 'read-full-2') onReadFull();
                }}
              />
            </>
          ) : (
            <>
              <HeaderBlock text="✅ Re-acknowledged" />
              <SectionBlock
                text={
                  <p className={styles.confirmationText}>
                    You re-acknowledged the updated policy on{' '}
                    <strong>{reAckReceipt.date}</strong>.
                  </p>
                }
              />
              <SectionBlock
                fields={[
                  { label: 'Version', value: POLICY.version },
                  { label: 'Receipt ID', value: reAckReceipt.receiptId },
                ]}
              />
            </>
          )}
        </div>
      </AgentMessage>
    </>
  );
}

interface QAExchange {
  question: string;
  answer: string;
  citation: { policy: string; version: string; effective: string; clause: string };
  lowConfidence?: boolean;
}

const SEED_QA: QAExchange[] = [
  {
    question: 'What is our data retention policy?',
    answer:
      'Personal data is retained only as long as necessary for the business purpose that justified collecting it. Default retention periods are published in the Data Retention Schedule, and deletion requests are honored within 30 days unless a legal hold applies.',
    citation: {
      policy: 'Data Protection & Privacy Policy',
      version: 'v2.1',
      effective: 'July 1, 2026',
      clause: '§ 5 — Retention & deletion',
    },
  },
  {
    question: 'Can I store customer data on personal devices?',
    answer:
      'No. Customer data must live in sanctioned platforms (Salesforce, Slack Enterprise Grid, Google Workspace, and the Acme Data Platform). Never move production data onto personal laptops, USB drives, or unapproved SaaS tools.',
    citation: {
      policy: 'Data Protection & Privacy Policy',
      version: 'v2.1',
      effective: 'July 1, 2026',
      clause: '§ 4.2 — Storage in approved systems',
    },
  },
];

const LOW_CONF_QA: QAExchange = {
  question: 'Can I share a customer\'s email address with an external partner analytics firm?',
  answer:
    'External sharing of customer PII generally requires a signed DPA and an approved DPR. Your exact case depends on whether the partner is already listed as an approved sub-processor.',
  citation: {
    policy: 'Data Protection & Privacy Policy',
    version: 'v2.1',
    effective: 'July 1, 2026',
    clause: '§ 6 — Third-party integrations',
  },
  lowConfidence: true,
};

function EmployeeAsk({
  timestamp,
  onReadFull,
  onEscalate,
}: {
  timestamp: string;
  onReadFull: () => void;
  onEscalate: () => void;
}) {
  const [input, setInput] = useState('');
  const [escalatedIds, setEscalatedIds] = useState<Set<string>>(new Set());

  const exchanges = [...SEED_QA, LOW_CONF_QA];

  function handleEscalate(id: string) {
    setEscalatedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    onEscalate();
  }

  return (
    <>
      {exchanges.map((qa, idx) => {
        const id = `qa-${idx}`;
        const escalated = escalatedIds.has(id);
        return (
          <div key={id}>
            <UserMessage timestamp={timestamp}>
              <div className={styles.plainMessage}>{qa.question}</div>
            </UserMessage>

            <AgentMessage timestamp={timestamp}>
              <div className={styles.card}>
                <SectionBlock
                  text={<p className={styles.leadText}>{qa.answer}</p>}
                />

                {qa.lowConfidence && (
                  <div className={styles.lowConfidenceBanner}>
                    <SvgIcon name="warning-filled" size="16" />
                    <span>
                      I'm not fully confident in this answer — would you like me to connect you
                      with a compliance officer?
                    </span>
                  </div>
                )}

                <div className={styles.citationBlock}>
                  <div className={styles.citationHeader}>
                    <SvgIcon name="verified-filled" size="16" />
                    <span>Cited from</span>
                  </div>
                  <div className={styles.citationFields}>
                    <div className={styles.citationField}>
                      <span className={styles.citationLabel}>Policy</span>
                      <span className={styles.citationValue}>{qa.citation.policy}</span>
                    </div>
                    <div className={styles.citationField}>
                      <span className={styles.citationLabel}>Version</span>
                      <span className={styles.citationValue}>{qa.citation.version}</span>
                    </div>
                    <div className={styles.citationField}>
                      <span className={styles.citationLabel}>Effective</span>
                      <span className={styles.citationValue}>{qa.citation.effective}</span>
                    </div>
                    <div className={styles.citationField}>
                      <span className={styles.citationLabel}>Clause</span>
                      <span className={styles.citationValue}>{qa.citation.clause}</span>
                    </div>
                  </div>
                </div>

                {escalated ? (
                  <ContextBlock
                    elements={[
                      <span key="e">
                        ✅ Escalated to <strong>@compliance-officer</strong>. They'll follow up
                        in this thread.
                      </span>,
                    ]}
                  />
                ) : (
                  <ActionsBlock
                    buttons={[
                      { id: 'read-full', label: 'Read Full Policy', variant: 'default' },
                      {
                        id: 'escalate',
                        label: 'Escalate to Compliance Officer',
                        variant: qa.lowConfidence ? 'primary' : 'default',
                      },
                    ]}
                    onPick={(pickId) => {
                      if (pickId === 'read-full') onReadFull();
                      else if (pickId === 'escalate') handleEscalate(id);
                    }}
                  />
                )}
              </div>
            </AgentMessage>
          </div>
        );
      })}

      <div className={styles.qaInputRow}>
        <input
          type="text"
          className={styles.qaInput}
          placeholder="Ask a policy question…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="button" className={styles.qaSend} disabled={!input.trim()}>
          <SvgIcon name="send-filled" size="16" />
        </button>
      </div>
    </>
  );
}

type EvidenceStatus = 'not-submitted' | 'pending' | 'submitted' | 'accepted' | 'rejected';

function EmployeeEvidence({
  timestamp,
  status,
  receiptId,
  onOpenUpload,
  onCycleStatus,
}: {
  timestamp: string;
  status: EvidenceStatus;
  receiptId: string | null;
  onOpenUpload: () => void;
  onCycleStatus: () => void;
}) {
  const pillClass =
    status === 'accepted'
      ? styles.statusPillOk
      : status === 'rejected'
      ? styles.statusPillDanger
      : status === 'submitted'
      ? styles.statusPillInfo
      : styles.statusPillWarning;

  const pillLabel =
    status === 'accepted'
      ? '✅ Accepted'
      : status === 'rejected'
      ? '🔴 Rejected'
      : status === 'submitted'
      ? 'Submitted'
      : 'Pending Review';

  return (
    <AgentMessage timestamp={timestamp}>
      <div className={`${styles.card} ${styles.cardOfficial}`}>
        <div className={styles.officialBadge}>
          <SvgIcon name="document" size="16" />
          Evidence request
        </div>

        <HeaderBlock text="🛡️ Evidence required" />

        <SectionBlock
          fields={[
            { label: 'Control', value: 'Access Control Review — SOC 2 CC6.1' },
            { label: 'Deadline', value: 'August 15, 2026' },
          ]}
        />

        <SectionBlock
          text={
            <p className={styles.leadText}>
              Please upload your access review log for <strong>Q2 2026</strong> (PDF or
              screenshot). This satisfies control <strong>CC6.1</strong> of our SOC 2 Type II
              audit.
            </p>
          }
        />

        {status === 'not-submitted' ? (
          <ActionsBlock
            buttons={[{ id: 'upload', label: 'Upload Evidence', variant: 'primary' }]}
            onPick={onOpenUpload}
          />
        ) : (
          <>
            <DividerBlock />
            <SectionBlock
              text={
                <p className={styles.confirmationText}>
                  ✅ <strong>Evidence received.</strong>
                </p>
              }
            />
            <SectionBlock
              fields={[
                { label: 'Receipt ID', value: receiptId ?? '' },
                { label: 'Submitted by', value: CURRENT_USER },
              ]}
              accessory={<span className={`${styles.statusPill} ${pillClass}`}>{pillLabel}</span>}
            />
            <ActionsBlock
              buttons={[{ id: 'check', label: 'Check Status', variant: 'default' }]}
              onPick={onCycleStatus}
            />
            <ContextBlock
              elements={[
                <span key="c">
                  Click <strong>Check Status</strong> to preview status transitions
                  (Pending → Submitted → Accepted).
                </span>,
              ]}
            />
          </>
        )}
      </div>
    </AgentMessage>
  );
}

interface RiskAnswers {
  q1?: 'yes' | 'no';
  q2?: 'auto' | 'monthly' | 'rarely' | 'never';
  q3?: 'yes' | 'no' | 'sometimes';
}

function EmployeeRisk({
  timestamp,
  started,
  answers,
  completed,
  onStart,
  onAnswer,
  onComplete,
}: {
  timestamp: string;
  started: boolean;
  answers: RiskAnswers;
  completed: boolean;
  onStart: () => void;
  onAnswer: (patch: Partial<RiskAnswers>) => void;
  onComplete: () => void;
}) {
  const answeredCount = Object.keys(answers).length;
  const canComplete = answers.q1 !== undefined && answers.q2 !== undefined && answers.q3 !== undefined;

  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        {!started && !completed && (
          <>
            <HeaderBlock text="🛡️ IT Risk Assessment invitation" />
            <SectionBlock
              text={
                <p className={styles.leadText}>
                  <strong>Mobile Device Security</strong> — 5 questions, ~3 mins. Your responses
                  help us prioritize IT controls for the fleet.
                </p>
              }
            />
            <ActionsBlock
              buttons={[{ id: 'start', label: 'Start Assessment', variant: 'primary' }]}
              onPick={onStart}
            />
            <ContextBlock
              elements={[<span key="d">Due by August 15, 2026</span>]}
            />
          </>
        )}

        {started && !completed && (
          <>
            <div className={styles.assessmentHeader}>
              <span className={styles.assessmentTitle}>🛡️ Mobile Device Security</span>
              <span className={styles.assessmentProgress}>
                Question {Math.min(answeredCount + 1, 5)} of 5
              </span>
            </div>

            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${(Math.min(answeredCount, 5) / 5) * 100}%` }}
              />
            </div>

            <div className={styles.question}>
              <span className={styles.questionText}>
                1. Is your work mobile device enrolled in MDM?
              </span>
              <div className={styles.yesNoRow}>
                <button
                  type="button"
                  className={`${styles.pillOption} ${
                    answers.q1 === 'yes' ? styles.pillOptionActive : ''
                  }`}
                  onClick={() => onAnswer({ q1: 'yes' })}
                >
                  Yes
                </button>
                <button
                  type="button"
                  className={`${styles.pillOption} ${
                    answers.q1 === 'no' ? styles.pillOptionActive : ''
                  }`}
                  onClick={() => onAnswer({ q1: 'no' })}
                >
                  No
                </button>
              </div>
              {answers.q1 === 'no' && (
                <div className={styles.followUp}>
                  <SvgIcon name="warning-filled" size="16" />
                  <span>
                    Would you like help enrolling your device?{' '}
                    <strong>Contact IT Support →</strong>
                  </span>
                </div>
              )}
            </div>

            <div className={styles.question}>
              <span className={styles.questionText}>
                2. How often do you update your device OS?
              </span>
              <div className={styles.radioList}>
                {[
                  { id: 'auto', label: 'Automatically' },
                  { id: 'monthly', label: 'Monthly' },
                  { id: 'rarely', label: 'Rarely' },
                  { id: 'never', label: 'Never' },
                ].map((opt) => (
                  <label key={opt.id} className={styles.radioOption}>
                    <input
                      type="radio"
                      name="q2"
                      checked={answers.q2 === (opt.id as RiskAnswers['q2'])}
                      onChange={() => onAnswer({ q2: opt.id as RiskAnswers['q2'] })}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.question}>
              <span className={styles.questionText}>
                3. Do you access company data on personal devices?
              </span>
              <div className={styles.yesNoRow}>
                {[
                  { id: 'yes', label: 'Yes' },
                  { id: 'no', label: 'No' },
                  { id: 'sometimes', label: 'Sometimes' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.pillOption} ${
                      answers.q3 === (opt.id as RiskAnswers['q3']) ? styles.pillOptionActive : ''
                    }`}
                    onClick={() => onAnswer({ q3: opt.id as RiskAnswers['q3'] })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <DividerBlock />

            <ActionsBlock
              buttons={[
                {
                  id: 'submit-assessment',
                  label: canComplete ? 'Submit Assessment' : 'Answer all 3 to submit',
                  variant: 'primary',
                },
              ]}
              onPick={() => {
                if (canComplete) onComplete();
              }}
            />
          </>
        )}

        {completed && (
          <>
            <HeaderBlock text="✅ Assessment complete" />
            <SectionBlock
              text={
                <p className={styles.confirmationText}>
                  Your responses have been submitted. Your risk score will be available within
                  24 hours.
                </p>
              }
            />
            <ContextBlock
              elements={[
                <span key="a">
                  You'll be notified in this thread when your score is ready.
                </span>,
              ]}
            />
          </>
        )}
      </div>
    </AgentMessage>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPLIANCE OFFICER VIEWS
// ═══════════════════════════════════════════════════════════════════════════

function OfficerCampaigns({
  timestamp,
  bulkReminderSent,
  onSendBulkReminder,
  onExport,
}: {
  timestamp: string;
  bulkReminderSent: boolean;
  onSendBulkReminder: () => void;
  onExport: (format: 'csv' | 'pdf') => void;
}) {
  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <HeaderBlock text="🛡️ Active Campaigns" />

        <div className={styles.campaignCard}>
          <div className={styles.campaignHeader}>
            <span className={styles.campaignName}>Data Protection & Privacy Policy v2.1</span>
            <span className={`${styles.statusPill} ${styles.statusPillInfo}`}>In progress</span>
          </div>

          <div className={styles.campaignStats}>
            <div className={styles.campaignStat}>
              <span className={styles.campaignStatValue}>847</span>
              <span className={styles.campaignStatLabel}>Sent</span>
            </div>
            <div className={styles.campaignStat}>
              <span className={styles.campaignStatValue}>612</span>
              <span className={styles.campaignStatLabel}>Acknowledged</span>
            </div>
            <div className={styles.campaignStat}>
              <span className={styles.campaignStatValue}>235</span>
              <span className={styles.campaignStatLabel}>Pending</span>
            </div>
            <div className={`${styles.campaignStat} ${styles.campaignStatDanger}`}>
              <span className={styles.campaignStatValue}>42</span>
              <span className={styles.campaignStatLabel}>Overdue</span>
            </div>
          </div>

          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: '72%' }} />
          </div>
          <span className={styles.progressLabel}>72% acknowledged</span>

          <DividerBlock />

          <ActionsBlock
            buttons={[
              {
                id: 'bulk-reminder',
                label: bulkReminderSent
                  ? '✅ Reminder sent to 42 overdue'
                  : 'Send Reminder to All Overdue',
                variant: 'primary',
              },
              { id: 'export-csv', label: 'Export Audit Log (CSV)', variant: 'default' },
              { id: 'export-pdf', label: 'Export Audit Log (PDF)', variant: 'default' },
            ]}
            onPick={(id) => {
              if (id === 'bulk-reminder') onSendBulkReminder();
              else if (id === 'export-csv') onExport('csv');
              else if (id === 'export-pdf') onExport('pdf');
            }}
          />
        </div>
      </div>
    </AgentMessage>
  );
}

function OfficerReminders({
  timestamp,
  nudgedIds,
  onNudge,
  onBulkNudge,
}: {
  timestamp: string;
  nudgedIds: Set<string>;
  onNudge: (id: string) => void;
  onBulkNudge: () => void;
}) {
  const allNudged = OVERDUE_EMPLOYEES.every((e) => nudgedIds.has(e.id));
  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <div className={styles.rowSpaceBetween}>
          <HeaderBlock text="🛡️ Overdue — Data Protection Policy v2.1" />
          <button
            type="button"
            className={styles.bulkNudgeButton}
            onClick={onBulkNudge}
            disabled={allNudged}
          >
            {allNudged ? 'All Nudged' : 'Send Bulk Reminder'}
          </button>
        </div>

        <div className={styles.teamList}>
          {OVERDUE_EMPLOYEES.map((emp) => {
            const wasNudged = nudgedIds.has(emp.id);
            return (
              <div key={emp.id} className={styles.teamRow}>
                <div className={styles.teamAvatar} aria-hidden="true">
                  {initials(emp.name)}
                </div>
                <div className={styles.teamMeta}>
                  <span className={styles.teamName}>{emp.name}</span>
                  {wasNudged && (
                    <span className={styles.teamDetail}>
                      ✅ Reminder sent to {emp.name} via Slack DM
                    </span>
                  )}
                  {!wasNudged && (
                    <span className={styles.teamDetail}>
                      🔴 Overdue — Data Protection Policy v2.1
                    </span>
                  )}
                </div>
                <span className={`${styles.statusPill} ${styles.statusPillDanger}`}>
                  {emp.daysOverdue}d overdue
                </span>
                <button
                  type="button"
                  className={styles.nudgeButton}
                  disabled={wasNudged}
                  onClick={() => onNudge(emp.id)}
                >
                  {wasNudged ? 'Nudged' : 'Nudge'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </AgentMessage>
  );
}

function OfficerEvidenceReview({
  timestamp,
  reviewState,
  onDecision,
}: {
  timestamp: string;
  reviewState: Record<string, 'pending' | 'accepted' | 'rejected'>;
  onDecision: (id: string, decision: 'accepted' | 'rejected') => void;
}) {
  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <HeaderBlock text="🛡️ Recent evidence submissions" />

        <div className={styles.evidenceList}>
          {EVIDENCE_SUBMISSIONS.map((sub) => {
            const state = reviewState[sub.id];
            const isAccepted = state === 'accepted';
            const isRejected = state === 'rejected';
            const isPending = state === 'pending';
            return (
              <div key={sub.id} className={styles.evidenceRow}>
                <div className={styles.evidenceMeta}>
                  <span className={styles.evidenceName}>{sub.title}</span>
                  <span className={styles.evidenceDetail}>
                    Submitted by {sub.submittedBy} · {sub.submittedDate}
                  </span>
                </div>

                {isAccepted && (
                  <span className={`${styles.statusPill} ${styles.statusPillOk}`}>
                    ✅ Accepted
                  </span>
                )}
                {isRejected && (
                  <span className={`${styles.statusPill} ${styles.statusPillDanger}`}>
                    🔴 Rejected
                  </span>
                )}

                {isPending && (
                  <div className={styles.evidenceActions}>
                    <button
                      type="button"
                      className={`${styles.nudgeButton} ${styles.nudgeButtonPrimary}`}
                      onClick={() => onDecision(sub.id, 'accepted')}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className={styles.nudgeButton}
                      onClick={() => onDecision(sub.id, 'rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AgentMessage>
  );
}

function OfficerRiskPosture({ timestamp }: { timestamp: string }) {
  const risks = [
    { name: 'Patching Risk', score: 62, level: 'Medium' as const },
    { name: 'Mobile Device Risk', score: 78, level: 'High' as const },
    { name: 'Access Control Risk', score: 34, level: 'Low' as const },
  ];

  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <HeaderBlock text="🛡️ Current IT Risk Posture" />
        <ContextBlock
          elements={[<span key="d">As of July 30, 2026 · updated daily</span>]}
        />

        <div className={styles.riskList}>
          {risks.map((r) => {
            const pillClass =
              r.level === 'High'
                ? styles.statusPillDanger
                : r.level === 'Medium'
                ? styles.statusPillWarning
                : styles.statusPillOk;
            const fillClass =
              r.level === 'High'
                ? styles.progressFillDanger
                : r.level === 'Medium'
                ? styles.progressFillWarning
                : styles.progressFillOk;
            return (
              <div key={r.name} className={styles.riskRow}>
                <div className={styles.riskMeta}>
                  <span className={styles.riskName}>{r.name}</span>
                  <span className={styles.riskScore}>{r.score}/100</span>
                </div>
                <div className={styles.progressBar}>
                  <div
                    className={`${styles.progressFill} ${fillClass}`}
                    style={{ width: `${r.score}%` }}
                  />
                </div>
                <span className={`${styles.statusPill} ${pillClass}`}>{r.level}</span>
              </div>
            );
          })}
        </div>

        <DividerBlock />

        <div className={styles.aiSummaryBlock}>
          <div className={styles.aiSummaryHeader}>
            <SvgIcon name="ai-agents-filled" size="16" />
            <span>AI-generated summary</span>
          </div>
          <p className={styles.aiSummaryText}>
            Your highest risk area is <strong>Mobile Device Security</strong>, driven by 23% of
            employees not enrolled in MDM. Recommended control:{' '}
            <strong>enforce MDM enrollment policy</strong> across all corporate-issued and
            personal devices accessing company data.
          </p>
        </div>

        <ActionsBlock
          buttons={[{ id: 'view-risk', label: 'View Full Risk Report', variant: 'primary' }]}
        />
      </div>
    </AgentMessage>
  );
}

function OfficerControls({ timestamp }: { timestamp: string }) {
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
  ];

  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <HeaderBlock text="🛡️ AI Controls Coverage Analysis — SOC 2 Type II" />

        <div className={styles.coverageSummary}>
          <div className={styles.coverageValue}>42 / 61</div>
          <div className={styles.coverageMeta}>
            <span className={styles.coverageLabel}>Controls mapped</span>
            <span className={styles.coverageDetail}>69% coverage</span>
          </div>
        </div>

        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: '69%' }} />
        </div>

        <DividerBlock />

        <div className={styles.controlsList}>
          {controls.map((c) => {
            const isGap = c.status === 'gap';
            return (
              <div key={c.code} className={styles.controlRow}>
                <div className={styles.controlMeta}>
                  <span className={styles.controlCode}>{c.code}</span>
                  <span className={styles.controlName}>{c.name}</span>
                  <span className={styles.controlDetail}>{c.detail}</span>
                </div>
                <span
                  className={`${styles.statusPill} ${
                    isGap ? styles.statusPillWarning : styles.statusPillOk
                  }`}
                >
                  {isGap ? '⚠️ Gap' : '✅ Covered'}
                </span>
              </div>
            );
          })}
        </div>

        <div className={styles.aiSummaryBlock}>
          <div className={styles.aiSummaryHeader}>
            <SvgIcon name="ai-agents-filled" size="16" />
            <span>AI recommendation</span>
          </div>
          <p className={styles.aiSummaryText}>
            <strong>CC7.2 — System Monitoring</strong> has no evidence for Q2 2026. Suggest
            requesting the SIEM alert-tuning report from the Security Ops team to close this
            gap.
          </p>
        </div>

        <ActionsBlock
          buttons={[
            { id: 'view-gaps', label: 'View All Gaps', variant: 'default' },
            { id: 'suggest-controls', label: 'Suggest Controls (AI)', variant: 'primary' },
          ]}
        />
      </div>
    </AgentMessage>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MANAGER VIEWS
// ═══════════════════════════════════════════════════════════════════════════

function ManagerTeamStatus({
  timestamp,
  onGoToReminders,
}: {
  timestamp: string;
  onGoToReminders: () => void;
}) {
  const compliant = TEAM_MEMBERS.filter((m) => m.status === 'complete').length;

  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <HeaderBlock text="🛡️ Your team's compliance status" />

        <SectionBlock
          text={
            <p className={styles.leadText}>
              <strong>{compliant} of {TEAM_MEMBERS.length}</strong> team members fully compliant.
            </p>
          }
        />

        <div className={styles.teamList}>
          {TEAM_MEMBERS.map((m) => {
            const emoji =
              m.status === 'complete' ? '✅' : m.status === 'overdue' ? '🔴' : '🟡';
            const pillClass =
              m.status === 'complete'
                ? styles.statusPillOk
                : m.status === 'overdue'
                ? styles.statusPillDanger
                : styles.statusPillWarning;
            const pillLabel =
              m.status === 'complete'
                ? 'All complete'
                : m.status === 'overdue'
                ? m.detail
                : 'Pending';
            return (
              <div key={m.id} className={styles.teamRow}>
                <div className={styles.teamAvatar} aria-hidden="true">
                  {initials(m.name)}
                </div>
                <div className={styles.teamMeta}>
                  <span className={styles.teamName}>
                    {emoji} {m.name}
                  </span>
                  <span className={styles.teamDetail}>
                    {m.overdueItem ? `Overdue: ${m.overdueItem}` : m.detail}
                  </span>
                </div>
                <span className={`${styles.statusPill} ${pillClass}`}>{pillLabel}</span>
              </div>
            );
          })}
        </div>

        <ActionsBlock
          buttons={[
            {
              id: 'send-reminders',
              label: 'Send Reminder to Non-Compliant Members',
              variant: 'primary',
            },
          ]}
          onPick={onGoToReminders}
        />
      </div>
    </AgentMessage>
  );
}

function ManagerReminders({
  timestamp,
  nudgedIds,
  onNudge,
}: {
  timestamp: string;
  nudgedIds: Set<string>;
  onNudge: (id: string, note: string) => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const nonCompliant = TEAM_MEMBERS.filter((m) => m.status === 'overdue');

  return (
    <AgentMessage timestamp={timestamp}>
      <div className={styles.card}>
        <HeaderBlock text="🛡️ Non-compliant direct reports" />

        <div className={styles.teamList}>
          {nonCompliant.map((m) => {
            const wasNudged = nudgedIds.has(m.id);
            const note = notes[m.id] ?? '';
            return (
              <div key={m.id} className={styles.reminderCard}>
                <div className={styles.reminderTop}>
                  <div className={styles.teamAvatar} aria-hidden="true">
                    {initials(m.name)}
                  </div>
                  <div className={styles.teamMeta}>
                    <span className={styles.teamName}>🔴 {m.name}</span>
                    <span className={styles.teamDetail}>
                      Overdue: {m.overdueItem}
                    </span>
                  </div>
                  <span className={`${styles.statusPill} ${styles.statusPillDanger}`}>
                    Overdue
                  </span>
                </div>

                {wasNudged ? (
                  <div className={styles.reminderConfirm}>
                    ✅ Reminder sent to <strong>{m.name}</strong> — they'll receive a DM from
                    IT Compliance Agent
                    {note && (
                      <>
                        <br />
                        <span className={styles.reminderNoteEcho}>
                          With your note: "<em>{note}</em>"
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <div className={styles.reminderForm}>
                    <label className={styles.reminderLabel}>
                      Add a personal note (optional)
                    </label>
                    <textarea
                      className={styles.reminderTextarea}
                      placeholder="e.g. 'Hey — please knock this out today, audit prep starts Monday.'"
                      value={note}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [m.id]: e.target.value }))
                      }
                      rows={2}
                    />
                    <button
                      type="button"
                      className={`${styles.nudgeButton} ${styles.nudgeButtonPrimary}`}
                      onClick={() => onNudge(m.id, note)}
                    >
                      Nudge
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AgentMessage>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════════════

export function ComplianceConversationView() {
  const [persona, setPersona] = useState<Persona>('employee');
  const [pill, setPill] = useState<string>('home');
  const [messageTimestamp] = useState(() => formatMessageTime(new Date()));

  // Employee state
  const [ackReceipt, setAckReceipt] = useState<AcknowledgeReceipt | null>(null);
  const [reAckReceipt, setReAckReceipt] = useState<AcknowledgeReceipt | null>(null);
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [evidenceStatus, setEvidenceStatus] = useState<EvidenceStatus>('not-submitted');
  const [evidenceReceiptId, setEvidenceReceiptId] = useState<string | null>(null);
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [evidenceFile, setEvidenceFile] = useState<string | null>(null);
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [assessmentAnswers, setAssessmentAnswers] = useState<RiskAnswers>({});
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);

  // Officer state
  const [bulkReminderSent, setBulkReminderSent] = useState(false);
  const [officerNudges, setOfficerNudges] = useState<Set<string>>(new Set());
  const [evidenceReviewState, setEvidenceReviewState] = useState<
    Record<string, 'pending' | 'accepted' | 'rejected'>
  >(() => {
    const init: Record<string, 'pending' | 'accepted' | 'rejected'> = {};
    for (const s of EVIDENCE_SUBMISSIONS) init[s.id] = s.initialStatus;
    return init;
  });

  // Manager state
  const [managerNudges, setManagerNudges] = useState<Set<string>>(new Set());

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  }

  function switchPersona(next: Persona) {
    setPersona(next);
    setPill(PILL_NAV[next][0].id);
  }

  function handleQuickAction(id: string) {
    if (id === 'acknowledge-now') setPill('acknowledge');
    else if (id === 'ask-question') setPill('ask');
    else if (id === 'submit-evidence') setPill('evidence');
  }

  function issueReceipt(prefix: string) {
    const today = '20260730';
    const seq = String(1 + Math.floor(Math.random() * 999)).padStart(3, '0');
    return {
      date: 'July 30, 2026',
      receiptId: `#${prefix}-${today}-${seq}`,
    };
  }

  function submitEvidenceFromModal() {
    const seq = String(1 + Math.floor(Math.random() * 999)).padStart(3, '0');
    const rid = `#EVD-20260730-${seq}`;
    setEvidenceReceiptId(rid);
    setEvidenceStatus('pending');
    setIsEvidenceModalOpen(false);
    showToast(`Evidence submitted. Receipt ID: ${rid}`);
  }

  function cycleEvidenceStatus() {
    setEvidenceStatus((prev) => {
      if (prev === 'pending') return 'submitted';
      if (prev === 'submitted') return 'accepted';
      return prev;
    });
  }

  const EVIDENCE_MODAL_BLOCKS: MessageBlock[] = [
    {
      type: 'section',
      text: (
        <p className={styles.leadText}>
          Upload your <strong>Q2 2026 access review log</strong> for control{' '}
          <strong>CC6.1</strong>.
        </p>
      ),
    },
    {
      type: 'section',
      text: (
        <div className={styles.fileField}>
          <label className={styles.reminderLabel}>File attachment</label>
          <label className={styles.fileInputLabel}>
            <SvgIcon name="attachment" size="16" />
            <span>{evidenceFile ?? 'Choose file (PDF or image)'}</span>
            <input
              type="file"
              className={styles.fileInputHidden}
              accept=".pdf,image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setEvidenceFile(f.name);
              }}
            />
          </label>
        </div>
      ),
    },
    {
      type: 'section',
      text: (
        <div className={styles.fileField}>
          <label className={styles.reminderLabel}>Notes (optional)</label>
          <textarea
            className={styles.reminderTextarea}
            placeholder="Anything the reviewer should know about this evidence?"
            value={evidenceNotes}
            onChange={(e) => setEvidenceNotes(e.target.value)}
            rows={3}
          />
        </div>
      ),
    },
  ];

  return (
    <div className={styles.root}>
      <ViewHeader channelName={AGENT_NAME} icon={AGENT_ICON} />

      <div className={styles.scrollArea}>
        <div className={styles.personaSwitcher} role="tablist" aria-label="Persona">
          {PERSONA_TABS.map((tab) => {
            const isActive = tab.id === persona;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`${styles.personaTab}${isActive ? ` ${styles.personaTabActive}` : ''}`}
                onClick={() => switchPersona(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className={styles.appHomeHeader}>
          <div className={styles.appHomeAvatar} aria-hidden="true">
            <SvgIcon name={AGENT_ICON} size="inherit" />
          </div>
          <div className={styles.appHomeMeta}>
            <div className={styles.appHomeTitleRow}>
              <h2 className={styles.appHomeName}>{AGENT_NAME}</h2>
              <span className={styles.appBadge}>APP</span>
            </div>
            <p className={styles.appHomeTagline}>{AGENT_TAGLINE}</p>
          </div>
        </div>

        <div className={styles.pillNav} role="tablist" aria-label="Use case">
          {PILL_NAV[persona].map((p) => {
            const isActive = p.id === pill;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`${styles.pill}${isActive ? ` ${styles.pillActive}` : ''}`}
                onClick={() => setPill(p.id)}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className={styles.dayDivider}>
          <span className={styles.dayDividerLine} />
          <span className={styles.dayDividerLabel}>Today</span>
          <span className={styles.dayDividerLine} />
        </div>

        {/* Employee views */}
        {persona === 'employee' && pill === 'home' && (
          <EmployeeHome timestamp={messageTimestamp} onQuickAction={handleQuickAction} />
        )}
        {persona === 'employee' && pill === 'acknowledge' && (
          <EmployeeAcknowledge
            timestamp={messageTimestamp}
            receipt={ackReceipt}
            reAckReceipt={reAckReceipt}
            onAcknowledge={() => setAckReceipt(issueReceipt('ACK'))}
            onReAcknowledge={() => setReAckReceipt(issueReceipt('ACK'))}
            onReadFull={() => setIsPolicyOpen(true)}
          />
        )}
        {persona === 'employee' && pill === 'ask' && (
          <EmployeeAsk
            timestamp={messageTimestamp}
            onReadFull={() => setIsPolicyOpen(true)}
            onEscalate={() => showToast('Escalated to compliance officer')}
          />
        )}
        {persona === 'employee' && pill === 'evidence' && (
          <EmployeeEvidence
            timestamp={messageTimestamp}
            status={evidenceStatus}
            receiptId={evidenceReceiptId}
            onOpenUpload={() => setIsEvidenceModalOpen(true)}
            onCycleStatus={cycleEvidenceStatus}
          />
        )}
        {persona === 'employee' && pill === 'risk' && (
          <EmployeeRisk
            timestamp={messageTimestamp}
            started={assessmentStarted}
            answers={assessmentAnswers}
            completed={assessmentCompleted}
            onStart={() => setAssessmentStarted(true)}
            onAnswer={(patch) =>
              setAssessmentAnswers((prev) => ({ ...prev, ...patch }))
            }
            onComplete={() => setAssessmentCompleted(true)}
          />
        )}

        {/* Officer views */}
        {persona === 'officer' && pill === 'campaigns' && (
          <OfficerCampaigns
            timestamp={messageTimestamp}
            bulkReminderSent={bulkReminderSent}
            onSendBulkReminder={() => {
              setBulkReminderSent(true);
              showToast('Reminder sent to 42 overdue employees');
            }}
            onExport={(format) => showToast(`Audit log exported (${format.toUpperCase()})`)}
          />
        )}
        {persona === 'officer' && pill === 'reminders' && (
          <OfficerReminders
            timestamp={messageTimestamp}
            nudgedIds={officerNudges}
            onNudge={(id) => {
              setOfficerNudges((prev) => {
                const next = new Set(prev);
                next.add(id);
                return next;
              });
              const emp = OVERDUE_EMPLOYEES.find((e) => e.id === id);
              showToast(`Reminder sent to ${emp?.name ?? 'employee'}`);
            }}
            onBulkNudge={() => {
              setOfficerNudges(new Set(OVERDUE_EMPLOYEES.map((e) => e.id)));
              showToast('Bulk reminder sent to 5 employees');
            }}
          />
        )}
        {persona === 'officer' && pill === 'evidence-review' && (
          <OfficerEvidenceReview
            timestamp={messageTimestamp}
            reviewState={evidenceReviewState}
            onDecision={(id, decision) =>
              setEvidenceReviewState((prev) => ({ ...prev, [id]: decision }))
            }
          />
        )}
        {persona === 'officer' && pill === 'risk-posture' && (
          <OfficerRiskPosture timestamp={messageTimestamp} />
        )}
        {persona === 'officer' && pill === 'controls' && (
          <OfficerControls timestamp={messageTimestamp} />
        )}

        {/* Manager views */}
        {persona === 'manager' && pill === 'team-status' && (
          <ManagerTeamStatus
            timestamp={messageTimestamp}
            onGoToReminders={() => setPill('manager-reminders')}
          />
        )}
        {persona === 'manager' && pill === 'manager-reminders' && (
          <ManagerReminders
            timestamp={messageTimestamp}
            nudgedIds={managerNudges}
            onNudge={(id) => {
              setManagerNudges((prev) => {
                const next = new Set(prev);
                next.add(id);
                return next;
              });
              const emp = TEAM_MEMBERS.find((m) => m.id === id);
              showToast(`Reminder sent to ${emp?.name ?? 'report'}`);
            }}
          />
        )}
      </div>

      {isPolicyOpen && (
        <Modal
          title={`${POLICY.title} ${POLICY.version}`}
          blocks={FULL_POLICY_BLOCKS}
          submitLabel={ackReceipt ? 'Close' : 'Acknowledge'}
          closeLabel="Close"
          onSubmit={
            ackReceipt
              ? () => setIsPolicyOpen(false)
              : () => {
                  setAckReceipt(issueReceipt('ACK'));
                  setIsPolicyOpen(false);
                }
          }
          onClose={() => setIsPolicyOpen(false)}
        />
      )}

      {isEvidenceModalOpen && (
        <Modal
          title="Upload Evidence — CC6.1 Access Control Review"
          blocks={EVIDENCE_MODAL_BLOCKS}
          submitLabel="Submit"
          closeLabel="Cancel"
          onSubmit={submitEvidenceFromModal}
          onClose={() => setIsEvidenceModalOpen(false)}
        />
      )}

      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}
