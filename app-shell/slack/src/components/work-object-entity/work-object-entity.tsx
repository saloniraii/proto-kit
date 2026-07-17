import React from 'react';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';

interface WorkObjectEntityProps {
  avatarSrc?: string;
  avatarIcon?: IconName;
  avatarColor?: string;
  avatarIconColor?: string;
  primaryLabel: string;
  primaryBadge?: string;
  primaryBadgeColor?: string;
  secondaryLabel?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  headerAction?: React.ReactNode;
}

export function WorkObjectEntity({
  avatarSrc,
  avatarIcon,
  avatarColor = 'rgb(var(--dt_color-plt-ocean-50))',
  avatarIconColor = 'var(--dt_color-constants-white)',
  primaryLabel,
  primaryBadge,
  primaryBadgeColor = 'rgb(var(--dt_color-plt-ocean-50))',
  secondaryLabel,
  children,
  onClick,
  headerAction,
}: WorkObjectEntityProps) {
  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: 'var(--dt_color-constants-white)',
        border: '1px solid var(--dt_color-otl-ter)',
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '480px',
        cursor: onClick ? 'pointer' : 'default',
      }}
      onMouseEnter={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--dt_color-base-sec)'; } : undefined}
      onMouseLeave={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--dt_color-constants-white)'; } : undefined}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          padding: '12px',
          width: '100%',
          boxSizing: 'border-box',
          borderBottom: children ? '1px solid var(--dt_color-otl-ter)' : 'none',
        }}
      >
        {/* Icon thumbnail */}
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            flexShrink: 0,
            overflow: 'hidden',
            backgroundColor: avatarSrc ? 'transparent' : avatarColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : avatarIcon ? (
            <div style={{ color: avatarIconColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SvgIcon name={avatarIcon} size="20" />
            </div>
          ) : null}
        </div>

        {/* Labels */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            flex: '1 0 0',
            minWidth: '1px',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '6px',
              alignItems: 'center',
              width: '100%',
              overflow: 'hidden',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-family-default)',
                fontWeight: 700,
                fontSize: '16px',
                lineHeight: '22px',
                color: 'var(--dt_color-content-pry)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flexShrink: 1,
              }}
            >
              {primaryLabel}
            </p>
            {primaryBadge && (
              <span
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontSize: '11px',
                  fontWeight: 700,
                  lineHeight: '16px',
                  color: 'var(--dt_color-constants-white)',
                  backgroundColor: primaryBadgeColor,
                  borderRadius: '3px',
                  padding: '1px 5px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {primaryBadge}
              </span>
            )}
          </div>
          {secondaryLabel && (
            <p
              style={{
                fontFamily: 'var(--font-family-default)',
                fontWeight: 400,
                fontSize: '13px',
                lineHeight: '18px',
                color: 'var(--dt_color-content-sec)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '100%',
              }}
            >
              {secondaryLabel}
            </p>
          )}
        </div>

        {headerAction && (
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
            {headerAction}
          </div>
        )}
      </div>

      {/* Body — content area below header separator */}
      {children && (
        <div
          style={{
            padding: '12px',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

// ─── Lead Entity ──────────────────────────────────────────────────────────────

interface LeadEntityField {
  label: string;
  value: string;
}

interface LeadEntityProps {
  name: string;
  company?: string;
  title?: string;
  status?: string;
  statusColor?: string;
  fields?: LeadEntityField[];
  onClick?: () => void;
}

export function LeadEntity({
  name,
  company,
  title,
  status = 'New',
  statusColor = 'rgb(var(--dt_color-plt-jade-60))',
  fields = [],
  onClick,
}: LeadEntityProps) {
  return (
    <WorkObjectEntity
      avatarIcon="sf-lead"
      avatarColor="rgb(var(--dt_color-plt-ocean-50))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel={name}
      primaryBadge={status}
      primaryBadgeColor={statusColor}
      secondaryLabel={[title, company].filter(Boolean).join(' · ')}
      onClick={onClick}
    >
      {fields.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            columnGap: '12px',
            rowGap: '2px',
          }}
        >
          {fields.map((f) => (
            <React.Fragment key={f.label}>
              <span
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontSize: 'var(--dt_static_type-size-micro)',
                  lineHeight: '18px',
                  color: 'var(--dt_color-content-ter)',
                  whiteSpace: 'nowrap',
                }}
              >
                {f.label}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontSize: 'var(--dt_static_type-size-micro)',
                  lineHeight: '18px',
                  color: 'var(--dt_color-content-pry)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {f.value}
              </span>
            </React.Fragment>
          ))}
        </div>
      )}
    </WorkObjectEntity>
  );
}
