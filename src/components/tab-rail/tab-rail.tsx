import { memo } from 'react';
import classNames from 'classnames';
import './tab-rail.css';
import { AccountSwitcher } from '@slack/components/tab-rail/account-switcher';
import ControlStrip from '@slack/components/tab-rail/control-strip';
import HomeTabContent from '@slack/components/tab-rail/home-tab-content';
import DmsTabContent from '@slack/components/tab-rail/dms-tab-content';
import ActivityTabContent from '@slack/components/tab-rail/activity-tab-content';
import LaterTab from '@slack/components/tab-rail/later-tab';
import UnifiedFilesTabContent from '@slack/components/tab-rail/unified-files-tab-content';
import BrowseTabContent from '@slack/components/tab-rail/browse-tab-content';
import TodayTabContent from '@slack/components/tab-rail/today-tab-content';

interface TabRailProps {
  workspaceIcon?: string;
  workspaceName?: string;
  workspaceBadge?: number;
  otherWorkspaces?: number;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  shouldShowWorkspaceSwitcher?: boolean;
  shouldHideInactiveLabels?: boolean;
  userAvatar?: string;
  userStatus?: 'online' | 'away' | 'dnd' | 'offline';
}

interface TabConfig {
  id: string;
  hasUnread?: boolean;
  badge?: number;
}

const defaultTabs: TabConfig[] = [
  { id: 'today' },
  { id: 'home', hasUnread: true },
  { id: 'dms', badge: 1 },
  { id: 'activity', badge: 1 },
  { id: 'later' },
  { id: 'unified_files' },
  { id: 'browse' },
];

function TabRail({
  workspaceIcon = 'images/workspaces/workspace-04.png',
  workspaceName = 'Workspace',
  workspaceBadge = 0,
  otherWorkspaces = 2,
  activeTab = 'home',
  onTabChange,
  shouldShowWorkspaceSwitcher = true,
  shouldHideInactiveLabels = false,
  userAvatar,
  userStatus,
}: TabRailProps) {
  function renderTabTitle(tab: TabConfig, isActive: boolean) {
    switch (tab.id) {
      case 'today':
        return (
          <TodayTabContent
            isActive={isActive}
            hasUnread={tab.hasUnread}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      case 'home':
        return (
          <HomeTabContent
            isActive={isActive}
            hasUnread={tab.hasUnread}
            badge={tab.badge}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      case 'dms':
        return (
          <DmsTabContent
            isActive={isActive}
            hasUnread={tab.hasUnread}
            badge={tab.badge}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      case 'activity':
        return (
          <ActivityTabContent
            isActive={isActive}
            hasUnread={tab.hasUnread}
            badge={tab.badge}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      case 'later':
        return (
          <LaterTab
            isActive={isActive}
            hasUnread={tab.hasUnread}
            badge={tab.badge}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      case 'unified_files':
        return (
          <UnifiedFilesTabContent
            isActive={isActive}
            hasUnread={tab.hasUnread}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      case 'browse':
        return (
          <BrowseTabContent
            isActive={isActive}
            hasUnread={tab.hasUnread}
            badge={tab.badge}
            shouldHideInactiveLabels={shouldHideInactiveLabels}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div
      className={classNames('p-tab_rail', {
        'p-tab_rail--hide_wss_button': !shouldShowWorkspaceSwitcher,
      })}
      data-qa="tab_rail_desktop"
    >
      {shouldShowWorkspaceSwitcher && (
        <AccountSwitcher
          teamIcon={workspaceIcon}
          teamName={workspaceName}
          otherWorkspaces={otherWorkspaces}
          totalMentionsCount={workspaceBadge}
        />
      )}

      <div role="none" className="p-tab_rail__tab_container c-tabs__tab_container--vertical">
        <div
          className="p-tab_rail__tab_menu c-tabs__tab_menu c-tabs__tab_menu--vertical"
          role="tablist"
          aria-orientation="vertical"
          aria-label={workspaceName}
        >
          {defaultTabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={tab.id}
                className={classNames('p-tab_rail__button c-tabs__tab', {
                  'p-tab_rail__button--active c-tabs__tab--active': isActive,
                })}
                onClick={() => onTabChange?.(tab.id)}
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                aria-label={tab.id}
                data-qa={`tab_rail_${tab.id}_button`}
              >
                <span className="c-tabs__tab_content">
                  {renderTabTitle(tab, isActive)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ControlStrip
        userAvatar={userAvatar}
        userStatus={userStatus}
      />
    </div>
  );
}

export default memo(TabRail);
