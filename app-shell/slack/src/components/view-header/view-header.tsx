import type { ReactNode } from 'react';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './view-header.module.css';

interface ViewHeaderProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  hideBorder?: boolean;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
  onMoreClick?: () => void;
  children?: ReactNode;
}

export function ViewHeader({
  channelName,
  icon = 'channel',
  avatarSrc,
  memberCount = 12,
  hideBorder = false,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
  onMoreClick,
  children,
}: ViewHeaderProps) {
  const hasTabBar = !!children;
  const shouldHideBorder = hideBorder || hasTabBar;

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.root}${shouldHideBorder ? ` ${styles.rootWithoutBorder}` : ''}`}>
        <div className={styles.text}>
          <button className={styles.bigButton} type="button">
            {avatarSrc ? (
              <img src={avatarSrc} alt="" className={styles.avatar} />
            ) : (
              <span className={styles.channelIcon}>
                <SvgIcon name={icon} size="18" />
              </span>
            )}
            <p className={styles.title}>{channelName}</p>
          </button>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.actionButton}
            onClick={onMembersClick}
            type="button"
            aria-label={`View all ${memberCount} members`}
          >
            <SvgIcon name="user" size="20" />
            <p className={styles.actionButtonLabel}>{memberCount}</p>
          </button>

          <button
            className={styles.actionButton}
            onClick={onHuddleClick}
            type="button"
            aria-label="Start a huddle"
          >
            <SvgIcon name="headphones" size="20" />
          </button>

          <button
            className={`${styles.actionButton} ${styles.actionButtonGhost}`}
            onClick={onSearchClick}
            type="button"
            aria-label="Search in channel"
          >
            <SvgIcon name="search" size="16" />
          </button>

          <button
            className={`${styles.actionButton} ${styles.actionButtonGhost}`}
            onClick={onMoreClick}
            type="button"
            aria-label="More actions"
          >
            <SvgIcon name="ellipsis-vertical-filled" size="16" />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
