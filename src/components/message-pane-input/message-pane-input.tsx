import { memo } from 'react';
import { MessageInput } from '@slack/components/message-input/message-input';

interface MessagePaneInputProps {
  channelName?: string;
}

function MessagePaneInput({ channelName }: MessagePaneInputProps) {
  return <MessageInput channelName={channelName} />;
}

export default memo(MessagePaneInput);
