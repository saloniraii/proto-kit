import { memo } from 'react';
import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './channel-prefix.module.css';

interface ChannelPrefixProps {
  icon: IconName;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
}

export const ChannelPrefix = memo(function ChannelPrefix({
  icon,
}: ChannelPrefixProps) {
  return (
    <div className={styles.root}>
      <SvgIcon name={icon} size="16" />
    </div>
  );
});
