/**
 * DMRow Molecule
 *
 * A row for a direct message in the sidebar
 */

import { Avatar } from '../atoms/Avatar';
import { Badge } from '../atoms/Badge';

interface DMRowProps {
  name: string;
  avatar?: string;
  status?: 'online' | 'away' | 'dnd' | 'offline';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
  onClick?: () => void;
}

export function DMRow({
  name,
  avatar,
  status = 'offline',
  isActive = false,
  isBold = false,
  badge,
  onClick,
}: DMRowProps) {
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
      <div style={{ flexShrink: 0 }}>
        <Avatar src={avatar || ''} size="small" status={status} />
      </div>
      <div
        style={{
          flex: '1 0 0',
          minWidth: '1px',
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-start',
        }}
      >
        <p
          style={{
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
            whiteSpace: 'nowrap',
            margin: 0,
          }}
        >
          {name}
        </p>
      </div>
      {badge !== undefined && badge > 0 && (
        <Badge count={badge} variant="notification" position="inline" />
      )}
    </div>
  );
}
