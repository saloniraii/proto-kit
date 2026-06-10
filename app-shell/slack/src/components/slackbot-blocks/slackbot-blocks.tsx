import { Fragment, type ReactNode } from 'react';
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

interface AgentProgressCardProps {
  phase: 'thinking' | 'reasoning' | 'planning';
  title: string;
  detail: string;
}

export function AgentProgressCard({ phase, title, detail }: AgentProgressCardProps) {
  const phaseLabel =
    phase === 'thinking'
      ? 'Thinking'
      : phase === 'reasoning'
        ? 'Reasoning'
        : 'Planning';

  return (
    <div className={styles.agentProgressCard} role="status" aria-live="polite">
      <div className={styles.agentProgressHeader}>
        <div className={styles.agentProgressTitleWrap}>
          <SvgIcon name="sparkles" size="16" />
          <span className={styles.agentProgressTitle}>{title}</span>
        </div>
        <span className={styles.agentProgressPhase}>{phaseLabel}</span>
      </div>
      <div className={styles.agentProgressBody}>
        <span className={styles.agentProgressBullet} />
        <p className={styles.agentProgressText}>{detail}</p>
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
