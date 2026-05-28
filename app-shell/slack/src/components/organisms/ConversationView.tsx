import { ConversationHeader } from '../molecules/ConversationHeader';
import { MessageItem } from '../molecules/MessageItem';
import type { MessageItemProps } from '../molecules/MessageItem';
import { TimelineDivider } from '../molecules/TimelineDivider';
import { MessageComposer } from '../molecules/MessageComposer';
import { projectAcmeMessages } from '../../data/mockMessages.tsx';
import type { IconName } from '../atoms/Icon';

type MessageEntry =
  | { type: 'message'; props: MessageItemProps }
  | { type: 'divider'; variant: 'date' | 'new'; label?: string };

interface ConversationViewProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  messages?: MessageEntry[];
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
}

export function ConversationView({
  channelName,
  icon,
  avatarSrc,
  memberCount = 12,
  messages,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
}: ConversationViewProps) {
  const feed = messages ?? projectAcmeMessages;
  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        height: '100%',
        width: '100%',
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        position: 'relative',
        isolation: 'isolate',
      }}
    >
      {/* Header */}
      <ConversationHeader
        channelName={channelName}
        icon={icon}
        avatarSrc={avatarSrc}
        memberCount={memberCount}
        onMembersClick={onMembersClick}
        onHuddleClick={onHuddleClick}
        onSearchClick={onSearchClick}
      />

      {/* Content area with messages */}
      <div
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          minHeight: '1px',
          width: '100%',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div
          style={{
            display: 'flex',
            flex: '1 0 0',
            flexDirection: 'column',
            alignItems: 'flex-start',
            minHeight: '1px',
            overflowX: 'clip',
            overflowY: 'auto',
            paddingBottom: '12px',
            width: '100%',
          }}
        >
          <div style={{ marginTop: 'auto', width: '100%' }} />
          {feed.map((entry, i) => {
            if (entry.type === 'divider') {
              return (
                <TimelineDivider
                  key={`divider-${i}`}
                  variant={entry.variant}
                  label={entry.label}
                />
              );
            }
            return <MessageItem key={`msg-${i}`} {...entry.props} />;
          })}
        </div>

        {/* Message composer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            paddingBottom: '24px',
            paddingLeft: '20px',
            paddingRight: '20px',
            flexShrink: 0,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <MessageComposer channelName={channelName} />
        </div>
      </div>
    </div>
  );
}
