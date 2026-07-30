/**
 * IT Compliance Agent — content mirror of the Slack shell's
 * compliance-conversation-view.  Every constant here matches the
 * Slack source verbatim so the two shells tell the identical demo
 * story (same names, dates, receipt IDs, policy names, statuses).
 */

export const AGENT_NAME = 'IT Compliance Agent'
export const AGENT_TAGLINE =
  'Your compliance co-pilot — policies, acknowledgements, and evidence, all in one place'
export const CURRENT_USER = 'Sarah Chen'

export type Persona = 'employee' | 'officer' | 'manager'

export const PERSONA_TABS: { id: Persona; label: string }[] = [
  { id: 'employee', label: 'Employee' },
  { id: 'officer', label: 'Compliance Officer' },
  { id: 'manager', label: 'Manager' },
]

export interface PillDef {
  id: string
  label: string
}

export const PILL_NAV: Record<Persona, PillDef[]> = {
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
}

export const POLICY = {
  title: 'Data Protection & Privacy Policy',
  version: 'v2.1',
  effectiveDate: 'July 1, 2026',
  summary:
    'This policy explains how we collect, store, and share personal data across Acme Inc systems. It applies to every employee and contractor and covers customer data, employee data, and third-party integrations. Read it once, follow it always — if in doubt, ask #compliance.',
  updatedDate: 'July 28, 2026',
  changeSummary:
    'Section 6 (third-party integrations) now requires a signed DPA on file before connection, and Section 5 shortens the default retention window from 60 days to 30 days for deletion requests.',
}

export const OVERDUE_EMPLOYEES = [
  { id: 'emp-alex', name: 'Alex Johnson', daysOverdue: 12 },
  { id: 'emp-maria', name: 'Maria Chen', daysOverdue: 9 },
  { id: 'emp-david', name: 'David Park', daysOverdue: 6 },
  { id: 'emp-james', name: 'James Wilson', daysOverdue: 4 },
  { id: 'emp-priya', name: 'Priya Patel', daysOverdue: 2 },
]

export interface TeamMember {
  id: string
  name: string
  status: 'complete' | 'overdue' | 'pending'
  detail: string
  overdueItem?: string
}

export const TEAM_MEMBERS: TeamMember[] = [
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
]

export interface EvidenceSubmission {
  id: string
  title: string
  submittedBy: string
  submittedDate: string
  initialStatus: 'pending' | 'accepted'
}

export const EVIDENCE_SUBMISSIONS: EvidenceSubmission[] = [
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
]

export interface QAExchange {
  question: string
  answer: string
  citation: { policy: string; version: string; effective: string; clause: string }
  lowConfidence?: boolean
}

export const SEED_QA: QAExchange[] = [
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
]

export const LOW_CONF_QA: QAExchange = {
  question: "Can I share a customer's email address with an external partner analytics firm?",
  answer:
    'External sharing of customer PII generally requires a signed DPA and an approved DPR. Your exact case depends on whether the partner is already listed as an approved sub-processor.',
  citation: {
    policy: 'Data Protection & Privacy Policy',
    version: 'v2.1',
    effective: 'July 1, 2026',
    clause: '§ 6 — Third-party integrations',
  },
  lowConfidence: true,
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
}

export function issueReceipt(prefix: string) {
  const today = '20260730'
  const seq = String(1 + Math.floor(Math.random() * 999)).padStart(3, '0')
  return {
    date: 'July 30, 2026',
    receiptId: `#${prefix}-${today}-${seq}`,
  }
}

export interface AcknowledgeReceipt {
  date: string
  receiptId: string
}

export type EvidenceStatus = 'not-submitted' | 'pending' | 'submitted' | 'accepted' | 'rejected'

export interface RiskAnswers {
  q1?: 'yes' | 'no'
  q2?: 'auto' | 'monthly' | 'rarely' | 'never'
  q3?: 'yes' | 'no' | 'sometimes'
}
