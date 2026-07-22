import { memo, type ReactNode } from 'react';
import { MessageAvatar } from '@slack/components/message-kit/atoms/avatar';
import { MessageSender } from '@slack/components/message-kit/atoms/sender';
import { MessageTimestamp } from '@slack/components/message-kit/atoms/timestamp';
import { MessageText } from '@slack/components/message-kit/atoms/text';
import { ReactionBar, type Reaction } from '@slack/components/message-kit/atoms/reaction-bar';
import { ThreadReplies, type ThreadReply } from '@slack/components/message-kit/atoms/thread-replies';
import { MessageGutter } from '@slack/components/message-kit/containers/gutter';
import { MessageBackground } from '@slack/components/message-kit/containers/background';
import { BlockRenderer, type MessageBlock } from '@slack/components/block-kit';
import styles from './message-kit.module.css';

export type { MessageBlock };
export type { Reaction };
export type { ThreadReply };

export interface MessageKitProps {
  name: string;
  avatarSrc: string;
  timestamp: string;
  isBot?: boolean;
  appBadge?: string;
  text?: string | ReactNode;
  blocks?: MessageBlock[];
  statusEmoji?: string;
  reactions?: Reaction[];
  reply?: ThreadReply;
  highlight?: boolean;
  onOpenThread?: () => void;
}

export const MessageKit = memo(function MessageKit({
  name,
  avatarSrc,
  timestamp,
  isBot,
  appBadge,
  text,
  blocks,
  reactions,
  reply,
  highlight,
  onOpenThread,
}: MessageKitProps) {
  return (
    <MessageBackground highlight={highlight}>
      <MessageGutter light={<MessageAvatar src={avatarSrc} name={name} />}>
        <span className={styles.authorRow}>
          <MessageSender name={name} />
          {appBadge && <span className={styles.appBadge}>{appBadge}</span>}
          {isBot && !appBadge && <span className={styles.appBadge}>APP</span>}
          {' '}
          <MessageTimestamp time={timestamp} />
        </span>
        {blocks ? (
          <div className={styles.blocks}>
            <BlockRenderer blocks={blocks} />
          </div>
        ) : (
          <MessageText>{text}</MessageText>
        )}
        {reactions && reactions.length > 0 && <ReactionBar reactions={reactions} />}
        {reply && <ThreadReplies reply={reply} onOpenThread={onOpenThread} />}
      </MessageGutter>
    </MessageBackground>
  );
});
