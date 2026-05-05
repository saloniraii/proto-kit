/**
 * ChannelRow Molecule
 *
 * A row for a channel in the sidebar
 */

import { Icon, type IconName } from '../atoms/Icon';
import { Badge } from '../atoms/Badge';

interface ChannelRowProps {
  name: string;
  icon?: IconName;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
  onClick?: () => void;
}

export function ChannelRow({
  name,
  icon = 'channel',
  isActive = false,
  isBold = false,
  badge,
  onClick,
}: ChannelRowProps) {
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
      <div style={{ width: '16px', height: '16px', flexShrink: 0 }}>
        <Icon
          name={icon}
          size={16}
          color={
            isActive
              ? '#ffffff'
              : isBold
              ? '#ffffff'
              : 'rgba(255, 255, 255, 0.7)'
          }
        />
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
        {name}
      </p>
      {badge !== undefined && badge > 0 && (
        <Badge count={badge} variant="notification" position="inline" />
      )}
    </div>
  );
}
