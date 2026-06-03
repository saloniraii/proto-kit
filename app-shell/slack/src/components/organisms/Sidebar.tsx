/**
 * Sidebar Organism
 *
 * The main sidebar navigation for the workspace
 * Contains pages, channels, and direct messages
 */

import { SidebarTitlebar } from '../molecules/SidebarTitlebar';
import { PageRow } from '../molecules/PageRow';
import { SectionHeader } from '../molecules/SectionHeader';
import { ChannelRow } from '../molecules/ChannelRow';
import { SidebarDivider } from '../molecules/SidebarDivider';
import { Icon } from '../atoms/Icon';

interface App {
  id: string;
  name: string;
  icon?: string;
  isActive?: boolean;
  isBold?: boolean;
}

interface SalesforceItem {
  id: string;
  name: string;
  icon: 'sf-lead' | 'sf-account' | 'sf-opportunity' | 'lock';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface SidebarProps {
  workspaceName: string;
  activePage?: string;
  onPageClick?: (page: string) => void;
  apps?: App[];
  salesforceItems?: SalesforceItem[];
  onAppClick?: (appId: string) => void;
  onSalesforceClick?: (itemId: string) => void;
  onSettingsClick?: () => void;
  onComposeClick?: () => void;
}

export function Sidebar({
  workspaceName,
  activePage = '',
  onPageClick,
  apps = [],
  salesforceItems = [],
  onAppClick,
  onSalesforceClick,
  onSettingsClick,
  onComposeClick,
}: SidebarProps) {
  return (
    <div
      style={{
        position: 'relative',
        width: '270px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Sidebar Content */}
      <div
        style={{
          backgroundColor: 'var(--color-aubergine-70)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          height: '100%',
          overflowX: 'clip',
          overflowY: 'auto',
          borderTopLeftRadius: 'var(--radius-md)',
          borderBottomLeftRadius: 'var(--radius-md)',
          boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        }}
      >
        {/* Titlebar */}
        <SidebarTitlebar
          workspaceName={workspaceName}
          onSettingsClick={onSettingsClick}
          onComposeClick={onComposeClick}
        />

        {/* Main content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            alignItems: 'flex-start',
            paddingLeft: '8px',
            paddingRight: '8px',
            paddingBottom: '16px',
            width: '100%',
            flexShrink: 0,
          }}
        >
          {/* Pages section */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              width: '100%',
              flexShrink: 0,
            }}
          >
            <PageRow
              label="Slackbot"
              avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
              isActive={activePage === 'slackbot'}
              onClick={() => onPageClick?.('slackbot')}
            />
            <PageRow
              label="Skillsbot"
              avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
              isActive={activePage === 'skillsbot'}
              onClick={() => onPageClick?.('skillsbot')}
            />
            <PageRow
              icon="document"
              label="Unreads"
              isActive={activePage === 'unreads'}
              onClick={() => onPageClick?.('unreads')}
            />
            <PageRow
              icon="threads"
              label="Threads"
              isActive={activePage === 'threads'}
              onClick={() => onPageClick?.('threads')}
            />
            <PageRow
              icon="send"
              label="Drafts & sent"
              isActive={activePage === 'drafts'}
              onClick={() => onPageClick?.('drafts')}
              rightContent={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {/* Draft count badge */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '2px',
                      height: '18px',
                      alignItems: 'center',
                      paddingLeft: '4px',
                      paddingRight: '4px',
                      borderRadius: '10px',
                      opacity: 0.8,
                    }}
                  >
                    <div style={{ width: '10.8px', height: '10.8px' }}>
                      <Icon name="edit" size={10.8} color="rgba(255, 255, 255, 0.7)" />
                    </div>
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: '13px',
                        lineHeight: '18px',
                        color: 'rgba(255, 255, 255, 0.7)',
                        whiteSpace: 'nowrap',
                        margin: 0,
                      }}
                    >
                      3
                    </p>
                  </div>
                  {/* Scheduled count badge */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '2px',
                      height: '18px',
                      alignItems: 'center',
                      paddingLeft: '4px',
                      paddingRight: '4px',
                      borderRadius: '10px',
                      opacity: 0.8,
                    }}
                  >
                    <div style={{ width: '12px', height: '12px' }}>
                      <Icon name="schedule-send" size={12} color="rgba(255, 255, 255, 0.7)" />
                    </div>
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: '13px',
                        lineHeight: '18px',
                        color: 'rgba(255, 255, 255, 0.7)',
                        whiteSpace: 'nowrap',
                        margin: 0,
                      }}
                    >
                      1
                    </p>
                  </div>
                </div>
              }
            />
          </div>

          {/* Divider */}
          <SidebarDivider />

          {/* Sections */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              alignItems: 'flex-start',
              flexShrink: 0,
            }}
          >
            {/* Salesforce section */}
            {salesforceItems.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  width: '254px',
                  flexShrink: 0,
                }}
              >
                <SectionHeader icon="sf-cloud" label="Salesforce" />
                {salesforceItems.map((item) => (
                  <ChannelRow
                    key={item.id}
                    name={item.name}
                    icon={item.icon}
                    isActive={activePage === item.id}
                    isBold={item.isBold}
                    badge={item.badge}
                    onClick={() => onSalesforceClick?.(item.id)}
                  />
                ))}
              </div>
            )}

            {/* Apps section */}
            {apps.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  width: '254px',
                  flexShrink: 0,
                }}
              >
                <SectionHeader icon="plus" label="Apps" />
                {apps.map((app) => (
                  <ChannelRow
                    key={app.id}
                    name={app.name}
                    icon="channel"
                    isActive={activePage === app.id}
                    isBold={app.isBold}
                    onClick={() => onAppClick?.(app.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
