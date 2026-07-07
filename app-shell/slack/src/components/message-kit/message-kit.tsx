import { memo, type ReactNode } from 'react';
import { MessageAvatar } from '@slack/components/message-kit/atoms/avatar';
import { MessageSender } from '@slack/components/message-kit/atoms/sender';
import { MessageTimestamp } from '@slack/components/message-kit/atoms/timestamp';
import { MessageText } from '@slack/components/message-kit/atoms/text';
import { ReactionBar, type Reaction } from '@slack/components/message-kit/atoms/reaction-bar';
import { ThreadReplies, type ThreadReply } from '@slack/components/message-kit/atoms/thread-replies';
import { MessageGutter } from '@slack/components/message-kit/containers/gutter';
import { MessageBackground } from '@slack/components/message-kit/containers/background';

export interface MessageKitProps {
  name: string;
  avatarSrc: string;
  timestamp: string;
  text: string | ReactNode;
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
  text,
  reactions,
  reply,
  highlight,
  onOpenThread,
}: MessageKitProps) {
  return (
    <MessageBackground highlight={highlight}>
      <MessageGutter light={<MessageAvatar src={avatarSrc} name={name} />}>
        <MessageSender name={name} />
        {' '}
        <MessageTimestamp time={timestamp} />
        <MessageText>{text}</MessageText>
        {reactions && reactions.length > 0 && <ReactionBar reactions={reactions} />}
        {reply && <ThreadReplies reply={reply} onOpenThread={onOpenThread} />}
      </MessageGutter>
    </MessageBackground>
  );
});
