import { memo, type ReactNode } from 'react';
import { MessageAvatar } from '@slack/components/message-kit/atoms/avatar';
import { MessageSender } from '@slack/components/message-kit/atoms/sender';
import { MessageTimestamp } from '@slack/components/message-kit/atoms/timestamp';
import { MessageText } from '@slack/components/message-kit/atoms/text';
import { MentionText } from '@slack/components/mention-text/mention-text';
import { getUserByName } from '../../data/mockUsers';
import { ReactionBar, type Reaction } from '@slack/components/message-kit/atoms/reaction-bar';
import { ThreadReplies, type ThreadReply } from '@slack/components/message-kit/atoms/thread-replies';
import { MessageGutter } from '@slack/components/message-kit/containers/gutter';
import { MessageBackground } from '@slack/components/message-kit/containers/background';

export interface MessageKitProps {
  name: string;
  senderTag?: string;
  avatarSrc: string;
  timestamp: string;
  text: string | ReactNode;
  statusEmoji?: string;
  reactions?: Reaction[];
  reply?: ThreadReply;
  highlight?: boolean;
  onOpenThread?: () => void;
  onMentionClick?: (username: string) => void;
}

export const MessageKit = memo(function MessageKit({
  name,
  senderTag,
  avatarSrc,
  timestamp,
  text,
  reactions,
  reply,
  highlight,
  onOpenThread,
  onMentionClick,
}: MessageKitProps) {
  // If text is a string, parse it for mentions; otherwise use as-is
  const renderedText = typeof text === 'string' && onMentionClick
    ? <MentionText text={text} onMentionClick={onMentionClick} />
    : text;

  // Handle clicking on the sender name
  const handleSenderClick = onMentionClick ? () => {
    const user = getUserByName(name);
    if (user) {
      onMentionClick(name);
    }
  } : undefined;

  return (
    <MessageBackground highlight={highlight}>
      <MessageGutter light={<MessageAvatar src={avatarSrc} name={name} />}>
        <MessageSender name={name} tag={senderTag} onClick={handleSenderClick} />
        {' '}
        <MessageTimestamp time={timestamp} />
        <MessageText>{renderedText}</MessageText>
        {reactions && reactions.length > 0 && <ReactionBar reactions={reactions} />}
        {reply && <ThreadReplies reply={reply} onOpenThread={onOpenThread} />}
      </MessageGutter>
    </MessageBackground>
  );
});
