import { memo } from 'react';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './channel-tab-bar.module.css';

interface ChannelTab {
  id: string;
  label: string;
  icon: IconName;
  iconFilled: IconName;
}

const DEFAULT_TABS: ChannelTab[] = [
  { id: 'messages', label: 'Messages', icon: 'message', iconFilled: 'message-filled' },
  { id: 'canvas', label: 'Canvas', icon: 'canvas-content', iconFilled: 'canvas-content-filled' },
  { id: 'pins', label: 'Pins', icon: 'pin', iconFilled: 'pin-filled' },
  { id: 'bookmarks', label: 'Bookmarks', icon: 'pin', iconFilled: 'pin-filled' },
  { id: 'files', label: 'Files', icon: 'canvas-browser', iconFilled: 'canvas-browser-filled' },
  { id: 'workflows', label: 'Workflows', icon: 'bolt', iconFilled: 'bolt-filled' },
];

interface ChannelTabBarProps {
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  tabs?: ChannelTab[];
}

function ChannelTabBar({
  activeTab = 'messages',
  onTabChange,
  tabs = DEFAULT_TABS,
}: ChannelTabBarProps) {
  return (
    <div className={styles.root}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            className={`${styles.tab}${isActive ? ` ${styles.tabActive}` : ''}`}
            onClick={() => onTabChange?.(tab.id)}
            type="button"
          >
            <span className={styles.tabIcon}>
              <SvgIcon name={isActive ? tab.iconFilled : tab.icon} size="16" />
            </span>
            <p className={styles.tabLabel}>{tab.label}</p>
          </button>
        );
      })}

      <button className={styles.addButton} type="button" aria-label="Add a tab">
        <SvgIcon name="plus" size="16" />
      </button>
    </div>
  );
}

export default memo(ChannelTabBar);
