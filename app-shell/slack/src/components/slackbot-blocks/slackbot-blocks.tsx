import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Tag } from '@lib/slack-kit/tag/tag';
import { TagStyle } from '@lib/slack-kit/tag/types';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './slackbot-blocks.module.css';

const SLACKBOT_AVATAR = 'images/avatar-apps/Slackbot.png';

// ─── BotMessage ─────────────────────────────────────────────────────────────

interface BotMessageProps {
  timestamp: string;
  children: ReactNode;
  showAuthor?: boolean;
}

export function BotMessage({ timestamp, children, showAuthor = true }: BotMessageProps) {
  return (
    <div className={styles.message}>
      {showAuthor ? (
        <img src={SLACKBOT_AVATAR} alt="Slackbot" className={styles.avatar} />
      ) : (
        <div className={styles.avatarSpacer} />
      )}
      <div className={styles.messageBody}>
        {showAuthor && (
          <div className={styles.authorRow}>
            <span className={styles.authorName}>Slackbot</span>
            <span className={styles.appBadge}>APP</span>
            <span className={styles.timestamp}>{timestamp}</span>
          </div>
        )}
        <div className={styles.messageContent}>{children}</div>
      </div>
    </div>
  );
}

// ─── UserMessage ────────────────────────────────────────────────────────────

interface UserMessageProps {
  name: string;
  avatarSrc: string;
  text: string;
  timestamp: string;
}

export function UserMessage({ name, avatarSrc, text, timestamp }: UserMessageProps) {
  return (
    <div className={`${styles.message} ${styles.messageUser}`}>
      <img src={avatarSrc} alt={name} className={`${styles.avatar} ${styles.avatarUser}`} />
      <div className={styles.messageBody}>
        <div className={styles.authorRow}>
          <span className={styles.authorName}>{name}</span>
          <span className={styles.timestamp}>{timestamp}</span>
        </div>
        <p className={styles.messageText}>{text}</p>
      </div>
    </div>
  );
}

// ─── SlackButton ────────────────────────────────────────────────────────────

