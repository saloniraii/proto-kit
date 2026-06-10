import { memo } from 'react';
import classNames from 'classnames';
import styles from './sender.module.css';

interface MessageSenderProps {
  name: string;
  className?: string;
  onClick?: () => void;
  tag?: string;
}

export const MessageSender = memo(function MessageSender({
  name,
  className,
  onClick,
  tag,
}: MessageSenderProps) {
  const content = (
    <>
      {name}
      {tag ? <span className={styles.tag}>{tag}</span> : null}
    </>
  );

  if (onClick) {
    return (
      <button
        className={classNames(styles.root, styles.clickable, className)}
        data-qa="message_sender_name"
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={classNames(styles.root, className)} data-qa="message_sender_name">
      {content}
    </span>
  );
});
