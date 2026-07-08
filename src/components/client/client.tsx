import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { TopNav } from '@slack/components/top-nav/top-nav';
import TabRail from '@slack/components/tab-rail/tab-rail';
import ClientSidebarView from '@slack/components/client/client-sidebar-view';
import styles from './client.module.css';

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

interface ClientProps {
  workspaceName?: string;
  workspaceIcon?: string;
  workspaceBadge?: number;
  userAvatar?: string;
  userStatus?: 'online' | 'away' | 'dnd' | 'offline';
  activeTab?: string;
  onTabChange?: (tab: string) => void;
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
  splitView?: ReactNode;
  isSplitViewOpen?: boolean;
  onSlackbotAiClick?: () => void;
  children?: ReactNode;
}

export function Client({
  workspaceName = 'Acme Inc',
  workspaceIcon = 'images/workspaces/workspace-04.png',
  workspaceBadge = 0,
  userAvatar = 'images/avatar-photo/Carmen Vega.png',
  userStatus = 'online',
  activeTab = 'home',
  onTabChange,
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
  splitView,
  isSplitViewOpen = false,
  onSlackbotAiClick,
  children,
}: ClientProps) {
  const [isWindowBlurred, setIsWindowBlurred] = useState(false);

  useEffect(() => {
    const onBlur = () => setIsWindowBlurred(true);
    const onFocus = () => setIsWindowBlurred(false);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return (
    <div className={`${styles.root}${isWindowBlurred ? ' p-window--blurred' : ''}`} data-qa="workspace-layout">
      <TopNav teamName={workspaceName} onSlackbotAiClick={onSlackbotAiClick} isSlackbotAiActive={isSplitViewOpen} />

      <div className={styles.body}>
        <TabRail
          workspaceIcon={workspaceIcon}
          workspaceName={workspaceName}
          workspaceBadge={workspaceBadge}
          activeTab={activeTab}
          onTabChange={onTabChange}
          userAvatar={userAvatar}
          userStatus={userStatus}
        />

        <ClientSidebarView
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
          showUpgradeBanner
          onUpgradeClick={() => {
            window.location.href = './admin.html#organizations/acmeinc/pricing';
          }}
        />

        <div className={styles.mainContent}>
          {children}
        </div>

        {isSplitViewOpen && splitView && (
          <div className={styles.splitView}>
            {splitView}
          </div>
        )}
      </div>
    </div>
  );
}
