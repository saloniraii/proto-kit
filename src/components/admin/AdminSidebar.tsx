/**
 * AdminSidebar
 *
 * Left navigation for the admin web-app surface. Matches the real Slack
 * workspace admin: workspace identity at top (logo + name + "Open in Slack"),
 * primary nav, account menu pinned to the bottom.
 */

import { Icon, type IconName } from '../atoms/Icon';

export type AdminSection =
  | 'home'
  | 'people'
  | 'profiles'
  | 'integrations'
  | 'channels'
  | 'slack-connect'
  | 'salesforce'
  | 'analytics'
  | 'roles'
  | 'security'
  | 'settings';

export type AdminSubSection =
  // salesforce
  | 'sf-organizations'
  | 'sf-agentforce'
  | 'sf-data-cloud'
  | 'sf-mcp'
  | 'sf-subscription'
  // settings
  | 'settings-permissions'
  | 'settings-customize'
  | 'settings-billing'
  | 'settings-deprecations'
  | 'settings-about';

interface NavItem {
  id: AdminSection;
  label: string;
  icon: IconName;
  external?: boolean;
  children?: { id: AdminSubSection; label: string }[];
}

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'people', label: 'People', icon: 'user-groups' },
  { id: 'profiles', label: 'Profiles', icon: 'user-directory' },
  { id: 'integrations', label: 'Integrations', icon: 'apps', external: true },
  { id: 'channels', label: 'Channels', icon: 'channel' },
  { id: 'slack-connect', label: 'Slack Connect', icon: 'shared-channel' },
  {
    id: 'salesforce',
    label: 'Salesforce',
    icon: 'sf-cloud',
    children: [
      { id: 'sf-organizations', label: 'Salesforce organizations' },
      { id: 'sf-agentforce', label: 'Agentforce' },
      { id: 'sf-data-cloud', label: 'Data Cloud' },
      { id: 'sf-mcp', label: 'Salesforce MCP Servers' },
      { id: 'sf-subscription', label: 'Manage Salesforce subscription' },
    ],
  },
  { id: 'analytics', label: 'Analytics', icon: 'gauge' },
  { id: 'roles', label: 'Roles & permissions', icon: 'key' },
  { id: 'security', label: 'Security', icon: 'security' },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    children: [
      { id: 'settings-permissions', label: 'Settings & permissions' },
      { id: 'settings-customize', label: 'Customize' },
      { id: 'settings-billing', label: 'Billing' },
      { id: 'settings-deprecations', label: 'Deprecations' },
      { id: 'settings-about', label: 'About this workspace' },
    ],
  },
];

interface AdminSidebarProps {
  workspaceName: string;
  workspaceIcon: string;
  activeSection: AdminSection;
  activeSubSection?: AdminSubSection;
  onSectionClick: (id: AdminSection) => void;
  onSubSectionClick?: (id: AdminSubSection) => void;
  userAvatar: string;
  userName: string;
}

export function AdminSidebar({
  workspaceName,
  workspaceIcon,
  activeSection,
  activeSubSection,
  onSectionClick,
  onSubSectionClick,
  userAvatar,
  userName,
}: AdminSidebarProps) {
  return (
    <aside
      style={{
        width: '248px',
        height: '100%',
        backgroundColor: 'var(--base-primary)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      {/* Workspace header — logo, name, "Open in Slack" link */}
      <div
        style={{
          padding: '24px 20px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '8px',
        }}
      >
        <img
          src={workspaceIcon}
          alt={`${workspaceName} avatar`}
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '8px',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        <div
          style={{
            fontSize: 'var(--text-subtitle)',
            lineHeight: 'var(--leading-subtitle)',
            fontWeight: 'var(--weight-black)',
            color: 'var(--content-primary)',
            marginTop: '4px',
          }}
        >
          {workspaceName}
        </div>
        <a
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: 'var(--text-caption)',
            color: 'var(--content-link)',
            textDecoration: 'none',
          }}
        >
          Open in Slack
          <Icon name="new-window" size={14} />
        </a>
      </div>

      {/* Nav list — scrolls if it overflows */}
      <nav
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: '4px 8px',
        }}
        aria-label="Admin navigation menu"
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const showChildren = isActive && item.children && item.children.length > 0;
          return (
            <div key={item.id}>
              <button
                onClick={() => onSectionClick(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: isActive
                    ? 'var(--base-secondary)'
                    : 'transparent',
                  color: 'var(--content-primary)',
                  fontSize: 'var(--text-base)',
                  fontWeight: isActive
                    ? 'var(--weight-bold)'
                    : 'var(--weight-regular)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon name={item.icon} size={20} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.external && (
                  <Icon name="new-window" size={16} color="var(--content-secondary)" />
                )}
              </button>

              {showChildren &&
                item.children!.map((child) => {
                  const childActive = activeSubSection === child.id;
                  return (
                    <button
                      key={child.id}
                      onClick={() => onSubSectionClick?.(child.id)}
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '6px 12px 6px 44px',
                        border: 'none',
                        borderRadius: '6px',
                        backgroundColor: childActive
                          ? 'var(--base-secondary)'
                          : 'transparent',
                        color: 'var(--content-primary)',
                        fontSize: 'var(--text-caption)',
                        fontWeight: childActive
                          ? 'var(--weight-bold)'
                          : 'var(--weight-regular)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                      }}
                    >
                      {child.label}
                    </button>
                  );
                })}
            </div>
          );
        })}
      </nav>

      {/* Account menu pinned to bottom */}
      <button
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          width: '100%',
          padding: '12px 20px',
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          fontFamily: 'inherit',
          textAlign: 'left',
          flexShrink: 0,
        }}
        aria-haspopup="menu"
      >
        <img
          src={userAvatar}
          alt={`${userName} avatar`}
          width={32}
          height={32}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        <span
          style={{
            flex: 1,
            fontSize: 'var(--text-base)',
            color: 'var(--content-primary)',
          }}
        >
          {userName}
        </span>
        <Icon name="caret-down" size={16} color="var(--content-secondary)" />
      </button>
    </aside>
  );
}
