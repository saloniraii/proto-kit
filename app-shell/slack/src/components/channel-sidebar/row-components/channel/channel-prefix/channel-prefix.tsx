import { memo } from 'react';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './channel-prefix.module.css';

interface ChannelPrefixProps {
  icon: IconName;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
  avatarSrc?: string;
  label?: string;
}

export const ChannelPrefix = memo(function ChannelPrefix({
  icon,
  avatarSrc,
  label,
}: ChannelPrefixProps) {
  return (
    <div className={styles.root}>
      {avatarSrc ? (
        <img src={avatarSrc} alt={label ?? ''} className={styles.avatar} />
      ) : (
        <SvgIcon name={icon} size="16" />
      )}
    </div>
  );
});
