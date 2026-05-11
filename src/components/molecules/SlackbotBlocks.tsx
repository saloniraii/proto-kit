/**
 * SlackbotBlocks
 *
 * Reusable conversation building blocks for the Slackbot onboarding flow:
 * BotMessage, UserMessage, QuickReplies, ActionButtons, SalesTracker,
 * AccountList, AccountBrief, EmailDraft.
 *
 * All blocks are rendered inside SlackbotConversationView's scrollable feed.
 */

import type { ReactNode } from 'react';

const SLACKBOT_AVATAR = '/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png';

// ─── BotMessage ─────────────────────────────────────────────────────────────

interface BotMessageProps {
  timestamp: string;
  children: ReactNode;
  showAuthor?: boolean;
}

export function BotMessage({ timestamp, children, showAuthor = true }: BotMessageProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '12px',
        alignItems: 'flex-start',
        paddingLeft: '20px',
        paddingRight: '20px',
        paddingTop: '8px',
        paddingBottom: '8px',
        animation: 'fadeIn 0.4s ease-out',
      }}
    >
      {showAuthor ? (
        <img
          src={SLACKBOT_AVATAR}
          alt="Slackbot"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            flexShrink: 0,
            objectFit: 'cover',
          }}
        />
      ) : (
        <div style={{ width: '36px', flexShrink: 0 }} />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', flex: '1 0 0', minWidth: 0, gap: '4px' }}>
        {showAuthor && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 900,
                fontSize: '15px',
                lineHeight: '22px',
                color: 'var(--content-primary)',
              }}
            >
              Slackbot
            </span>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 700,
                lineHeight: '16px',
                color: 'var(--color-white)',
                backgroundColor: 'var(--color-flamingo-60)',
                borderRadius: '3px',
                padding: '0 5px',
              }}
            >
              APP
            </span>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 400,
                fontSize: '12px',
                lineHeight: '18px',
                color: 'var(--content-secondary)',
              }}
            >
              {timestamp}
            </span>
          </div>
        )}
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            lineHeight: '22px',
            color: 'var(--content-primary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {children}
        </div>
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
    <div
      style={{
        display: 'flex',
        gap: '12px',
        alignItems: 'flex-start',
        paddingLeft: '20px',
        paddingRight: '20px',
        paddingTop: '8px',
        paddingBottom: '8px',
        animation: 'fadeIn 0.3s ease-out',
      }}
    >
      <img
        src={avatarSrc}
        alt={name}
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          flexShrink: 0,
          objectFit: 'cover',
          border: '1px solid rgba(0,0,0,0.08)',
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', flex: '1 0 0', minWidth: 0 }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 900,
              fontSize: '15px',
              lineHeight: '22px',
              color: 'var(--content-primary)',
            }}
          >
            {name}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: '12px',
              lineHeight: '18px',
              color: 'var(--content-secondary)',
            }}
          >
            {timestamp}
          </span>
        </div>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 400,
            fontSize: '15px',
            lineHeight: '22px',
            color: 'var(--content-primary)',
            margin: 0,
            wordBreak: 'break-word',
          }}
        >
          {text}
        </p>
      </div>
    </div>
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
}

export function QuickReplies({ replies, onPick, disabled }: QuickRepliesProps) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {replies.map((r) => (
        <button
          key={r.id}
          disabled={disabled}
          onClick={() => onPick(r.id, r.label)}
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            fontWeight: 600,
            lineHeight: '18px',
            color: disabled ? 'var(--content-tertiary)' : 'var(--color-ocean-60)',
            backgroundColor: 'var(--color-white)',
            border: `1px solid ${disabled ? 'var(--outline-tertiary)' : 'var(--color-ocean-60)'}`,
            borderRadius: '999px',
            padding: '5px 14px',
            cursor: disabled ? 'default' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={(e) => {
            if (!disabled) (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--color-ocean-5)';
          }}
          onMouseLeave={(e) => {
            if (!disabled) (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--color-white)';
          }}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

// ─── ActionButtons (primary/secondary) ──────────────────────────────────────

interface ActionButton {
  id: string;
  label: string;
  variant?: 'primary' | 'secondary';
}

interface ActionButtonsProps {
  buttons: ActionButton[];
  onPick: (id: string, label: string) => void;
  disabled?: boolean;
}

export function ActionButtons({ buttons, onPick, disabled }: ActionButtonsProps) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {buttons.map((b) => {
        const isPrimary = b.variant !== 'secondary';
        return (
          <button
            key={b.id}
            disabled={disabled}
            onClick={() => onPick(b.id, b.label)}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              fontWeight: 600,
              lineHeight: '18px',
              color: isPrimary ? 'var(--color-white)' : 'var(--color-ocean-60)',
              backgroundColor: isPrimary ? 'var(--color-ocean-60)' : 'transparent',
              border: `1px solid var(--color-ocean-60)`,
              borderRadius: '6px',
              padding: '6px 14px',
              cursor: disabled ? 'default' : 'pointer',
              opacity: disabled ? 0.5 : 1,
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              if (disabled) return;
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = isPrimary
                ? 'var(--color-ocean-70)'
                : 'var(--color-ocean-5)';
            }}
            onMouseLeave={(e) => {
              if (disabled) return;
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = isPrimary
                ? 'var(--color-ocean-60)'
                : 'transparent';
            }}
          >
            {b.label}
          </button>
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

const STAGE_COLORS: Record<PipelineLead['stage'], string> = {
  New: 'var(--color-ocean-50)',
  Contacted: 'var(--color-sunflower-60)',
  Qualified: 'var(--color-jade-60)',
};

interface SalesTrackerProps {
  leads: PipelineLead[];
  title?: string;
}

export function SalesTracker({ leads, title = 'Sales Tracker' }: SalesTrackerProps) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '560px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 16px',
          borderBottom: '1px solid var(--outline-tertiary)',
          backgroundColor: 'var(--color-ocean-5)',
        }}
      >
        <span style={{ fontSize: '16px' }}>📊</span>
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--content-primary)',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '12px',
            color: 'var(--content-secondary)',
            marginLeft: 'auto',
          }}
        >
          {leads.length} {leads.length === 1 ? 'lead' : 'leads'}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 0.8fr 1.2fr' }}>
        {['Name', 'Company', 'Stage', 'Next step'].map((h) => (
          <div
            key={h}
            style={{
              padding: '8px 12px',
              fontFamily: 'var(--font-sans)',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--content-tertiary)',
              borderBottom: '1px solid var(--outline-tertiary)',
              backgroundColor: 'var(--color-white)',
            }}
          >
            {h}
          </div>
        ))}
        {leads.map((lead, i) => (
          <Row key={i} lead={lead} isLast={i === leads.length - 1} />
        ))}
      </div>
    </div>
  );
}

