import { memo } from 'react';
import classNames from 'classnames';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { MentionBadge } from '@lib/slack-kit/mention-badge/mention-badge';
import styles from './section-heading.module.css';

interface SectionHeadingProps {
  label: string;
  emoji?: string;
  isCollapsed?: boolean;
  hasUnreads?: boolean;
  badgeCount?: number;
  onToggle?: () => void;
}

export const SectionHeading = memo(function SectionHeading({
  label,
  emoji,
  isCollapsed = false,
  hasUnreads = false,
  badgeCount,
  onToggle,
}: SectionHeadingProps) {
  return (
    <div
      className={styles.root}
      onClick={onToggle}
      role="button"
      aria-expanded={!isCollapsed}
      aria-label={label}
      data-qa="section-heading"
    >
      <div className={classNames(styles.caret, { [styles.caretCollapsed]: isCollapsed })}>
        <SvgIcon name="caret-down" size="inherit" />
      </div>

      {emoji && <span style={{ marginRight: 4 }}>{emoji}</span>}

      <p className={classNames(styles.label, { [styles.labelUnread]: hasUnreads })}>
        {label}
      </p>

      {badgeCount !== undefined && badgeCount > 0 && (
        <div className={styles.badge}>
          <MentionBadge count={badgeCount} position="inline" />
        </div>
      )}

      <div className={styles.ellipsis}>
        <SvgIcon name="ellipsis-vertical-filled" size="16" />
      </div>
    </div>
  );
});
