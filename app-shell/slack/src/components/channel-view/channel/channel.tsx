import { memo, useState } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import ConnectedMessagePane from '@slack/components/message-pane/connected-message-pane';
import MessagePaneInput from '@slack/components/message-pane-input/message-pane-input';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './channel.module.css';

interface ChannelProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
  onMentionClick?: (username: string) => void;
}

function Channel({
  channelName,
  icon,
  avatarSrc,
  memberCount = 12,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
  onMentionClick,
}: ChannelProps) {
  const [isMessageListOverflowing, setIsMessageListOverflowing] = useState(false);
  const hideBorder = !isMessageListOverflowing;

  return (
    <div className={styles.root}>
      <ViewHeader
        channelName={channelName}
        icon={icon}
        avatarSrc={avatarSrc}
        memberCount={memberCount}
        hideBorder={hideBorder}
        onMembersClick={onMembersClick}
        onHuddleClick={onHuddleClick}
        onSearchClick={onSearchClick}
      >
        <ChannelTabBar />
      </ViewHeader>

      <div className={styles.primaryViewBody}>
        <ConnectedMessagePane
          channelName={channelName}
          onOverflow={setIsMessageListOverflowing}
          onMentionClick={onMentionClick}
        />
      </div>

      <div className={styles.messagePaneFooter}>
        <div className={styles.messagePaneInput}>
          <MessagePaneInput channelName={channelName} />
        </div>
      </div>
    </div>
  );
}

export default memo(Channel);
