import { memo } from 'react';
import Channel from '@slack/components/channel-view/channel/channel';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';

interface ChannelViewProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
  onMentionClick?: (username: string) => void;
}

function ChannelView({
  channelName,
  icon,
  avatarSrc,
  memberCount,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
  onMentionClick,
}: ChannelViewProps) {
  return (
    <Channel
      channelName={channelName}
      icon={icon}
      avatarSrc={avatarSrc}
      memberCount={memberCount}
      onMembersClick={onMembersClick}
      onHuddleClick={onHuddleClick}
      onSearchClick={onSearchClick}
      onMentionClick={onMentionClick}
    />
  );
}

export default memo(ChannelView);
