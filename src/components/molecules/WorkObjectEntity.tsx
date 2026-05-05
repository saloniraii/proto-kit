/**
 * WorkObjectEntity Molecule
 *
 * Preview card for a shared CRM record — mirrors the Slack "Work Object Entity" unfurl spec.
 * Max width: 480px. Header: 36px avatar + primary label + timestamp + secondary label.
 * Body: content slot indented to align with text column (pl-60).
 *
 * Spec: https://www.figma.com/design/uuzKZvAxmOWZSDuZjkAfmQ/...?node-id=27078:88282
 */

import { Icon, type IconName } from '../atoms/Icon';

interface WorkObjectEntityProps {
  /** Small label shown above the card (e.g. "Lead") */
  label?: string;
  /** 36×36 avatar image src — takes priority over icon/fallback */
  avatarSrc?: string;
  /** Icon name to render in the avatar slot */
  avatarIcon?: IconName;
  /** Avatar background color */
  avatarColor?: string;
  /** Icon/text color inside the avatar */
  avatarIconColor?: string;
  primaryLabel: string;
  /** Badge rendered inline after the primary label */
  primaryBadge?: string;
  primaryBadgeColor?: string;
  secondaryLabel?: string;
  timestamp?: string;
  children?: React.ReactNode;
  onClick?: () => void;
}

export function WorkObjectEntity({
  label,
  avatarSrc,
  avatarIcon,
  avatarColor = 'var(--color-ocean-50)',
  avatarIconColor = 'var(--color-white)',
  primaryLabel,
  primaryBadge,
  primaryBadgeColor = 'var(--color-ocean-50)',
  secondaryLabel,
  timestamp,
  children,
  onClick,
}: WorkObjectEntityProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%', maxWidth: '480px', backgroundColor: 'var(--color-white)' }}>
      {/* Attachment label */}
      {label && (
        <div
          style={{
            display: 'flex',
            gap: '4px',
            alignItems: 'center',
            paddingTop: '4px',
            paddingBottom: '4px',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              lineHeight: '18px',
              fontWeight: 400,
              color: 'var(--content-secondary)',
              whiteSpace: 'nowrap',
            }}
          >
            {label} ▾
          </span>
        </div>
      )}

      {/* Card */}
      <div
        onClick={onClick}
        style={{
          backgroundColor: 'var(--color-white)',
          border: '1px solid var(--outline-tertiary)',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          overflow: 'hidden',
          width: '100%',
          cursor: onClick ? 'pointer' : 'default',
        }}
        onMouseEnter={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--surface-highlight-1)'; } : undefined}
        onMouseLeave={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--color-white)'; } : undefined}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
            padding: '12px',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Avatar */}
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
              <Icon name={avatarIcon} size={20} color={avatarIconColor} />
            ) : null}
          </div>

          {/* Title + meta */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              flex: '1 0 0',
              minWidth: '1px',
              alignSelf: 'stretch',
            }}
          >
            {/* Top row: primary label + timestamp */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                width: '100%',
                whiteSpace: 'nowrap',
              }}
            >
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flex: '1 0 0', minWidth: '1px', overflow: 'hidden' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 700,
                    fontSize: '15px',
                    lineHeight: '22px',
                    color: 'var(--content-primary)',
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
                      fontFamily: 'var(--font-sans)',
                      fontSize: '11px',
                      fontWeight: 700,
                      lineHeight: '16px',
                      color: 'var(--color-white)',
                      backgroundColor: primaryBadgeColor,
                      borderRadius: '3px',
                      paddingLeft: '5px',
                      paddingRight: '5px',
                      paddingTop: '1px',
                      paddingBottom: '1px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {primaryBadge}
                  </span>
                )}
              </div>
              {timestamp && (
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: '13px',
                    lineHeight: '18px',
                    color: 'var(--content-tertiary)',
                    margin: 0,
                    flexShrink: 0,
                    textAlign: 'right',
                  }}
                >
                  {timestamp}
                </p>
              )}
            </div>

            {/* Secondary label */}
            {secondaryLabel && (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: '13px',
                    lineHeight: '18px',
                    color: 'var(--content-secondary)',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {secondaryLabel}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Body — content slot, indented to align with text column */}
        {children && (
          <div
            style={{
              paddingLeft: '60px',
              paddingRight: '12px',
              paddingTop: '0px',
              paddingBottom: '12px',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            {children}
          </div>
        )}
      </div>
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
  timestamp?: string;
  onClick?: () => void;
}

export function LeadEntity({
  name,
  company,
  title,
  status = 'New',
  statusColor = 'var(--color-jade-60)',
  fields = [],
  timestamp,
  onClick,
}: LeadEntityProps) {
  return (
    <WorkObjectEntity
      label="Lead"
      avatarIcon="sf-lead"
      avatarColor="var(--color-ocean-50)"
      avatarIconColor="var(--color-white)"
      primaryLabel={name}
      primaryBadge={status}
      primaryBadgeColor={statusColor}
      secondaryLabel={[title, company].filter(Boolean).join(' · ')}
      timestamp={timestamp}
      onClick={onClick}
    >
      {/* Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
        {/* Key fields */}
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
              <>
                <span
                  key={`label-${f.label}`}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    lineHeight: '18px',
                    color: 'var(--content-tertiary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.label}
                </span>
                <span
                  key={`value-${f.label}`}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    lineHeight: '18px',
                    color: 'var(--content-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.value}
                </span>
              </>
            ))}
          </div>
        )}
      </div>
    </WorkObjectEntity>
  );
}
