import { memo } from 'react';
import classNames from 'classnames';
import styles from './sender.module.css';

interface MessageSenderProps {
  name: string;
  className?: string;
}

export const MessageSender = memo(function MessageSender({
  name,
  className,
}: MessageSenderProps) {
  return (
    <span className={classNames(styles.root, className)} data-qa="message_sender_name">
      {name}
    </span>
  );
});
