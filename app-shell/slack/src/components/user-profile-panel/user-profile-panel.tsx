/**
 * UserProfilePanel
 *
 * Displays user profile information in a side panel (similar to DetailPanel).
 * Shows avatar, name, title, contact info, and status.
 */

import { useState } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import type { UserProfile } from '../../data/mockUsers';
import { EditableText } from '../content-editor/editable-text';

// ─── Field row ────────────────────────────────────────────────────────────────

interface FieldRowProps {
  label: string;
  value: React.ReactNode;
}

function FieldRow({ label, value }: FieldRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        alignItems: 'flex-start',
        width: '100%',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          flex: '1 0 0',
          minWidth: '100px',
          maxWidth: '144px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-family-default)',
            fontWeight: 400,
            fontSize: '15px',
            lineHeight: '22px',
            color: 'var(--dt_color-content-ter)',
            margin: 0,
          }}
        >
          {label}
        </p>
      </div>
      <div
        style={{
          flex: '1 0 0',
          minWidth: '140px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
        }}
      >
        {typeof value === 'string' ? (
          <p
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '22px',
              color: 'var(--dt_color-content-pry)',
              margin: 0,
            }}
          >
            {value}
          </p>
        ) : (
          value
        )}
      </div>
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

interface StatusIndicatorProps {
  status: 'online' | 'away' | 'offline';
}

function StatusIndicator({ status }: StatusIndicatorProps) {
  const colors = {
    online: 'rgb(var(--dt_color-plt-grass-50))',
    away: 'rgb(var(--dt_color-plt-sunflower-50))',
    offline: 'rgb(var(--dt_color-plt-gray-40))',
  };

  return (
    <div
      style={{
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        backgroundColor: colors[status],
        border: '2px solid var(--dt_color-constants-white)',
        flexShrink: 0,
      }}
    />
  );
}

// ─── Header icon button ───────────────────────────────────────────────────────

function HeaderIconButton({
  icon,
  label,
  onClick,
}: {
  icon: 'arrow-left' | 'arrow-right' | 'edit' | 'close' | 'share';
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      style={{
        width: '28px',
        height: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        borderRadius: '4px',
        background: 'none',
        cursor: 'pointer',
        color: 'var(--dt_color-content-sec)',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--dt_color-surf-pry)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <SvgIcon name={icon} size="18" />
    </button>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

interface UserProfilePanelProps {
  user: UserProfile;
  onClose: () => void;
}

export function UserProfilePanel({ user, onClose }: UserProfilePanelProps) {
  return (
    <div
      style={{
        width: '320px',
        flexShrink: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--dt_color-constants-white)',
        borderLeft: '1px solid var(--dt_color-otl-ter)',
        borderRadius: '0 6px 6px 0',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* ── Sticky header ── */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          height: '48px',
          alignItems: 'center',
          paddingLeft: '20px',
          paddingRight: '8px',
          paddingTop: '6px',
          paddingBottom: '6px',
          flexShrink: 0,
          backgroundColor: 'var(--dt_color-constants-white)',
          borderBottom: '1px solid var(--dt_color-otl-ter)',
          zIndex: 2,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Title */}
        <div
          style={{
            display: 'flex',
            flex: '1 0 0',
            alignItems: 'center',
            gap: '8px',
            minWidth: '1px',
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 900,
              fontSize: '18px',
              lineHeight: '24px',
              color: 'var(--dt_color-content-pry)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flexShrink: 1,
            }}
          >
            <EditableText contentKey="profilePanel.header.title" fallback="Profile" />
          </span>
        </div>

        {/* Close button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0px', flexShrink: 0 }}>
          <HeaderIconButton icon="close" label="Close" onClick={onClose} />
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div
        style={{
          flex: '1 0 0',
          minHeight: '1px',
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* User avatar and name section */}
        <div
          style={{
            padding: '32px 20px 24px',
            borderBottom: '1.5px solid var(--dt_color-otl-ter)',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          {/* Avatar with status indicator */}
          <div style={{ position: 'relative' }}>
            <img
              src={user.avatarSrc}
              alt={user.name}
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '8px',
                objectFit: 'cover',
              }}
            />
            {user.status && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                }}
              >
                <StatusIndicator status={user.status} />
              </div>
            )}
          </div>

          {/* Name and title */}
          <div style={{ textAlign: 'center' }}>
            <h2
              style={{
                fontFamily: 'var(--font-family-default)',
                fontWeight: 900,
                fontSize: '22px',
                lineHeight: '30px',
                color: 'var(--dt_color-content-pry)',
                margin: '0 0 4px',
              }}
            >
              {user.name}
            </h2>
            {user.title && (
              <p
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontWeight: 400,
                  fontSize: '13px',
                  lineHeight: '18px',
                  color: 'var(--dt_color-content-sec)',
                  margin: 0,
                }}
              >
                {user.title}
              </p>
            )}
          </div>

          {/* Status message */}
          {user.statusText && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '16px',
                backgroundColor: 'var(--dt_color-surf-pry)',
              }}
            >
              {user.statusEmoji && (
                <span style={{ fontSize: '14px' }}>{user.statusEmoji}</span>
              )}
              <span
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontWeight: 400,
                  fontSize: '13px',
                  lineHeight: '18px',
                  color: 'var(--dt_color-content-pry)',
                }}
              >
                {user.statusText}
              </span>
            </div>
          )}
        </div>

        {/* Contact details */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            padding: '20px',
            flex: 1,
          }}
        >
          {user.email && <FieldRow label="Email" value={user.email} />}
          {user.phone && <FieldRow label="Phone" value={user.phone} />}
          {user.timezone && (
            <FieldRow
              label="Local time"
              value={`${user.localTime} (${user.timezone})`}
            />
          )}
        </div>
      </div>

      {/* ── Sticky footer with action buttons ── */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          padding: '12px 20px',
          borderTop: '1px solid var(--dt_color-otl-ter)',
          flexShrink: 0,
          backgroundColor: 'var(--dt_color-constants-white)',
        }}
      >
        <ActionButton label={<EditableText contentKey="profilePanel.footer.message" fallback="Message" />} primary />
        <ActionButton label={<EditableText contentKey="profilePanel.footer.call" fallback="Call" />} />
      </div>
    </div>
  );
}

// ─── Action button ────────────────────────────────────────────────────────────

function ActionButton({
  label,
  primary,
  onClick,
}: {
  label: React.ReactNode;
  primary?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '32px',
        paddingLeft: '12px',
        paddingRight: '12px',
        borderRadius: '4px',
        border: primary ? 'none' : '1px solid var(--dt_color-otl-sec)',
        backgroundColor: primary
          ? 'rgb(var(--dt_color-plt-aubergine-70))'
          : 'var(--dt_color-constants-white)',
        fontFamily: 'var(--font-family-default)',
        fontWeight: 700,
        fontSize: '13px',
        lineHeight: '18px',
        color: primary
          ? 'var(--dt_color-constants-white)'
          : 'var(--dt_color-content-pry)',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = primary
          ? 'rgb(var(--dt_color-plt-aubergine-60))'
          : 'var(--dt_color-surf-pry)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = primary
          ? 'rgb(var(--dt_color-plt-aubergine-70))'
          : 'var(--dt_color-constants-white)';
      }}
    >
      {label}
    </button>
  );
}
