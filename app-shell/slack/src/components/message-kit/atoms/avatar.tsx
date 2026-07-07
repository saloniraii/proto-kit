import { memo } from 'react';
import classNames from 'classnames';
import styles from './avatar.module.css';

interface MessageAvatarProps {
  src: string;
  name: string;
  className?: string;
}

export const MessageAvatar = memo(function MessageAvatar({
  src,
  name,
  className,
}: MessageAvatarProps) {
  return (
    <div className={classNames(styles.root, className)} data-qa="message_avatar">
      <img src={src} alt={name} className={styles.image} />
    </div>
  );
});
