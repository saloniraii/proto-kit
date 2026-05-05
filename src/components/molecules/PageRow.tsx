/**
 * PageRow Molecule
 *
 * A row in the sidebar for top-level pages (Unreads, Threads, Drafts & sent, etc.)
 */

import { Icon, type IconName } from '../atoms/Icon';
import { Badge } from '../atoms/Badge';
import type { ReactNode } from 'react';

interface PageRowProps {
  icon?: IconName;
  label: string;
  badge?: number;
  isActive?: boolean;
  onClick?: () => void;
  rightContent?: ReactNode;
  avatarSrc?: string;
}

export function PageRow({
  icon,
  label,
  badge,
  isActive = false,
  onClick,
  rightContent,
  avatarSrc,
}: PageRowProps) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        gap: '8px',
        height: '28px',
        alignItems: 'center',
        paddingLeft: '8px',
        paddingRight: '4px',
        borderRadius: '6px',
        cursor: 'pointer',
        width: '100%',
        backgroundColor: isActive ? 'var(--color-aubergine-60)' : 'transparent',
      }}
    >
      <div style={{ width: '16px', height: '16px', flexShrink: 0 }}>
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={label}
            style={{
              width: '16px',
              height: '16px',
              borderRadius: '4px',
            }}
          />
        ) : (
          icon && (
            <Icon
              name={icon}
              size={16}
              color={
                isActive
                  ? '#ffffff'
                  : 'rgba(255, 255, 255, 0.7)'
              }
            />
          )
        )}
      </div>
      <p
        style={{
          flex: '1 0 0',
          minWidth: '1px',
          fontFamily: 'var(--font-sans)',
          fontWeight: 400,
          fontSize: 'var(--text-base)',
          lineHeight: '22px',
          color: isActive
            ? '#ffffff'
            : 'rgba(255, 255, 255, 0.7)',
          margin: 0,
        }}
      >
        {label}
      </p>
      {badge !== undefined && badge > 0 && (
        <Badge count={badge} variant="notification" position="inline" />
      )}
      {rightContent}
    </div>
  );
}
