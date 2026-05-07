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
import { DMRow } from '../molecules/DMRow';
import { MPDMRow } from '../molecules/MPDMRow';
import { SidebarDivider } from '../molecules/SidebarDivider';
import { Icon } from '../atoms/Icon';

interface Channel {
  id: string;
  name: string;
  isPrivate?: boolean;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface DirectMessage {
  id: string;
  name: string;
  avatar?: string;
  status?: 'online' | 'away' | 'dnd' | 'offline';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface MultiPersonDM {
  id: string;
  names: string;
  participantCount: number;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface App {
  id: string;
  name: string;
  icon?: string;
  isActive?: boolean;
  isBold?: boolean;
}

interface SidebarProps {
  workspaceName: string;
  activePage?: string;
  onPageClick?: (page: string) => void;
  starredChannels?: Channel[];
  channels?: Channel[];
  directMessages?: DirectMessage[];
  multiPersonDMs?: MultiPersonDM[];
  apps?: App[];
  onChannelClick?: (channelId: string) => void;
  onDMClick?: (dmId: string) => void;
  onAppClick?: (appId: string) => void;
  onSettingsClick?: () => void;
  onComposeClick?: () => void;
}

export function Sidebar({
  workspaceName,
  activePage = '',
  onPageClick,
  starredChannels = [],
  channels = [],
  directMessages = [],
  multiPersonDMs = [],
  apps = [],
  onChannelClick,
  onDMClick,
  onAppClick,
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
          {/* Set up your CRM section */}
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
              icon="rocket"
              label="Set up your CRM"
              isActive={activePage === 'setup-crm'}
              onClick={() => onPageClick?.('setup-crm')}
            />
          </div>

          {/* Divider */}
          <SidebarDivider />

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

          {/* Conversations section */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              alignItems: 'flex-start',
              flexShrink: 0,
            }}
          >
            {/* Starred section */}
            {starredChannels.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  width: '254px',
                  flexShrink: 0,
                }}
              >
                <SectionHeader icon="star" label="Starred" />
                {starredChannels.map((channel) => (
                  <ChannelRow
                    key={channel.id}
                    name={channel.name}
                    icon={channel.isPrivate ? 'lock' : 'channel'}
                    isActive={activePage === channel.id}
                    isBold={channel.isBold}
                    badge={channel.badge}
                    onClick={() => onChannelClick?.(channel.id)}
                  />
                ))}
              </div>
            )}

            {/* Channels section */}
            {channels.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  width: '254px',
                  flexShrink: 0,
                }}
              >
                <SectionHeader icon="channel-section" label="Channels" />
                {channels.map((channel) => (
                  <ChannelRow
                    key={channel.id}
                    name={channel.name}
                    icon={channel.isPrivate ? 'lock' : 'channel'}
                    isActive={activePage === channel.id}
                    isBold={channel.isBold}
                    badge={channel.badge}
                    onClick={() => onChannelClick?.(channel.id)}
                  />
                ))}
              </div>
            )}

            {/* Direct messages section */}
            {(directMessages.length > 0 || multiPersonDMs.length > 0) && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  width: '254px',
                  flexShrink: 0,
                }}
              >
                <SectionHeader icon="direct-messages" label="Direct messages" />
                {directMessages.map((dm) => (
                  <DMRow
                    key={dm.id}
                    name={dm.name}
                    avatar={dm.avatar}
                    status={dm.status}
                    isActive={activePage === dm.id}
                    isBold={dm.isBold}
                    badge={dm.badge}
                    onClick={() => onDMClick?.(dm.id)}
                  />
                ))}
                {multiPersonDMs.map((mpdm) => (
                  <MPDMRow
                    key={mpdm.id}
                    names={mpdm.names}
                    participantCount={mpdm.participantCount}
                    isActive={activePage === mpdm.id}
                    isBold={mpdm.isBold}
                    badge={mpdm.badge}
                    onClick={() => onDMClick?.(mpdm.id)}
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
