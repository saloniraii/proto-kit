import { useState, useEffect, useRef, type ReactNode } from 'react';
import { ConversationHeader } from '../molecules/ConversationHeader';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import { MessageComposer } from '../molecules/MessageComposer';
import { SkillEntity } from '../molecules/SkillEntity';
import {
  BotMessage,
  UserMessage,
} from '../molecules/SlackbotBlocks';

const SKILLSBOT_AVATAR = '/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png';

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
          body: <p style={{ margin: 0 }}>Great choice! The <strong>{skill.title}</strong> skill is loading — this flow is coming soon.</p>,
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
          body: <p style={{ margin: 0 }}>I'm Slackbot — this flow is coming soon. Stay tuned!</p>,
          timestamp: formatTime(new Date()),
        },
      ]);
    }, 500);
  }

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
      <ConversationHeader channelName="Skillsbot" avatarSrc={SKILLSBOT_AVATAR} />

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
          ref={scrollRef}
          style={{
            display: 'flex',
            flex: '1 0 0',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'flex-end',
            minHeight: '1px',
            width: '100%',
            overflowX: 'clip',
            overflowY: 'auto',
            paddingBottom: '12px',
          }}
        >
          {conversationStarted ? (
            <>
              <div style={{ flex: 1 }} />
              {feed.map((item) =>
                item.kind === 'user' ? (
                  <UserMessage
                    key={item.id}
                    name="Carmen Vega"
                    avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png"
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
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                paddingTop: '40px',
                paddingBottom: '48px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '16px',
                  maxWidth: '800px',
                  width: '100%',
                  paddingLeft: '20px',
                  paddingRight: '20px',
                }}
              >
                <AppAvatarHeader
                  avatarSrc={SKILLSBOT_AVATAR}
                  name="Slackbot"
                  subtitle="Your personal AI agent"
                  showNewBadge
                />

                {showGreeting && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '16px',
                      animation: 'fadeIn 0.8s ease-out',
                      width: '100%',
                    }}
                  >
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: 'var(--text-base)',
                        lineHeight: '22px',
                        color: 'var(--content-primary)',
                        margin: 0,
                      }}
                    >
                      Hey{' '}
                      <span style={{ color: 'var(--color-ocean-70)' }}>@Carmen Vega</span>
                      ! I'm Slackbot — your AI assistant inside Slack. I come preconfigured with Skills™ to help you get business value quick as a bunny 🐰
                    </p>

                    {showSkills && (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px',
                          animation: 'fadeIn 0.6s ease-out',
                          width: '100%',
                        }}
                      >
                        <p
                          style={{
                            fontFamily: 'var(--font-sans)',
                            fontWeight: 700,
                            fontSize: 'var(--text-base)',
                            lineHeight: '22px',
                            color: 'var(--content-primary)',
                            margin: 0,
                          }}
                        >
                          What would you like to do next?
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            width: '100%',
                          }}
                        >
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
          <MessageComposer placeholder="Message Slackbot" onSend={handleSend} />
        </div>
      </div>
    </div>
  );
}
