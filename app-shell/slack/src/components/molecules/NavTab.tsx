/**
 * NavTab Component
 *
 * Individual navigation tab item for the vertical nav bar
 */

import { Icon, type IconProps } from '../atoms/Icon';
import { Badge } from '../atoms/Badge';
import { Caption } from '../atoms/Typography';

interface NavTabProps {
  icon: IconProps['name'];
  label: string;
  active?: boolean;
  badge?: number;
  showNotifier?: boolean; // Small dot indicator
  onClick?: () => void;
}

export function NavTab({
  icon,
  label,
  active = false,
  badge,
  showNotifier = false,
  onClick,
}: NavTabProps) {
  return (
    <button
      onClick={onClick}
      style={{
        position: 'relative',
        display: 'block',
        width: '52px',
        height: '52px',
        padding: '8px',
        borderRadius: '12px',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        flexShrink: 0,
      }}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
    >
      {/* Background for active state */}
      {active && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '8px',
            right: '8px',
            height: '36px',
            backgroundColor: 'var(--surface-inverse)',
            borderRadius: '8px',
            zIndex: 1,
          }}
        />
      )}

      {/* Icon - centered in the tab area (not including label) */}
      <div
        style={{
          position: 'absolute',
          top: 'calc(50% - 8px)',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 2,
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: active ? '24px' : '20px',
          height: active ? '24px' : '20px',
        }}
      >
        <Icon name={icon} size={active ? 24 : 20} filled={active} color="white" />
      </div>

      {/* Notifier dot (top right) */}
      {showNotifier && (
        <Badge variant="dot" position="top-right" />
      )}

      {/* Badge count (top right) */}
      {badge !== undefined && badge > 0 && (
        <Badge count={badge} position="top-right" />
      )}

      {/* Label (always visible below icon) */}
      <Caption
        weight="bold"
        style={{
          position: 'absolute',
          bottom: '14px',
          left: '50%',
          transform: 'translate(-50%, 100%)',
          color: 'white',
          whiteSpace: 'nowrap',
          width: '68px',
          textAlign: 'center',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          zIndex: 4,
          pointerEvents: 'none',
          fontSize: '11px',
          lineHeight: '12px',
        }}
      >
        {label}
      </Caption>
    </button>
  );
}
