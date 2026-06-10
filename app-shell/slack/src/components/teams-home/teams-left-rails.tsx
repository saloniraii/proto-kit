import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { TEAMS_CHANNELS } from './mock-data';
import styles from './teams-home.module.css';

const APP_RAIL_ITEMS = [
  { id: 'activity', icon: 'notifications', label: 'Activity', badge: '2' },
  { id: 'chat', icon: 'message', label: 'Chat', active: true, badge: '1' },
  { id: 'calendar', icon: 'calendar', label: 'Calendar' },
  { id: 'onedrive', icon: 'folder', label: 'OneDrive' },
  { id: 'copilot', icon: 'slack-ai', label: 'Copilot' },
  { id: 'calls', icon: 'call', label: 'Calls' },
  { id: 'salesforce', icon: 'sf-cloud', label: 'Salesforce', badge: '1' },
  { id: 'apps', icon: 'apps', label: 'Apps' },
] as const;

export function TeamsLeftRails() {
  return (
    <>
      <aside className={styles.appRail} aria-label="Teams app rail">
        {APP_RAIL_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.appRailItem} ${item.active ? styles.appRailItemActive : ''}`}
            aria-label={item.id}
          >
            <SvgIcon name={item.icon} size="18" />
            <span className={styles.appRailLabel}>{item.label}</span>
            {item.badge ? <span className={styles.appRailBadge}>{item.badge}</span> : null}
          </button>
        ))}
      </aside>

      <aside className={styles.chatRail}>
        <div className={styles.chatRailHeader}>
          <span>Chat</span>
          <button type="button" className={styles.chatRailHeaderButton} aria-label="New chat">
            <SvgIcon name="compose" size="14" />
          </button>
        </div>

        <div className={styles.chatFilterRow}>
          <button type="button" className={`${styles.filterPill} ${styles.filterPillActive}`}>Channels</button>
          <button type="button" className={styles.filterPill}>Chats</button>
        </div>

        <div className={styles.chatSectionTitle}>Teams and channels</div>
        <div className={styles.chatSectionTitleMuted}>Pinned</div>

        <div className={styles.chatList}>
          {TEAMS_CHANNELS.map((channel, index) => (
            <button
              key={channel.id}
              type="button"
              className={`${styles.chatRow} ${index === 0 ? styles.chatRowActive : ''}`}
            >
              <span className={styles.chatAvatar}>{
                channel.name.startsWith('NW') ? 'NW'
                  : channel.name.startsWith('Northwind') ? 'N'
                    : channel.name.charAt(0)
              }</span>
              <span className={styles.chatRowBody}>
                <span className={styles.chatRowTop}>
                  <span className={styles.chatRowName}>{channel.name}</span>
                  <span className={styles.chatRowTime}>{channel.time}</span>
                </span>
                <span className={styles.chatRowSub}>{channel.subtitle}</span>
              </span>
              {channel.unread ? <span className={styles.chatUnreadDot} /> : null}
            </button>
          ))}
        </div>
      </aside>
    </>
  );
}
