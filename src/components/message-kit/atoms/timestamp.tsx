import { memo } from 'react';
import classNames from 'classnames';
import styles from './timestamp.module.css';

interface MessageTimestampProps {
  time: string;
  className?: string;
}

export const MessageTimestamp = memo(function MessageTimestamp({
  time,
  className,
}: MessageTimestampProps) {
  return (
    <span className={classNames(styles.root, className)} data-qa="message_timestamp">
      {time}
    </span>
  );
});
