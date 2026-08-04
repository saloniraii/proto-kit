import { memo } from 'react';
import Channel from '@slack/components/channel-view/channel/channel';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';

interface ChannelViewProps {
  channelId?: string;
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
}

function ChannelView({
  channelId,
  channelName,
  icon,
  avatarSrc,
  memberCount,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
}: ChannelViewProps) {
  return (
    <Channel
      channelId={channelId}
      channelName={channelName}
      icon={icon}
      avatarSrc={avatarSrc}
      memberCount={memberCount}
      onMembersClick={onMembersClick}
      onHuddleClick={onHuddleClick}
      onSearchClick={onSearchClick}
    />
  );
}

export default memo(ChannelView);
