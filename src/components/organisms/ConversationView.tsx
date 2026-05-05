/**
 * ConversationView Organism
 *
 * The main conversation/channel view with header, messages, and composer
 */

import { ConversationHeader } from '../molecules/ConversationHeader';
import { WelcomeMessage } from '../molecules/WelcomeMessage';
import { ActionCard } from '../molecules/ActionCard';
import { MessageComposer } from '../molecules/MessageComposer';

interface ConversationViewProps {
  channelName: string;
  memberCount?: number;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
}

export function ConversationView({
  channelName,
  memberCount = 12,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
}: ConversationViewProps) {
  return (
    <div
      style={{
        backgroundColor: 'var(--base-primary)',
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
            justifyContent: 'flex-end',
            minHeight: '1px',
            overflowX: 'clip',
            overflowY: 'auto',
            paddingBottom: '12px',
            width: '100%',
          }}
        >
          {/* Welcome message */}
          <WelcomeMessage channelName={channelName} />

          {/* Action cards */}
          <div
            style={{
              display: 'flex',
              gap: '16px',
              alignItems: 'flex-start',
              paddingLeft: '20px',
              paddingRight: '20px',
              flexShrink: 0,
            }}
          >
            <ActionCard
              title="Set up a lead form"
              description="Capture leads from your website to Slack"
              backgroundColor="var(--color-lagoon-5)"
              image="lead-form"
            />
            <ActionCard
              title="Import your leads"
              description="Sync from Google or upload via a CSV file"
              backgroundColor="var(--color-lagoon-5)"
              image="import-leads"
            />
            <ActionCard
              title="Invite your team"
              description="Add your whole team to collaborate on leads"
              backgroundColor="var(--color-aubergine-5)"
              image="invite-team"
            />
          </div>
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
          }}
        >
          <MessageComposer channelName={channelName} />
        </div>
      </div>
    </div>
  );
}
