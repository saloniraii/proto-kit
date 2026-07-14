import { memo } from 'react';
import classNames from 'classnames';
import styles from './channel-name.module.css';

interface ChannelNameProps {
  name: string;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
}

export const ChannelName = memo(function ChannelName({
  name,
  isActive = false,
  isBold = false,
  isMuted = false,
}: ChannelNameProps) {
  return (
    <p
      className={classNames(styles.root, {
        [styles.bold]: isBold,
        [styles.active]: isActive,
        [styles.muted]: isMuted,
      })}
      data-qa="channel-name"
    >
      {name}
    </p>
  );
});
