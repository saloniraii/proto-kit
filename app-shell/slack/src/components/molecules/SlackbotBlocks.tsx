/**
 * SlackbotBlocks
 *
 * Reusable conversation building blocks for the Slackbot onboarding flow:
 * BotMessage, UserMessage, QuickReplies, ActionButtons, SalesTracker,
 * AccountList, AccountBrief, EmailDraft.
 *
 * All blocks are rendered inside SlackbotConversationView's scrollable feed.
 */

import React, { Fragment, type ReactNode } from 'react';
import { Tag, type TagStyle } from '../atoms/Tag';
import { Icon } from '../atoms/Icon';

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

// ─── Slack Button (Small/Secondary from Figma) ─────────────────────────────

function SlackButton({
  label,
  state = 'enabled',
  onClick,
}: {
  label: string;
  state?: 'enabled' | 'pressed' | 'inactive';
  onClick: () => void;
}) {
  const isInactive = state === 'inactive';
  const isPressed = state === 'pressed';
  const isDisabled = isInactive || isPressed;

  const bgColor = isInactive
    ? 'var(--base-tertiary)'
    : isPressed
    ? 'var(--base-secondary)'
    : 'var(--color-white)';

  const borderColor = isInactive
    ? 'var(--base-tertiary)'
    : 'var(--outline-secondary)';

  const textColor = isInactive
    ? 'var(--content-secondary)'
    : 'var(--content-primary)';

  return (
    <button
      disabled={isDisabled}
      onClick={onClick}
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-caption)',
        fontWeight: 'var(--weight-bold)' as any,
        lineHeight: 'var(--leading-caption)',
        textAlign: 'center' as const,
        whiteSpace: 'nowrap' as const,
        color: textColor,
        backgroundColor: bgColor,
        border: `1px solid ${borderColor}`,
        borderRadius: '5px',
        padding: '3px 11px',
        height: '28px',
        minWidth: '80px',
        cursor: isDisabled ? 'default' : 'pointer',
        transition: 'background-color 0.1s ease, box-shadow 0.1s ease',
        boxSizing: 'border-box' as const,
      }}
      onMouseEnter={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget;
        el.style.backgroundColor = 'var(--base-secondary)';
        el.style.boxShadow = 'var(--shadow-button)';
      }}
      onMouseLeave={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget;
        el.style.backgroundColor = 'var(--color-white)';
        el.style.boxShadow = 'none';
      }}
      onMouseDown={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget;
        el.style.backgroundColor = 'var(--base-secondary)';
        el.style.boxShadow = 'none';
      }}
      onMouseUp={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget;
        el.style.backgroundColor = 'var(--base-secondary)';
        el.style.boxShadow = 'var(--shadow-button)';
      }}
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
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
  selectedId?: string;
}

export function ActionButtons({ buttons, onPick, disabled, selectedId }: ActionButtonsProps) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
  New: 'ocean',
  Contacted: 'honeycomb',
  Qualified: 'jade',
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
    <div
      style={{
        backgroundColor: 'var(--base-secondary)',
        borderRadius: '12px',
        padding: '4px',
        width: '100%',
        maxWidth: '560px',
      }}
    >
      {/* Title bar */}
      <div
        style={{
          padding: '6px 8px 2px',
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-base)',
          fontWeight: 700,
          lineHeight: '22px',
          color: 'var(--content-primary)',
        }}
      >
        {title}
      </div>

      {/* Table */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: COL_TEMPLATE,
        }}
      >
        {/* Header row */}
        {COLUMNS.map((h) => (
          <div
            key={h}
            style={{
              padding: '8px 12px',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-caption)',
              fontWeight: 700,
              lineHeight: 'var(--leading-caption)',
              color: 'rgba(29, 28, 29, 0.7)',
              backgroundColor: 'var(--base-secondary)',
            }}
          >
            {h}
          </div>
        ))}

        {/* Data rows */}
        {leads.map((lead, rowIdx) => {
          const isFirst = rowIdx === 0;
          const isLast = rowIdx === lastRow;

          return (
            <Fragment key={rowIdx}>
              {/* Name */}
              <div
                style={{
                  ...dataCellStyle,
                  fontWeight: 700,
                  fontSize: 'var(--text-base)',
                  lineHeight: '22px',
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderRight: 'none',
                  borderTopLeftRadius: isFirst ? '8px' : 0,
                  borderBottomLeftRadius: isLast ? '8px' : 0,
                }}
              >
                {lead.name}
              </div>

              {/* Company */}
              <div
                style={{
                  ...dataCellStyle,
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderRight: 'none',
                }}
              >
                {lead.company}
              </div>

              {/* Stage (tag) */}
              <div
                style={{
                  ...dataCellStyle,
                  padding: '6px 12px',
                  borderTop: BORDER,
                  borderLeft: BORDER,
                  borderBottom: isLast ? BORDER : 'none',
                  borderRight: 'none',
                }}
              >
                <Tag tagStyle={STAGE_TAG_STYLE[lead.stage]}>{lead.stage}</Tag>
              </div>

              {/* Next step */}
              <div
                style={{
                  ...dataCellStyle,
                  color: 'var(--content-secondary)',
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

      {/* Footer */}
      <div
        style={{
          padding: '8px 12px',
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-caption)',
          lineHeight: 'var(--leading-caption)',
          color: 'var(--content-tertiary)',
          cursor: 'pointer',
        }}
      >
        + Add item
      </div>
    </div>
  );
}

const dataCellStyle: React.CSSProperties = {
  padding: '8px 12px',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-caption)',
  lineHeight: 'var(--leading-caption)',
  color: 'var(--content-primary)',
  backgroundColor: 'var(--color-white)',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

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
// Uses Canvas File Beta pattern from Figma: gray outer shell, white header
// with icon + labels, and a gray preview area containing a white document.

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
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '560px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header — white bar with canvas icon + labels */}
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          borderBottom: '1px solid var(--outline-tertiary)',
          borderRadius: '11px 11px 0 0',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          padding: '12px',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            backgroundColor: 'var(--color-lagoon-50)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name="canvas" size={20} color="var(--color-white)" />
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: '1 0 0',
            minWidth: '1px',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '16px',
              lineHeight: '22px',
              color: 'var(--content-primary)',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {accountName}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: '13px',
              lineHeight: '18px',
              color: 'var(--content-secondary)',
              margin: 0,
            }}
          >
            {subtitle}
          </p>
        </div>
      </div>

      {/* Preview area — gray bg with inset white document */}
      <div
        style={{
          padding: '12px',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--color-white)',
            width: '100%',
            padding: '18px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            lineHeight: '22px',
            color: 'var(--content-tertiary)',
          }}
        >
          {sections.map((s, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 'var(--text-base)',
                  lineHeight: '22px',
                  color: 'var(--content-tertiary)',
                  marginBottom: '2px',
                }}
              >
                {s.heading}
              </div>
              <div
                style={{
                  fontWeight: 400,
                  fontSize: 'var(--text-base)',
                  lineHeight: '22px',
                  color: 'var(--content-tertiary)',
                }}
              >
                {s.body}
              </div>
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
