import { memo, type ReactNode } from 'react';
import classNames from 'classnames';
import styles from './text.module.css';

interface MessageTextProps {
  children: ReactNode;
  className?: string;
}

export const MessageText = memo(function MessageText({
  children,
  className,
}: MessageTextProps) {
  return (
    <div className={classNames(styles.root, className)} data-qa="message_text">
      <div className={styles.section}>{children}</div>
    </div>
  );
});
