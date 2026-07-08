import { memo } from 'react';
import { UnstyledButton } from '@lib/slack-kit/button/index';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './day-divider.module.css';

interface DayDividerJumperProps {
  date?: string;
  isDisabled?: boolean;
  onJumpToDate?: () => void;
}

function DayDividerJumperBase({
  date = 'Today',
  isDisabled = false,
  onJumpToDate,
}: DayDividerJumperProps) {
  return (
    <div className={styles.dayDivider} data-qa="day-divider-label" data-stringify-ignore>
      <div className={styles.dayDividerLine} />
      <div className={styles.dayDividerLabel}>
        <UnstyledButton
          className={styles.dayDividerLabelPill}
          aria-label="Jump to date"
          onClick={!isDisabled ? onJumpToDate : undefined}
          aria-disabled={isDisabled}
        >
          {date}
          {!isDisabled && (
            <SvgIcon name="caret-down" inline size="16" />
          )}
        </UnstyledButton>
      </div>
    </div>
  );
}

export const DayDividerJumper = memo(DayDividerJumperBase);
export default DayDividerJumper;
