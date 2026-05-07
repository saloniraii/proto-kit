/**
 * TopBar Component
 *
 * Navigation controls and search bar
 * Top-most bar across the entire application (browser-based, no native window controls)
 */

import { Icon } from '../atoms/Icon';
import { Caption } from '../atoms/Typography';

interface TopBarProps {
  workspaceName?: string;
  onSearch?: (query: string) => void;
  onBack?: () => void;
  onForward?: () => void;
  onHistory?: () => void;
  onHelp?: () => void;
}

export function TopBar({
  workspaceName = 'Acme Inc',
  onSearch,
  onBack,
  onForward,
  onHistory,
  onHelp,
}: TopBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: '40px',
        width: '100%',
        backgroundColor: 'var(--color-aubergine-90)',
        paddingLeft: '8px',
        paddingRight: '8px',
        flexShrink: 0,
      }}
    >
      {/* Navigation controls - back/forward/history */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          paddingRight: '8px',
        }}
      >
        <IconButton onClick={onBack} aria-label="Back" icon="arrow-left" />
        <IconButton onClick={onForward} aria-label="Forward" icon="arrow-right" />
        <IconButton onClick={onHistory} aria-label="History" icon="clock" />
      </div>

      {/* Center - Search bar (shrunk + centered) */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
        <div
          style={{
            width: '33%',
            display: 'flex',
            alignItems: 'center',
            height: '30px',
            backgroundColor: 'var(--surface-inverse)',
            borderRadius: '6px',
            paddingLeft: '12px',
            paddingRight: '12px',
            gap: '8px',
            cursor: 'text',
          }}
          onClick={() => onSearch?.('')}
        >
          <Icon name="search" size={16} color="white" />
          <Caption
            style={{
              color: 'white',
              whiteSpace: 'nowrap',
            }}
          >
            Search {workspaceName}
          </Caption>
        </div>

        <img
          src="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
          alt="Slackbot"
          style={{ width: '24px', height: '24px', borderRadius: '4px', flexShrink: 0 }}
        />
      </div>

      {/* Right side - Help icon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '8px',
        }}
      >
        <IconButton onClick={onHelp} aria-label="Help" icon="help-circle" />
      </div>
    </div>
  );
}

// Helper component for icon buttons
function IconButton({
  onClick,
  icon,
  'aria-label': ariaLabel,
}: {
  onClick?: () => void;
  icon: 'arrow-left' | 'arrow-right' | 'clock' | 'help-circle';
  'aria-label': string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '28px',
        height: '28px',
        padding: '1px',
        borderRadius: '4px',
        border: 'none',
        backgroundColor: 'transparent',
        color: 'white',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--surface-inverse)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <Icon name={icon} size={20} color="white" />
    </button>
  );
}