function Row({ lead, isLast }: { lead: PipelineLead; isLast: boolean }) {
  const cell: React.CSSProperties = {
    padding: '10px 12px',
    fontFamily: 'var(--font-sans)',
    fontSize: '13px',
    lineHeight: '18px',
    color: 'var(--content-primary)',
    borderBottom: isLast ? 'none' : '1px solid var(--outline-tertiary)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };
  return (
    <>
      <div style={{ ...cell, fontWeight: 600 }}>{lead.name}</div>
      <div style={cell}>{lead.company}</div>
      <div style={cell}>
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '11px',
            fontWeight: 700,
            color: 'var(--color-white)',
            backgroundColor: STAGE_COLORS[lead.stage],
            borderRadius: '3px',
            padding: '1px 6px',
          }}
        >
          {lead.stage}
        </span>
      </div>
      <div style={{ ...cell, color: 'var(--content-secondary)' }}>{lead.nextStep}</div>
    </>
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
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        width: '100%',
        maxWidth: '560px',
      }}
    >
      {accounts.map((a) => (
        <div
          key={a.name}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 14px',
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--outline-tertiary)',
            borderRadius: '10px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-flamingo-60)',
              color: 'var(--color-white)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '14px',
              flexShrink: 0,
            }}
          >
            {a.name.charAt(0)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--content-primary)',
                lineHeight: '20px',
              }}
            >
              {a.name}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '12px',
                lineHeight: '18px',
                color: 'var(--content-secondary)',
              }}
            >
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
  sections: BriefSection[];
  nextStep: string;
}

export function AccountBrief({ accountName, sections, nextStep }: AccountBriefProps) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '560px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '14px 16px',
          backgroundColor: 'var(--color-aubergine-80)',
          color: 'var(--color-white)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span style={{ fontSize: '16px' }}>📋</span>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              opacity: 0.8,
            }}
          >
            Account Brief
          </span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '16px',
              fontWeight: 700,
              lineHeight: '22px',
            }}
          >
            {accountName}
          </span>
        </div>
      </div>
      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {sections.map((s, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--content-tertiary)',
              }}
            >
              {s.heading}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                lineHeight: '19px',
                color: 'var(--content-primary)',
              }}
            >
              {s.body}
            </div>
          </div>
        ))}
        <div
          style={{
            borderTop: '1px solid var(--outline-tertiary)',
            paddingTop: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'var(--color-jade-5, #ecfdf5)',
            margin: '4px -16px -14px',
            padding: '12px 16px',
          }}
        >
          <span style={{ fontSize: '14px' }}>✨</span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--content-primary)',
            }}
          >
            Suggested next step:&nbsp;
            <span style={{ fontWeight: 400, color: 'var(--content-secondary)' }}>{nextStep}</span>
          </span>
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
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '560px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '10px 14px',
          backgroundColor: 'var(--surface-highlight-1)',
          borderBottom: '1px solid var(--outline-tertiary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}
      >
        <Field label="To" value={to} />
        <Field label="Subject" value={subject} bold />
      </div>
      <div
        style={{
          padding: '14px',
          fontFamily: 'var(--font-sans)',
          fontSize: '13px',
          lineHeight: '20px',
          color: 'var(--content-primary)',
          whiteSpace: 'pre-wrap',
        }}
      >
        {body}
      </div>
      <div
        style={{
          padding: '10px 14px',
          borderTop: '1px solid var(--outline-tertiary)',
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
        }}
      >
        {sent ? (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--color-jade-60)',
            }}
          >
            ✅ Email sent to {to}
          </span>
        ) : (
          <>
            <button
              onClick={onSend}
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-white)',
                backgroundColor: 'var(--color-jade-60)',
                border: '1px solid var(--color-jade-60)',
                borderRadius: '6px',
                padding: '6px 14px',
                cursor: 'pointer',
              }}
            >
              Send email
            </button>
            <button
              onClick={onEdit}
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--content-primary)',
                backgroundColor: 'transparent',
                border: '1px solid var(--outline-secondary)',
                borderRadius: '6px',
                padding: '6px 14px',
                cursor: 'pointer',
              }}
            >
              Edit draft
            </button>
            <button
              onClick={onSave}
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--content-primary)',
                backgroundColor: 'transparent',
                border: '1px solid var(--outline-secondary)',
                borderRadius: '6px',
                padding: '6px 14px',
                cursor: 'pointer',
              }}
            >
              Save for later
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '12px',
          color: 'var(--content-tertiary)',
          minWidth: '52px',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '13px',
          fontWeight: bold ? 700 : 400,
          color: 'var(--content-primary)',
        }}
      >
        {value}
      </span>
    </div>
  );
}
