import { memo } from 'react';
import styles from './day-divider.module.css';

interface DayDividerProps {
  isUnread?: boolean;
}

function DayDividerBase({ isUnread }: DayDividerProps) {
  if (isUnread) {
    return (
      <div className={styles.unreadDivider} data-qa="unread-divider">
        <div className={styles.unreadLine} />
        <span className={styles.unreadLabel}>New</span>
      </div>
    );
  }

  return (
    <div className={styles.dayDivider} data-stringify-ignore>
      <div className={styles.dayDividerLine} />
    </div>
  );
}

export { DayDividerBase as BaseDayDivider };
export const DayDivider = memo(DayDividerBase);
