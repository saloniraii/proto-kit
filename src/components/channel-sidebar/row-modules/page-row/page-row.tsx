import classNames from 'classnames';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import { MentionBadge } from '@lib/slack-kit/mention-badge/mention-badge';
import type { ReactNode } from 'react';
import styles from './page-row.module.css';

interface PageRowProps {
  icon?: IconName;
  label: string;
  badge?: number;
  isActive?: boolean;
  onClick?: () => void;
  rightContent?: ReactNode;
  avatarSrc?: string;
}

export function PageRow({
  icon,
  label,
  badge,
  isActive = false,
  onClick,
  rightContent,
  avatarSrc,
}: PageRowProps) {
  return (
    <div
      className={classNames(styles.root, { [styles.rootActive]: isActive })}
      onClick={onClick}
      data-qa="page-row"
    >
      <div className={styles.iconWrapper}>
        {avatarSrc ? (
          <img src={avatarSrc} alt={label} className={styles.avatar} />
        ) : (
          icon && <SvgIcon name={icon} size="16" />
        )}
      </div>
      <p className={styles.label}>
        {label}
      </p>
      {badge !== undefined && badge > 0 && (
        <MentionBadge count={badge} position="inline" />
      )}
      {rightContent}
    </div>
  );
}
