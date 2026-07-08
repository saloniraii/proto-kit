import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './timeline-divider.module.css';

interface TimelineDividerProps {
  variant: 'date' | 'new';
  label?: string;
}

export function TimelineDivider({ variant, label = 'Today' }: TimelineDividerProps) {
  if (variant === 'new') {
    return (
      <div className={styles.newRoot} data-qa="timeline-divider-new">
        <div className={styles.newLine} />
        <span className={styles.newLabel}>New</span>
      </div>
    );
  }

  return (
    <div className={styles.dateRoot} data-qa="timeline-divider-date">
      <div className={styles.dateLine} />
      <div className={styles.datePill}>
        <span className={styles.dateLabel}>{label}</span>
        <SvgIcon name="caret-down" size="20" />
      </div>
    </div>
  );
}
