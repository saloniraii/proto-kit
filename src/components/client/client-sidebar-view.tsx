import { memo } from 'react';
import ChannelListView from '@slack/components/channel-sidebar/channel-list-view';
import styles from './client-sidebar-view.module.css';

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

interface ClientSidebarViewProps {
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

function ClientSidebarView({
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
  showUpgradeBanner,
  onUpgradeClick,
}: ClientSidebarViewProps) {
  return (
    <div className={styles.root} data-qa="sidebar">
      <div className={styles.content}>
        <ChannelListView
          workspaceName={workspaceName}
          activePage={activePage}
          onPageClick={onPageClick}
          channels={channels}
          directMessages={directMessages}
          apps={apps}
          salesforceItems={salesforceItems}
          onChannelClick={onChannelClick}
          onDmClick={onDmClick}
          onAppClick={onAppClick}
          onSalesforceClick={onSalesforceClick}
          onSettingsClick={onSettingsClick}
          onComposeClick={onComposeClick}
          showUpgradeBanner={showUpgradeBanner}
          onUpgradeClick={onUpgradeClick}
        />
      </div>
    </div>
  );
}

export default memo(ClientSidebarView);
