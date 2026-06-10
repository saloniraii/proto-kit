import { memo } from 'react';
import { MessageKit as MessageItem } from '@slack/components/message-kit/message-kit';
import { TimelineDivider } from '@slack/components/timeline-divider/timeline-divider';
import { projectAcmeMessages } from '../../data/mockMessages.tsx';
import styles from './connected-message-pane.module.css';

interface ConnectedMessagePaneProps {
  channelName?: string;
  onOverflow?: (isOverflowing: boolean) => void;
  onMentionClick?: (username: string) => void;
}

// `onOverflow` stays in the props interface (channel.tsx passes it) but isn't
// destructured here: overflow detection isn't implemented yet, so binding it
// would trip `noUnusedParameters`. Behavior is unchanged — the callback was
// never invoked before either.
function ConnectedMessagePane({ onMentionClick, ..._props }: ConnectedMessagePaneProps) {
  return (
    <div className={styles.root}>
      <div className={styles.messageList}>
        {projectAcmeMessages.map((entry, i) => {
          if (entry.type === 'divider') {
            return (
              <TimelineDivider
                key={`divider-${i}`}
                variant={entry.variant}
                label={entry.label}
              />
            );
          }
          return <MessageItem key={`msg-${i}`} {...entry.props} onMentionClick={onMentionClick} />;
        })}
      </div>
    </div>
  );
}

export default memo(ConnectedMessagePane);
