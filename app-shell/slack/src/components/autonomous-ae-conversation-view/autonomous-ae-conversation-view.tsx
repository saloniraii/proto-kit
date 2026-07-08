import { SlackbotConversationView } from '@slack/components/slackbot-conversation-view/slackbot-conversation-view';

// The Autonomous AE app opens directly into Flow 2 (empty-handed seller).
// No welcome preamble — the agent introduces itself and asks for the
// company website up front.

export function AutonomousAeConversationView() {
  return (
    <SlackbotConversationView
      autoStartPath="path:flow2"
      headerName="Autonomous AE"
      headerAvatarSrc="images/avatar-apps/Agentforce Lagoon.png"
    />
  );
}
