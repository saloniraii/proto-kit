/**
 * NavBar Component
 *
 * Vertical navigation sidebar - leftmost panel in Slack
 * Contains workspace switcher, navigation tabs, and user profile
 */

import { Avatar } from '../atoms/Avatar';
import { Icon } from '../atoms/Icon';
import { NavTab } from '../molecules/NavTab';

interface NavBarProps {
  workspaceIcon?: string;
  workspaceBadge?: number;
  userAvatar?: string;
  userStatus?: 'online' | 'away' | 'dnd' | 'offline';
  userCustomStatus?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function NavBar({
  workspaceIcon = '/pages/a-rice/slackcrm-hg/images/workspaces/workspace-04.png',
  workspaceBadge = 0,
  userAvatar = '/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png',
  userStatus = 'online',
  userCustomStatus,
  activeTab = 'home',
  onTabChange,
}: NavBarProps) {
  const tabs = [
    { id: 'home', icon: 'home' as const, label: 'Home', notifier: true },
    { id: 'dms', icon: 'dm' as const, label: 'DMs', badge: 1 },
    { id: 'activity', icon: 'bell' as const, label: 'Activity', badge: 1 },
    { id: 'files', icon: 'files' as const, label: 'Files' },
    { id: 'later', icon: 'bookmark' as const, label: 'Later' },
    { id: 'agentforce', icon: 'agentforce' as const, label: 'Agentforce' },
    { id: 'tools', icon: 'tools' as const, label: 'Tools' },
    { id: 'more', icon: 'more' as const, label: 'More' },
  ];

  return (
    <nav
      style={{
        width: '76px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: 'var(--color-aubergine-80)',
        paddingTop: '6px',
        paddingBottom: '12px',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Top Section - Workspace Switcher */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingBottom: '20px',
          width: '100%',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '44px',
            height: '44px',
            padding: '4px',
          }}
        >
          {/* Workspace badge on the left */}
          {workspaceBadge > 0 && (
            <div
              style={{
                position: 'absolute',
                left: '-22px',
                top: '10px',
                display: 'flex',
                alignItems: 'center',
                height: '16px',
                padding: '0 5px',
                backgroundColor: 'var(--base-important)',
                borderTopRightRadius: '12px',
                borderBottomRightRadius: '12px',
                boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
                zIndex: 5,
              }}
            >
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 'var(--weight-bold)',
                  lineHeight: '15px',
                  color: 'var(--content-important)',
                }}
              >
                {workspaceBadge}
              </span>
            </div>
          )}

          {/* Stacked workspace icons (showing 3+ workspaces) */}
          <div
            style={{
              position: 'absolute',
              left: '5px',
              top: '16px',
              width: '26px',
              height: '26px',
              backgroundColor: 'var(--content-inverse-secondary)',
              opacity: 0.4,
              borderRadius: '5px',
              border: '1px solid var(--surface-secondary)',
              boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
              zIndex: 2,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '2px',
              top: '7px',
              width: '32px',
              height: '32px',
              backgroundColor: 'var(--content-inverse-secondary)',
              opacity: 0.6,
              borderRadius: '6px',
              border: '1px solid rgba(0,0,0,0.08)',
              zIndex: 3,
            }}
          />

          {/* Main workspace icon */}
          <img
            src={workspaceIcon}
            alt="Workspace"
            style={{
              position: 'relative',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              border: '1px solid rgba(0,0,0,0.08)',
              objectFit: 'cover',
              display: 'block',
              zIndex: 4,
            }}
          />
        </div>
      </div>

      {/* Middle Section - Navigation Tabs */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minHeight: '0',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          {tabs.map((tab) => (
            <NavTab
              key={tab.id}
              icon={tab.icon}
              label={tab.label}
              active={activeTab === tab.id}
              badge={tab.badge}
              showNotifier={tab.notifier}
              onClick={() => onTabChange?.(tab.id)}
            />
          ))}
        </div>
      </div>

      {/* Bottom Section - Admin + Add Button + Profile */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          padding: '12px 0',
          width: '100%',
        }}
      >
        {/* Admin / Workspace settings - opens admin web-app in a new tab */}
        <button
          onClick={() => window.open('/admin.html', '_blank', 'noopener')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            padding: '8px',
            backgroundColor: 'transparent',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
          }}
          aria-label="Workspace administration"
          title="Workspace administration"
        >
          <Icon name="cogs" size={20} color="#ffffff" />
        </button>

        {/* Add/Plus Button */}
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            padding: '8px',
            backgroundColor: 'var(--surface-inverse)',
            borderRadius: '18px',
            border: 'none',
            cursor: 'pointer',
          }}
          aria-label="Add workspace or channel"
        >
          <Icon name="plus" size={20} color="#ffffff" />
        </button>

        {/* User Profile */}
        <div
          style={{
            position: 'relative',
            width: '36px',
            paddingTop: userCustomStatus ? '24px' : '0',
          }}
        >
          {/* Custom status emoji background */}
          {userCustomStatus && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingTop: '4px',
                paddingBottom: '12px',
                backgroundColor: 'var(--surface-inverse)',
                borderTopLeftRadius: '8px',
                borderTopRightRadius: '8px',
                fontSize: '14px',
                lineHeight: '16px',
                zIndex: 1,
              }}
            >
              {userCustomStatus}
            </div>
          )}

          {/* Avatar - without custom status since we handle it above */}
          <Avatar
            src={userAvatar}
            size="medium"
            status={userStatus}
          />
        </div>
      </div>
    </nav>
  );
}
