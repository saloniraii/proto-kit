/**
 * MPDMRow Molecule
 *
 * A row for a multi-person direct message in the sidebar
 */

import { Badge } from '../atoms/Badge';

interface MPDMRowProps {
  names: string;
  participantCount: number;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
  onClick?: () => void;
}

export function MPDMRow({
  names,
  participantCount,
  isActive = false,
  isBold = false,
  badge,
  onClick,
}: MPDMRowProps) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        gap: '8px',
        height: '28px',
        alignItems: 'center',
        paddingLeft: '24px',
        paddingRight: '4px',
        borderRadius: '6px',
        cursor: 'pointer',
        width: '100%',
        backgroundColor: isActive ? 'var(--color-aubergine-60)' : 'transparent',
      }}
    >
      {/* Multi-person indicator */}
      <div
        style={{
          width: '16px',
          height: '16px',
          backgroundColor: 'var(--surface-inverse)',
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: 'var(--text-micro)',
            lineHeight: '18px',
            color: 'var(--color-aubergine-10)',
            margin: 0,
          }}
        >
          {participantCount}
        </p>
      </div>

      <p
        style={{
          flex: '1 0 0',
          minWidth: '1px',
          fontFamily: 'var(--font-sans)',
          fontWeight: isBold && !isActive ? 900 : 400,
          fontSize: 'var(--text-base)',
          lineHeight: '22px',
          color:
            isActive
              ? '#ffffff'
              : isBold
              ? '#ffffff'
              : 'rgba(255, 255, 255, 0.7)',
          margin: 0,
        }}
      >
        {names}
      </p>
      {badge !== undefined && badge > 0 && (
        <Badge count={badge} variant="notification" position="inline" />
      )}
    </div>
  );
}
