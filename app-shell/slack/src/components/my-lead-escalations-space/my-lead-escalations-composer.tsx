import { memo } from 'react';
import MessagePaneInput from '@slack/components/message-pane-input/message-pane-input';

interface MyLeadEscalationsComposerProps {
  channelName: string;
}

function MyLeadEscalationsComposer({ channelName }: MyLeadEscalationsComposerProps) {
  return <MessagePaneInput channelName={channelName} />;
}

export default memo(MyLeadEscalationsComposer);
