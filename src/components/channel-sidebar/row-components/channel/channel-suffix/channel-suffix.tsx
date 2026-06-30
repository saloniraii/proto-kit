import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { MentionBadge } from '@lib/slack-kit/mention-badge/mention-badge';
import styles from './channel-suffix.module.css';

interface ChannelSuffixProps {
  badge?: number;
  hasDraft?: boolean;
  hasHuddle?: boolean;
  hasFailedMessage?: boolean;
  isUnread?: boolean;
  isMuted?: boolean;
}

export const ChannelSuffix = memo(function ChannelSuffix({
  badge,
  hasDraft = false,
  hasHuddle = false,
  hasFailedMessage = false,
  isUnread = false,
  isMuted = false,
}: ChannelSuffixProps) {
  const hasContent = (badge && badge > 0) || hasDraft || hasHuddle || hasFailedMessage || isUnread;
  if (!hasContent) return null;

  return (
    <div className={styles.root} data-qa="channel-suffix">
      {hasFailedMessage && (
        <div className={styles.icon} data-qa="channel-suffix-failed">
          <SvgIcon name="warning" size="16" />
        </div>
      )}
      {hasDraft && (
        <div className={styles.icon} data-qa="channel-suffix-draft">
          <SvgIcon name="edit" size="16" />
        </div>
      )}
      {hasHuddle && (
        <div className={styles.icon} data-qa="channel-suffix-huddle">
          <SvgIcon name="headphones" size="16" />
        </div>
      )}
      {badge !== undefined && badge > 0 && (
        <MentionBadge count={badge} position="inline" />
      )}
      {isUnread && !badge && !isMuted && (
        <div className={styles.unreadDot} data-qa="channel-suffix-unread" />
      )}
    </div>
  );
});
