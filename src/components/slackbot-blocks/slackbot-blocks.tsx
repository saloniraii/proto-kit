import { type ReactNode } from 'react';
import { Tag } from '@lib/slack-kit/tag/tag';
import { TagStyle } from '@lib/slack-kit/tag/types';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { TableBlock, EmailBlock, type TableBlockColumn } from '@slack/components/block-kit';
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


// ─── SalesTracker (thin wrapper over TableBlock) ────────────────────────────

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

const SALES_COLUMNS: TableBlockColumn[] = [
  { key: 'name', header: 'Name', width: '1.2fr' },
  { key: 'company', header: 'Company', width: '1fr' },
  {
    key: 'stage',
    header: 'Stage',
    width: '0.8fr',
    render: (value) => (
      <Tag style={STAGE_TAG_STYLE[value as PipelineLead['stage']]}>{String(value)}</Tag>
    ),
  },
  { key: 'nextStep', header: 'Next step', width: '1.4fr' },
];

interface SalesTrackerProps {
  leads: PipelineLead[];
  title?: string;
}

export function SalesTracker({ leads, title = 'Sales Tracker' }: SalesTrackerProps) {
  const rows = leads.map((lead) => ({
    name: lead.name,
    company: lead.company,
    stage: lead.stage,
    nextStep: lead.nextStep,
  }));

  return (
    <TableBlock
      title={title}
      columns={SALES_COLUMNS}
      rows={rows}
      footer={<span>+ Add item</span>}
      className={styles.salesTracker}
    />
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

// ─── EmailDraft (thin wrapper over EmailBlock) ──────────────────────────────

interface EmailDraftProps {
  to: string;
  subject: string;
  body: string;
  onSend: () => void;
  onEdit?: () => void;
  onSave?: () => void;
  sent?: boolean;
}

export function EmailDraft(props: EmailDraftProps) {
  return <EmailBlock {...props} />;
}
