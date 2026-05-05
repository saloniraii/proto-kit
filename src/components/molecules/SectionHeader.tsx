/**
 * SectionHeader Molecule
 *
 * A collapsible section header in the sidebar (Starred, Channels, Direct messages)
 */

import { Icon, type IconName } from '../atoms/Icon';

interface SectionHeaderProps {
  icon: IconName;
  label: string;
  onClick?: () => void;
}

export function SectionHeader({
  icon,
  label,
  onClick,
}: SectionHeaderProps) {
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
        cursor: onClick ? 'pointer' : 'default',
        width: '100%',
      }}
    >
      <div style={{ width: '16px', height: '16px', flexShrink: 0 }}>
        <Icon name={icon} size={16} color="rgba(255, 255, 255, 0.7)" />
      </div>
      <p
        style={{
          flex: '1 0 0',
          minWidth: '1px',
          fontFamily: 'var(--font-sans)',
          fontWeight: 400,
          fontSize: 'var(--text-base)',
          lineHeight: '22px',
          color: 'rgba(255, 255, 255, 0.7)',
          margin: 0,
        }}
      >
        {label}
      </p>
    </div>
  );
}
