import { memo } from 'react';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './channel-prefix.module.css';

interface ChannelPrefixProps {
  icon: IconName;
  avatarSrc?: string;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
}

export const ChannelPrefix = memo(function ChannelPrefix({
  icon,
  avatarSrc,
}: ChannelPrefixProps) {
  return (
    <div className={styles.root}>
      {avatarSrc ? (
        <img src={avatarSrc} alt="" className={styles.avatar} />
      ) : (
        <SvgIcon name={icon} size="16" />
      )}
    </div>
  );
});
