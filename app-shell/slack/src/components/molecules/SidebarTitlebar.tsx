/**
 * SidebarTitlebar Molecule
 *
 * The top section of the sidebar showing workspace name and action buttons
 */

import { Icon } from '../atoms/Icon';

interface SidebarTitlebarProps {
  workspaceName: string;
  onSettingsClick?: () => void;
  onComposeClick?: () => void;
}

export function SidebarTitlebar({
  workspaceName,
  onSettingsClick,
  onComposeClick,
}: SidebarTitlebarProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        height: '50px',
        alignItems: 'center',
        paddingLeft: '16px',
        paddingRight: '4px',
        width: '100%',
        flexShrink: 0,
      }}
    >
      {/* Left - Workspace name with dropdown */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: '1 0 0',
          minWidth: '1px',
          overflow: 'hidden',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 900,
            fontSize: '18px',
            lineHeight: '27px',
            color: '#ffffff',
            whiteSpace: 'nowrap',
            margin: 0,
          }}
        >
          {workspaceName}
        </p>
        <div
          style={{
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name="caret-down" size={16} color="#ffffff" />
        </div>
      </div>

      {/* Right - Action buttons */}
      <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <button
          onClick={onSettingsClick}
          style={{
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: 0,
          }}
          aria-label="Settings"
        >
          <Icon name="settings" size={16} color="#ffffff" />
        </button>
        <button
          onClick={onComposeClick}
          style={{
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: 0,
          }}
          aria-label="Compose new message"
        >
          <Icon name="compose" size={16} color="#ffffff" />
        </button>
      </div>
    </div>
  );
}