function SlackButton({
  label,
  state = 'enabled',
  onClick,
}: {
  label: string;
  state?: 'enabled' | 'pressed' | 'inactive';
  onClick: () => void;
}) {
  const className = `${styles.slackButton}${
    state === 'inactive' ? ` ${styles.slackButtonInactive}` : ''
  }${state === 'pressed' ? ` ${styles.slackButtonPressed}` : ''}`;

  return (
    <button
      className={className}
      disabled={state !== 'enabled'}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

// ─── QuickReplies ───────────────────────────────────────────────────────────

interface QuickReply {
  id: string;
  label: string;
}

interface QuickRepliesProps {
  replies: QuickReply[];
  onPick: (id: string, label: string) => void;
  disabled?: boolean;
  selectedId?: string;
}

export function QuickReplies({ replies, onPick, disabled, selectedId }: QuickRepliesProps) {
  return (
    <div className={styles.buttonGroup}>
      {replies.map((r) => {
        const btnState = disabled
          ? r.id === selectedId ? 'pressed' : 'inactive'
          : 'enabled';
        return (
          <SlackButton
            key={r.id}
            label={r.label}
            state={btnState}
            onClick={() => onPick(r.id, r.label)}
          />
        );
      })}
    </div>
  );
}

// ─── ActionButtons ──────────────────────────────────────────────────────────

interface ActionButton {
  id: string;
  label: string;
  variant?: 'primary' | 'secondary';
}

interface ActionButtonsProps {
  buttons: ActionButton[];
  onPick: (id: string, label: string) => void;
  disabled?: boolean;
  selectedId?: string;
}

export function ActionButtons({ buttons, onPick, disabled, selectedId }: ActionButtonsProps) {
  return (
    <div className={styles.buttonGroup}>
      {buttons.map((b) => {
        const btnState = disabled
          ? b.id === selectedId ? 'pressed' : 'inactive'
          : 'enabled';
        return (
          <SlackButton
            key={b.id}
            label={b.label}
            state={btnState}
            onClick={() => onPick(b.id, b.label)}
          />
        );
      })}
    </div>
  );
}

// ─── SalesTracker ───────────────────────────────────────────────────────────

export interface PipelineLead {
  name: string;
  company: string;
  stage: 'New' | 'Contacted' | 'Qualified';
  nextStep: string;
}

const STAGE_TAG_STYLE: Record<PipelineLead['stage'], TagStyle> = {
  New: TagStyle.Indigo,
  Contacted: TagStyle.Honeycomb,
  Qualified: TagStyle.Jade,
};

const COLUMNS = ['Name', 'Company', 'Stage', 'Next step'] as const;
const COL_TEMPLATE = '1.2fr 1fr 0.8fr 1.4fr';
const BORDER = '1px solid rgba(94, 93, 96, 0.45)';

interface SalesTrackerProps {
  leads: PipelineLead[];
  title?: string;
}

export function SalesTracker({ leads, title = 'Sales Tracker' }: SalesTrackerProps) {
  const lastRow = leads.length - 1;

  return (
    <div className={styles.salesTracker}>
      <div className={styles.salesTrackerTitle}>{title}</div>
      <div className={styles.salesTrackerGrid} style={{ gridTemplateColumns: COL_TEMPLATE }}>
        {COLUMNS.map((h) => (
          <div key={h} className={styles.salesTrackerHeader}>{h}</div>
        ))}

        {leads.map((lead, rowIdx) => {
          const isFirst = rowIdx === 0;
          const isLast = rowIdx === lastRow;

          return (
            <Fragment key={rowIdx}>
              <div
                className={styles.salesTrackerCell}
                style={{
                  fontWeight: 700,
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderTopLeftRadius: isFirst ? '8px' : 0,
                  borderBottomLeftRadius: isLast ? '8px' : 0,
                }}
              >
                {lead.name}
              </div>
              <div
                className={styles.salesTrackerCell}
                style={{
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                }}
              >
                {lead.company}
              </div>
              <div
                className={styles.salesTrackerCell}
                style={{
                  padding: '6px 12px',
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                }}
              >
                <Tag style={STAGE_TAG_STYLE[lead.stage]}>{lead.stage}</Tag>
              </div>
              <div
                className={styles.salesTrackerCell}
                style={{
                  color: 'var(--dt_color-content-sec)',
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderRight: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderTopRightRadius: isFirst ? '8px' : 0,
                  borderBottomRightRadius: isLast ? '8px' : 0,
                }}
              >
                {lead.nextStep}
              </div>
            </Fragment>
          );
        })}
      </div>
      <div className={styles.salesTrackerFooter}>+ Add item</div>
    </div>
  );
}

// ─── AccountList ────────────────────────────────────────────────────────────

export interface AccountSummary {
  name: string;
  industry: string;
  arrPotential: string;
  contacts: number;
}

interface AccountListProps {
  accounts: AccountSummary[];
}

export function AccountList({ accounts }: AccountListProps) {
  return (
    <div className={styles.accountList}>
      {accounts.map((a) => (
        <div key={a.name} className={styles.accountCard}>
          <div className={styles.accountAvatar}>{a.name.charAt(0)}</div>
          <div className={styles.accountInfo}>
            <div className={styles.accountName}>{a.name}</div>
            <div className={styles.accountMeta}>
              {a.industry} · {a.arrPotential} ARR potential · {a.contacts} key contacts
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── AccountBrief ───────────────────────────────────────────────────────────

interface BriefSection {
  heading: string;
  body: ReactNode;
}

interface AccountBriefProps {
  accountName: string;
  subtitle?: string;
  sections: BriefSection[];
}

export function AccountBrief({ accountName, subtitle = 'Account Brief', sections }: AccountBriefProps) {
  return (
    <div className={styles.briefRoot}>
      <div className={styles.briefHeader}>
        <div className={styles.briefIcon}>
          <SvgIcon name="canvas" size="20" />
        </div>
        <div className={styles.briefTitleArea}>
          <p className={styles.briefTitle}>{accountName}</p>
          <p className={styles.briefSubtitle}>{subtitle}</p>
        </div>
      </div>
      <div className={styles.briefContent}>
        <div className={styles.briefDocument}>
          {sections.map((s, i) => (
            <div key={i} className={styles.briefSection}>
              <div className={styles.briefSectionHeading}>{s.heading}</div>
              <div className={styles.briefSectionBody}>{s.body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── EmailDraft ─────────────────────────────────────────────────────────────

interface EmailDraftProps {
  to: string;
  subject: string;
  body: string;
  onSend: () => void;
  onEdit?: () => void;
  onSave?: () => void;
  sent?: boolean;
}

export function EmailDraft({ to, subject, body, onSend, onEdit, onSave, sent }: EmailDraftProps) {
  return (
    <div className={styles.emailRoot}>
      <div className={styles.emailHeader}>
        <Field label="To" value={to} />
        <Field label="Subject" value={subject} bold />
      </div>
      <div className={styles.emailBody}>{body}</div>
      <div className={styles.emailFooter}>
        {sent ? (
          <span className={styles.emailSentLabel}>✅ Email sent to {to}</span>
        ) : (
          <>
            <button className={styles.emailButtonPrimary} onClick={onSend}>Send email</button>
            <button className={styles.emailButtonSecondary} onClick={onEdit}>Edit draft</button>
            <button className={styles.emailButtonSecondary} onClick={onSave}>Save for later</button>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={styles.fieldRow}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={`${styles.fieldValue}${bold ? ` ${styles.fieldValueBold}` : ''}`}>{value}</span>
    </div>
  );
}

// ─── EnrichmentTimeline ─────────────────────────────────────────────────────
// A phased, agentic "the agent is doing homework" timeline. Steps advance on
// their own workMs so the demo feels alive. Used for Beat 2 in Flow 2 and for
// the live-research block on the top prospect.

export interface TimelineSource {
  url: string;
  text: string;
}

export interface TimelineStep {
  id: string;
  title: string;
  details?: string;
  output?: string;
  sources?: TimelineSource[];
  workMs: number;
}

export interface TimelinePhase {
  title: string;
  steps: TimelineStep[];
}

interface EnrichmentTimelineProps {
  phases: TimelinePhase[];
  onComplete?: () => void;
}

export function EnrichmentTimeline({ phases, onComplete }: EnrichmentTimelineProps) {
  const flatSteps = phases.flatMap((p, phaseIdx) =>
    p.steps.map((s) => ({ ...s, phaseIdx })),
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const totalSteps = flatSteps.length;
  const currentWorkMs = flatSteps[activeIdx]?.workMs;
  const firedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (activeIdx >= totalSteps) {
      if (!firedRef.current) {
        firedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }
    const t = setTimeout(() => setActiveIdx((i) => i + 1), currentWorkMs);
    return () => clearTimeout(t);
  }, [activeIdx, totalSteps, currentWorkMs]);

  return (
    <div className={styles.timelineRoot}>
      {phases.map((phase, phaseIdx) => (
        <div key={phase.title} className={styles.timelinePhase}>
          <div className={styles.timelinePhaseTitle}>{phase.title}</div>
          <ol className={styles.timelineSteps}>
            {phase.steps.map((step) => {
              const overallIdx = flatSteps.findIndex((s) => s.id === step.id);
              const state =
                overallIdx < activeIdx ? 'done' : overallIdx === activeIdx ? 'active' : 'pending';
              return (
                <li key={step.id} className={styles.timelineStep} data-state={state}>
                  <div className={styles.timelineMarker}>
                    {state === 'done' && '✓'}
                    {state === 'active' && <span className={styles.timelineSpinner} />}
                    {state === 'pending' && ''}
                  </div>
                  <div className={styles.timelineBody}>
                    <div className={styles.timelineTitle}>{step.title}</div>
                    {step.details && <div className={styles.timelineDetails}>{step.details}</div>}
                    {state === 'done' && step.output && (
                      <div className={styles.timelineOutput}>{step.output}</div>
                    )}
                    {state === 'done' && step.sources && step.sources.length > 0 && (
                      <div className={styles.timelineSources}>
                        {step.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.timelineSource}
                          >
                            {src.text}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {phaseIdx < phases.length - 1 && <div className={styles.timelineDivider} />}
        </div>
      ))}
    </div>
  );
}

// ─── ProfileCardV1 ──────────────────────────────────────────────────────────
// The "thinner-but-confident" profile card for Flow 2. Deliberately in-line
// (not a canvas) because the whole point is to show the agent being honest
// about what it doesn't know yet.

interface ProfileCardV1Props {
  firstName: string;
  website: string;
  icp: { segment: string; headcount: string; championTitles: string[] };
}

export function ProfileCardV1({ firstName, website, icp }: ProfileCardV1Props) {
  return (
    <div className={styles.profileCardV1}>
      <div className={styles.profileCardHeader}>
        <div className={styles.profileCardTitle}>
          <span className={styles.profileCardEmoji}>📝</span>
          Your v1 profile
        </div>
        <div className={styles.profileCardSubtitle}>
          Draft. Sharpens the moment you connect Salesforce.
        </div>
      </div>

      <div className={styles.profileSection}>
        <div className={styles.profileSectionHeading}>🎯 Your starting ICP</div>
        <div className={styles.profileSectionAside}>
          From your team's patterns — confirm this is right for you.
        </div>
        <ul className={styles.profileList}>
          <li>
            <span className={styles.profileListLabel}>Segment: </span>
            {icp.segment}
          </li>
          <li>
            <span className={styles.profileListLabel}>Size: </span>
            {icp.headcount}
          </li>
          <li>
            <span className={styles.profileListLabel}>Champion titles: </span>
            {icp.championTitles.join(', ')}
          </li>
        </ul>
      </div>

      <div className={styles.profileSection}>
        <div className={styles.profileSectionHeading}>✅ What I figured out</div>
        <ul className={styles.profileList}>
          <li>Your role and time zone (Slack profile)</li>
          <li>What {website} sells (homepage + careers)</li>
          <li>A working universe of ~1,200 in-ICP companies (ZoomInfo + Apollo)</li>
          <li>23 accounts with fresh signals this week</li>
        </ul>
      </div>

      <div className={`${styles.profileSection} ${styles.profileSectionGap}`}>
        <div className={styles.profileSectionHeading}>⚠️ What I'm guessing at</div>
        <div className={styles.profileSectionAside}>Until you connect Salesforce.</div>
        <ul className={styles.profileList}>
          <li>{firstName}'s personal win patterns and deal size</li>
          <li>Which accounts are yours to work vs. your team's</li>
          <li>Tone and voice. I'll learn from what you send.</li>
        </ul>
      </div>
    </div>
  );
}

// ─── ProspectsTable ─────────────────────────────────────────────────────────
// The three-prospect proof-of-value shortlist. Uses the same grid pattern as
// SalesTracker but with fit-score coloring and richer "why now" copy.

export interface Prospect {
  company: string;
  contact: string;
  title: string;
  fit: number;
  signal: string;
  email: string;
}

const PROSPECT_COLS = ['Company', 'Contact', 'Fit', 'Why now'] as const;
const PROSPECT_COL_TEMPLATE = '1.1fr 1.4fr 0.7fr 1.8fr';

function fitBadgePalette(fit: number): string {
  if (fit >= 90) return 'var(--dt_color-plt-jade-60)';
  if (fit >= 85) return 'var(--dt_color-plt-ocean-60)';
  return 'var(--dt_color-plt-honeycomb-60)';
}

interface ProspectsTableProps {
  prospects: Prospect[];
}

export function ProspectsTable({ prospects }: ProspectsTableProps) {
  const lastRow = prospects.length - 1;
  return (
    <div className={styles.salesTracker}>
      <div className={styles.salesTrackerTitle}>🎯 3 qualified prospects, ready for you</div>
      <div className={styles.salesTrackerGrid} style={{ gridTemplateColumns: PROSPECT_COL_TEMPLATE }}>
        {PROSPECT_COLS.map((h) => (
          <div key={h} className={styles.salesTrackerHeader}>{h}</div>
        ))}
        {prospects.map((p, rowIdx) => {
          const isFirst = rowIdx === 0;
          const isLast = rowIdx === lastRow;
          return (
            <Fragment key={p.company}>
              <div
                className={styles.salesTrackerCell}
                style={{
                  fontWeight: 700,
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderTopLeftRadius: isFirst ? '8px' : 0,
                  borderBottomLeftRadius: isLast ? '8px' : 0,
                }}
              >
                {p.company}
              </div>
              <div
                className={styles.salesTrackerCell}
                style={{
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                }}
              >
                {p.contact}, {p.title}
              </div>
              <div
                className={styles.salesTrackerCell}
                style={{
                  padding: '6px 12px',
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                }}
              >
                <span
                  className={styles.fitBadge}
                  style={{ '--fit-color': `rgb(${fitBadgePalette(p.fit)})` } as React.CSSProperties}
                >
                  {p.fit}/100
                </span>
              </div>
              <div
                className={styles.salesTrackerCell}
                style={{
                  color: 'var(--dt_color-content-sec)',
                  whiteSpace: 'normal',
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderRight: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderTopRightRadius: isFirst ? '8px' : 0,
                  borderBottomRightRadius: isLast ? '8px' : 0,
                }}
              >
                {p.signal}
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

// ─── RecommendedAction ──────────────────────────────────────────────────────
// The "next action" card that sits under the live-research on the top prospect.
// The primary button triggers the JIT Salesforce connect prompt.

interface RecommendedActionProps {
  prospect: Prospect;
  onDraftEmail: () => void;
  onAccountPlan?: () => void;
  disabled?: boolean;
}

export function RecommendedAction({
  prospect,
  onDraftEmail,
  onAccountPlan,
  disabled,
}: RecommendedActionProps) {
  return (
    <div className={styles.recommendedAction}>
      <div className={styles.recommendedTitle}>✨ Your recommended next action</div>
      <p className={styles.recommendedBody}>
        Reach out to <strong>{prospect.contact}</strong> ({prospect.title}) at{' '}
        <strong>{prospect.company}</strong>. Open on the trigger{' '}
        <em>"{prospect.signal}"</em> to show you did the homework.
      </p>

      <div className={styles.recommendedCard}>
        <div className={styles.recommendedCardHeader}>
          <span
            className={styles.recommendedFitDot}
            style={{ backgroundColor: `rgb(${fitBadgePalette(prospect.fit)})` }}
          />
          <div>
            <div className={styles.recommendedCardCompany}>{prospect.company}</div>
            <div className={styles.recommendedCardContact}>
              {prospect.title} · {prospect.contact}
            </div>
          </div>
        </div>
        <div className={styles.recommendedFields}>
          <div>
            <span className={styles.recommendedFieldLabel}>🎯 ICP fit</span>
            <span className={styles.recommendedFieldValue}>{prospect.fit} / 100</span>
          </div>
          <div>
            <span className={styles.recommendedFieldLabel}>👤 Champion</span>
            <span className={styles.recommendedFieldValue}>{prospect.contact}</span>
          </div>
          <div>
            <span className={styles.recommendedFieldLabel}>⚡ Why now</span>
            <span className={styles.recommendedFieldValue}>{prospect.signal}</span>
          </div>
          <div>
            <span className={styles.recommendedFieldLabel}>✉️ Contact</span>
            <span className={styles.recommendedFieldValue}>{prospect.email}</span>
          </div>
        </div>
      </div>

      <div className={styles.buttonGroup}>
        <SlackButton
          label={`✉️ Draft email to ${prospect.contact.split(' ')[0]}`}
          state={disabled ? 'inactive' : 'enabled'}
          onClick={onDraftEmail}
        />
        {onAccountPlan && (
          <SlackButton
            label="📄 Account plan"
            state={disabled ? 'inactive' : 'enabled'}
            onClick={onAccountPlan}
          />
        )}
      </div>
    </div>
  );
}

// ─── ConnectSalesforcePrompt ─────────────────────────────────────────────────
// The just-in-time Salesforce connect prompt — fires when the seller tries to
// draft the email on the top prospect. The whole demo-able moment of Flow 2.

interface ConnectSalesforcePromptProps {
  onConnect: () => void;
  onSkip: () => void;
  disabled?: boolean;
}

export function ConnectSalesforcePrompt({
  onConnect,
  onSkip,
  disabled,
}: ConnectSalesforcePromptProps) {
  return (
    <div className={styles.connectSf}>
      <div className={styles.connectSfHeader}>
        <div className={styles.connectSfIcon}>
          <SvgIcon name="sf-account" size="20" />
        </div>
        <div>
          <div className={styles.connectSfTitle}>One thing before I send it</div>
          <div className={styles.connectSfSubtitle}>Quick Salesforce connect</div>
        </div>
      </div>
      <p className={styles.connectSfBody}>
        You're about to send outreach — I'd love to <strong>log this to Salesforce</strong> so
        your team has visibility and I can watch for the reply. Connecting also unlocks:
      </p>
      <ul className={styles.profileList} style={{ marginTop: 0 }}>
        <li>Your personal win patterns (right now I'm using team defaults)</li>
        <li>Which accounts are yours vs. your team's</li>
        <li>Full log-back on activities, tasks, and opportunities</li>
      </ul>
      <div className={styles.buttonGroup}>
        <SlackButton
          label="Connect Salesforce"
          state={disabled ? 'inactive' : 'enabled'}
          onClick={onConnect}
        />
        <SlackButton
          label="Send without logging"
          state={disabled ? 'inactive' : 'enabled'}
          onClick={onSkip}
        />
      </div>
    </div>
  );
}
