import { memo, type ReactNode, type ReactElement } from 'react';
import classNames from 'classnames';
import styles from './gutter.module.css';

interface MessageGutterProps {
  light: ReactElement | null;
  children: ReactNode;
  className?: string;
  showGutter?: boolean;
}

export const MessageGutter = memo(function MessageGutter({
  light,
  children,
  className,
  showGutter = true,
}: MessageGutterProps) {
  if (!showGutter || !light) {
    return (
      <div className={classNames(styles.root, className)}>
        <div role="presentation" className={styles.right} data-qa="message_content">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={classNames(styles.root, className)}>
      <div role="presentation" className={styles.left}>
        {light}
      </div>
      <div role="presentation" className={styles.right} data-qa="message_content">
        {children}
      </div>
    </div>
  );
});
