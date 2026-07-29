/**
 * FakeChannelConversation
 * Mock channel conversation for Maestro demo background
 */

import { ViewHeader } from '@slack/components/view-header/view-header';
import { MessageInput } from '@slack/components/message-input/message-input';
import { UserMessage } from '@slack/components/slackbot-blocks/slackbot-blocks';
import styles from './fake-channel-conversation.module.css';

export function FakeChannelConversation() {
  return (
    <div className={styles.root}>
      <ViewHeader
        channelName="marketing-campaigns"
        icon="channel"
        memberCount={12}
      />

      <div className={styles.messageArea}>
        <div className={styles.messagesContainer}>
          <div className={styles.messageWrapper}>
            <UserMessage
              name="Sarah Chen"
              avatarSrc="images/avatar-photo/Sara Parras.png"
              text="Hey team, I'm thinking we should kick off our Q3 email campaign next week. Anyone have bandwidth to help draft the first email?"
              timestamp="9:24 AM"
            />
          </div>

          <div className={styles.messageWrapper}>
            <UserMessage
              name="Marcus Rodriguez"
              avatarSrc="images/avatar-photo/Marcos López.png"
              text="I can help! What's the goal for this campaign?"
              timestamp="9:26 AM"
            />
          </div>

          <div className={styles.messageWrapper}>
            <UserMessage
              name="Sarah Chen"
              avatarSrc="images/avatar-photo/Sara Parras.png"
              text="We're promoting our summer sale — 20% off all plans. Target audience is our active customers who haven't upgraded yet."
              timestamp="9:28 AM"
            />
          </div>

          <div className={styles.messageWrapper}>
            <UserMessage
              name="Lisa Zhang"
              avatarSrc="images/avatar-photo/Lisa Zhang.png"
              text="Nice! Have you tried using Slackbot yet? It has a new marketing agent that can generate email drafts directly in Slack. Way faster than our old process."
              timestamp="9:30 AM"
            />
          </div>

          <div className={styles.messageWrapper}>
            <UserMessage
              name="Sarah Chen"
              avatarSrc="images/avatar-photo/Sara Parras.png"
              text="Oh interesting! I haven't tried it yet. How does it work?"
              timestamp="9:31 AM"
            />
          </div>

          <div className={styles.messageWrapper}>
            <UserMessage
              name="Lisa Zhang"
              avatarSrc="images/avatar-photo/Lisa Zhang.png"
              text="Just click the Slackbot button at the top and message it. It'll walk you through the whole email creation process and even show you a preview before you send. Super easy!"
              timestamp="9:33 AM"
            />
          </div>

          <div className={styles.messageWrapper}>
            <UserMessage
              name="Lisa Zhang"
              avatarSrc="images/avatar-photo/Lisa Zhang.png"
              text={
                <>
                  Oh, and if you're logged into{' '}
                  <a
                    href="https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/maestro/main/lex-slds/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'rgb(var(--dt_color-plt-lagoon-70))', textDecoration: 'none' }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    salesforce.com
                  </a>
                  , you can also use Coworker there to kick off the same marketing agent experience. It's available wherever you're working!
                </>
              }
              timestamp="9:43 AM"
            />
          </div>
        </div>
      </div>

      <div className={styles.composer}>
        <MessageInput
          placeholder="Message #marketing-campaigns"
          onSend={() => {}}
        />
      </div>
    </div>
  );
}
