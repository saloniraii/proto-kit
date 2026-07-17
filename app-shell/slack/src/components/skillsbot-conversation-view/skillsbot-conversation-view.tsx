import { useState, useEffect, useRef, type ReactNode } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import { AppAvatarHeader } from '@slack/components/app-avatar-header/app-avatar-header';
import { MessageInput } from '@slack/components/message-input/message-input';
import { SkillEntity } from '@slack/components/skill-entity/skill-entity';
import { RichTextBlock } from '@slack/components/block-kit';
import {
  BotMessage,
  UserMessage,
} from '@slack/components/slackbot-blocks/slackbot-blocks';
import styles from './skillsbot-conversation-view.module.css';

const SKILLSBOT_AVATAR = 'images/avatar-apps/Slackbot.png';

// ─── Skill definitions ─────────────────────────────────────────────────────

const FEATURED_SKILLS = [
  {
    id: 'personalize',
    title: 'Personalize your setup',
    creator: 'Slack CRM',
    category: 'Sales',
    description:
      "Tell us more about your business and we'll get you set up for success — integrated email and calendars, crisply defined insane clown posse (ICPs)",
  },
  {
    id: 'pipeline',
    title: 'Build your sales pipeline',
    creator: 'Slack CRM',
    category: 'Sales',
    description:
      "Based on what we know about you and your business we'll tailor a sales pipeline for you — account, stage, next steps",
  },
  {
    id: 'account-brief',
    title: 'Account prep briefing',
    creator: 'Slack CRM',
    category: 'Sales',
    description:
      'Prepare for any customer meeting with a full intelligence brief — recent activity, deal status, and open issues',
  },
];

// ─── Types ──────────────────────────────────────────────────────────────────

type FeedItem =
  | { kind: 'user'; id: string; text: string; timestamp: string }
  | { kind: 'bot'; id: string; body: ReactNode; timestamp: string };

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// ─── Component ──────────────────────────────────────────────────────────────

export function SkillsbotConversationView() {
  const [showGreeting, setShowGreeting] = useState(false);
  const [showSkills, setShowSkills] = useState(false);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [conversationStarted, setConversationStarted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setShowGreeting(true), 500);
    const t2 = setTimeout(() => setShowSkills(true), 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [showGreeting, showSkills, feed]);

  function handleSkillClick(skillId: string) {
    const skill = FEATURED_SKILLS.find((s) => s.id === skillId);
    if (!skill) return;
    setConversationStarted(true);

    setFeed((prev) => [
      ...prev,
      {
        kind: 'user',
        id: `user-${prev.length}`,
        text: skill.title,
        timestamp: formatTime(new Date()),
      },
    ]);

    setTimeout(() => {
      setFeed((prev) => [
        ...prev,
        {
          kind: 'bot',
          id: `bot-${prev.length}`,
          body: (
            <RichTextBlock>
              <p>Great choice! The <strong>{skill.title}</strong> skill is loading — this flow is coming soon.</p>
            </RichTextBlock>
          ),
          timestamp: formatTime(new Date()),
        },
      ]);
    }, 500);
  }

  function handleSend(text: string) {
    if (!conversationStarted) setConversationStarted(true);

    setFeed((prev) => [
      ...prev,
      {
        kind: 'user',
        id: `user-${prev.length}`,
        text,
        timestamp: formatTime(new Date()),
      },
    ]);

    setTimeout(() => {
      setFeed((prev) => [
        ...prev,
        {
          kind: 'bot',
          id: `bot-${prev.length}`,
          body: (
            <RichTextBlock>
              <p>I'm Slackbot — this flow is coming soon. Stay tuned!</p>
            </RichTextBlock>
          ),
          timestamp: formatTime(new Date()),
        },
      ]);
    }, 500);
  }

  return (
    <div className={styles.root}>
      <ViewHeader channelName="Slackbot" avatarSrc={SKILLSBOT_AVATAR} />

      <div className={styles.contentArea}>
        <div ref={scrollRef} className={styles.scrollArea}>
          {conversationStarted ? (
            <>
              <div className={styles.feedSpacer} />
              {feed.map((item) =>
                item.kind === 'user' ? (
                  <UserMessage
                    key={item.id}
                    name="Carmen Vega"
                    avatarSrc="images/avatar-photo/Carmen Vega.png"
                    text={item.text}
                    timestamp={item.timestamp}
                  />
                ) : (
                  <BotMessage key={item.id} timestamp={item.timestamp}>
                    {item.body}
                  </BotMessage>
                )
              )}
            </>
          ) : (
            <div className={styles.onboarding}>
              <div className={styles.onboardingContent}>
                <AppAvatarHeader
                  avatarSrc={SKILLSBOT_AVATAR}
                  name="Slackbot"
                  subtitle="Your personal AI agent"
                  showNewBadge
                />

                {showGreeting && (
                  <div className={styles.greetingBlock}>
                    <p className={styles.greetingText}>
                      Hey{' '}
                      <span className={styles.greetingMention}>@Carmen Vega</span>
                      ! I'm Slackbot — your AI assistant inside Slack. I come preconfigured with Skills™ to help you get business value quick as a bunny 🐰
                    </p>

                    {showSkills && (
                      <div className={styles.skillsBlock}>
                        <p className={styles.skillsHeading}>
                          What would you like to do next?
                        </p>

                        <div className={styles.skillsList}>
                          {FEATURED_SKILLS.map((skill) => (
                            <SkillEntity
                              key={skill.id}
                              title={skill.title}
                              creator={skill.creator}
                              category={skill.category}
                              description={skill.description}
                              onClick={() => handleSkillClick(skill.id)}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className={styles.composer}>
          <MessageInput placeholder="Message Slackbot" onSend={handleSend} />
        </div>
      </div>
    </div>
  );
}
