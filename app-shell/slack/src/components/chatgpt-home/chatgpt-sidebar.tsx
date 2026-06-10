import { RECENT_ITEMS } from './mock-data';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './chatgpt-home.module.css';

const PRIMARY_ITEMS = ['Search chats', 'Library', 'Projects', 'Apps', 'Codex', 'More'] as const;
const PRIMARY_ITEM_ICONS = ['search', 'book', 'folder', 'apps', 'terminal', 'ellipsis-horizontal-filled'] as const;

interface ChatGPTSidebarProps {
  isCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function ChatGPTSidebar({ isCollapsed, onToggleSidebar }: ChatGPTSidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTop}>
        <div className={styles.sidebarBrandRow}>
          <button type="button" className={styles.sidebarBrandButton} aria-label="OpenAI home">
            <img src="images/avatar-apps/ChatGPT.png" alt="ChatGPT" className={styles.sidebarBrandLogo} />
          </button>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={onToggleSidebar}
            aria-label={isCollapsed ? 'Expand left sidebar' : 'Collapse left sidebar'}
          >
            <SvgIcon name={isCollapsed ? 'sidebar' : 'sidebar-left'} size="16" />
          </button>
        </div>

        <button type="button" className={styles.newChatButton}>
          <SvgIcon name="compose" size="16" />
          {!isCollapsed ? 'New chat' : null}
        </button>

        <nav className={styles.primaryNav} aria-label="ChatGPT primary navigation">
          {PRIMARY_ITEMS.map((item, index) => (
            <button type="button" key={item} className={styles.primaryNavItem}>
              <SvgIcon name={PRIMARY_ITEM_ICONS[index]} size="16" />
              {!isCollapsed ? item : null}
            </button>
          ))}
        </nav>
      </div>

      {!isCollapsed ? (
        <div className={styles.recents}>
          <p className={styles.sectionLabel}>Recents</p>
          <div className={styles.recentsList}>
            {RECENT_ITEMS.map((item) => (
              <button key={item} type="button" className={styles.recentItem}>
                {item}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className={styles.sidebarFooter}>
        <button type="button" className={styles.profileButton}>
          <span className={styles.profileAvatar}>KM</span>
          {!isCollapsed ? (
            <span className={styles.profileMeta}>
              <span className={styles.profileName}>Kyle Mirro</span>
              <span className={styles.profilePlan}>Free</span>
            </span>
          ) : null}
        </button>
      </div>
    </aside>
  );
}
