import { memo } from 'react';
import { MessageKit } from '@slack/components/message-kit/message-kit';
import { TimelineDivider } from '@slack/components/timeline-divider/timeline-divider';
import { projectAcmeMessages } from '../../data/mockMessages';
import { channelMessageMap } from '../../data/mockChannelMessages';
import styles from './connected-message-pane.module.css';

interface ConnectedMessagePaneProps {
  channelId?: string;
  channelName?: string;
  onOverflow?: (isOverflowing: boolean) => void;
}

function ConnectedMessagePane({ channelId }: ConnectedMessagePaneProps) {
  const hasExplicitData = channelId && channelId in channelMessageMap;
  const messages = hasExplicitData ? channelMessageMap[channelId] : projectAcmeMessages;

  return (
    <div className={styles.root}>
      <div className={styles.spacer} />
      <div className={styles.messageList}>
        {messages.map((entry, i) => {
          if (entry.type === 'divider') {
            return (
              <TimelineDivider
                key={`divider-${i}`}
                variant={entry.variant}
                label={entry.label}
              />
            );
          }
          return <MessageKit key={`msg-${i}`} {...entry.props} />;
        })}
      </div>
    </div>
  );
}

export default memo(ConnectedMessagePane);
