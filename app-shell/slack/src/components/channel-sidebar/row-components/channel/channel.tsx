import { useState } from 'react';
import classNames from 'classnames';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import { ChannelPrefix } from '@slack/components/channel-sidebar/row-components/channel/channel-prefix/channel-prefix';
import { ChannelName } from '@slack/components/channel-sidebar/row-components/channel/channel-name/channel-name';
import { ChannelSuffix } from '@slack/components/channel-sidebar/row-components/channel/channel-suffix/channel-suffix';
import { ChannelCloseButton } from '@slack/components/channel-sidebar/row-components/channel/channel-close-button/channel-close-button';
import styles from './channel.module.css';

export interface ChannelProps {
  name: string;
  icon?: IconName;
  avatarSrc?: string;
  isActive?: boolean;
  isBold?: boolean;
  isMuted?: boolean;
  badge?: number;
  isUnread?: boolean;
  hasDraft?: boolean;
  hasHuddle?: boolean;
  hasFailedMessage?: boolean;
  isCloseable?: boolean;
  onClick?: () => void;
  onClose?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
}

export function Channel({
  name,
  icon = 'channel',
  avatarSrc,
  isActive = false,
  isBold = false,
  isMuted = false,
  badge,
  isUnread = false,
  hasDraft = false,
  hasHuddle = false,
  hasFailedMessage = false,
  isCloseable = false,
  onClick,
  onClose,
  onContextMenu,
}: ChannelProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={classNames(styles.root, {
        [styles.active]: isActive,
        [styles.muted]: isMuted,
      })}
      onClick={onClick}
      onContextMenu={onContextMenu}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-qa="channel-sidebar-row"
    >
      <ChannelPrefix
        icon={icon}
        avatarSrc={avatarSrc}
        label={name}
        isActive={isActive}
        isBold={isBold}
        isMuted={isMuted}
      />
      <ChannelName
        name={name}
        isActive={isActive}
        isBold={isBold}
        isMuted={isMuted}
      />
      <ChannelSuffix
        badge={badge}
        hasDraft={hasDraft}
        hasHuddle={hasHuddle}
        hasFailedMessage={hasFailedMessage}
        isUnread={isUnread}
        isMuted={isMuted}
      />
      {isCloseable && onClose && (
        <ChannelCloseButton visible={isHovered} onClose={onClose} />
      )}
    </div>
  );
}
