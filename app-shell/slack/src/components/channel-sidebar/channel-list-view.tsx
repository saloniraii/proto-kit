import { memo, useState } from 'react';
import SidebarHeader from '@slack/components/channel-sidebar/sidebar-header';
import ChannelSidebar from '@slack/components/channel-sidebar/channel-sidebar';
import { PageRow } from '@slack/components/channel-sidebar/row-modules/page-row/page-row';
import { SectionHeading } from '@slack/components/channel-sidebar/row-modules/section-heading/section-heading';
import { SpacerRow } from '@slack/components/channel-sidebar/row-modules/spacer-row/spacer-row';
import { AddMoreRow } from '@slack/components/channel-sidebar/row-modules/add-more-row/add-more-row';
import { Channel } from '@slack/components/channel-sidebar/row-components/channel/channel';
import { SidebarUpgradeBanner } from '@slack/components/sidebar-upgrade-banner/sidebar-upgrade-banner';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './channel-list-view.module.css';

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
  icon: 'sf-lead' | 'sf-account' | 'sf-opportunity';
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
}

interface ChannelItem {
  id: string;
  name: string;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
  badge?: number;
}

interface DmItem {
  id: string;
  name: string;
  isActive?: boolean;
  isBold?: boolean;
  badge?: number;
  avatarSrc?: string;
}

interface ChannelListViewProps {
  workspaceName: string;
  activePage?: string;
  onPageClick?: (page: string) => void;
  channels?: ChannelItem[];
  directMessages?: DmItem[];
  apps?: App[];
  salesforceItems?: SalesforceItem[];
  onChannelClick?: (channelId: string) => void;
  onDmClick?: (dmId: string) => void;
  onAppClick?: (appId: string) => void;
  onSalesforceClick?: (itemId: string) => void;
  onSettingsClick?: () => void;
  onComposeClick?: () => void;
  showUpgradeBanner?: boolean;
  onUpgradeClick?: () => void;
}

function ChannelListView({
  workspaceName,
  activePage = '',
  onPageClick,
  channels = [],
  directMessages = [],
  apps = [],
  salesforceItems = [],
  onChannelClick,
  onDmClick,
  onAppClick,
  onSalesforceClick,
  onSettingsClick,
  onComposeClick,
  showUpgradeBanner = false,
  onUpgradeClick,
}: ChannelListViewProps) {
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  return (
    <div className={styles.root}>
      <SidebarHeader
        workspaceName={workspaceName}
        onSettingsClick={onSettingsClick}
        onComposeClick={onComposeClick}
      />

      <ChannelSidebar selectedItemId={activePage}>
        {showUpgradeBanner && (
          <SidebarUpgradeBanner onClick={onUpgradeClick} />
        )}

        {/* Page links */}
        <div className={styles.pagesSection}>
          <PageRow
            label="Skillsbot"
            avatarSrc="images/avatar-apps/Slackbot.png"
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
              <div className={styles.draftsRight}>
                <div className={styles.draftsBadge}>
                  <div className={styles.draftsBadgeIcon}>
                    <SvgIcon name="edit" size="16" />
                  </div>
                  <p className={styles.draftsBadgeCount}>3</p>
                </div>
                <div className={styles.draftsBadge}>
                  <div className={styles.draftsBadgeIcon}>
                    <SvgIcon name="schedule-send" size="16" />
                  </div>
                  <p className={styles.draftsBadgeCount}>1</p>
                </div>
              </div>
            }
          />
        </div>

        <SpacerRow />

        {/* Salesforce section */}
        {salesforceItems.length > 0 && (
          <>
            <SectionHeading
              label="Salesforce"
              isCollapsed={collapsedSections['salesforce']}
              onToggle={() => toggleSection('salesforce')}
            />
            {!collapsedSections['salesforce'] && (
              <>
                {salesforceItems.map((item) => (
                  <Channel
                    key={item.id}
                    name={item.name}
                    icon={item.icon}
                    isActive={activePage === item.id}
                    isBold={item.isBold}
                    badge={item.badge}
                    onClick={() => onSalesforceClick?.(item.id)}
                  />
                ))}
              </>
            )}
            <SpacerRow />
          </>
        )}

        {/* Channels section */}
        {channels.length > 0 && (
          <>
            <SectionHeading
              label="Channels"
              isCollapsed={collapsedSections['channels']}
              onToggle={() => toggleSection('channels')}
            />
            {!collapsedSections['channels'] && (
              <>
                {channels.map((channel) => (
                  <Channel
                    key={channel.id}
                    name={channel.name}
                    icon="channel"
                    isActive={activePage === channel.id}
                    isBold={channel.isBold}
                    isMuted={channel.isMuted}
                    badge={channel.badge}
                    onClick={() => onChannelClick?.(channel.id)}
                  />
                ))}
                <AddMoreRow
                  label="Add channels"
                  menuItems={[
                    { label: 'Create a new channel', onClick: () => {} },
                    { label: 'Browse channels', onClick: () => {} },
                  ]}
                />
              </>
            )}
            <SpacerRow />
          </>
        )}

        {/* Direct Messages section */}
        {directMessages.length > 0 && (
          <>
            <SectionHeading
              label="Direct messages"
              isCollapsed={collapsedSections['dms']}
              onToggle={() => toggleSection('dms')}
            />
            {!collapsedSections['dms'] && (
              <>
                {directMessages.map((dm) => (
                  <Channel
                    key={dm.id}
                    name={dm.name}
                    icon="user"
                    isActive={activePage === dm.id}
                    isBold={dm.isBold}
                    badge={dm.badge}
                    onClick={() => onDmClick?.(dm.id)}
                  />
                ))}
                <AddMoreRow
                  label="Add coworkers"
                  menuItems={[
                    { label: 'Start a direct message', onClick: () => {} },
                    { label: 'Invite to workspace', onClick: () => {} },
                  ]}
                />
              </>
            )}
            <SpacerRow />
          </>
        )}

        {/* Apps section */}
        {apps.length > 0 && (
          <>
            <SectionHeading
              label="Apps"
              isCollapsed={collapsedSections['apps']}
              onToggle={() => toggleSection('apps')}
            />
            {!collapsedSections['apps'] && (
              <>
                {apps.map((app) => (
                  <Channel
                    key={app.id}
                    name={app.name}
                    icon="channel"
                    isActive={activePage === app.id}
                    isBold={app.isBold}
                    onClick={() => onAppClick?.(app.id)}
                  />
                ))}
                <AddMoreRow
                  label="Add apps"
                  menuItems={[
                    { label: 'Add apps', onClick: () => {} },
                  ]}
                />
              </>
            )}
          </>
        )}
      </ChannelSidebar>
    </div>
  );
}

export default memo(ChannelListView);
