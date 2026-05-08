/**
 * SlackbotConversationView Organism
 *
 * Onboarding flow: Slackbot greeting → setup steps → Build Your Pipeline
 * Conversation mode: messages anchor to bottom, left-aligned with composer.
 */

import { useState, useEffect, useRef } from 'react';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import { PromptWell } from '../molecules/PromptWell';
import { MessageComposer } from '../molecules/MessageComposer';
import { LeadEntity } from '../molecules/WorkObjectEntity';

interface SlackbotConversationViewProps {
  onLeadClick?: () => void;
}

interface UserMessage {
  id: string;
  text: string;
  timestamp: string;
}

const nextStepPrompts = [
  {
    id: 'research-account',
    icon: 'sf-account' as const,
    iconColor: 'var(--color-flamingo-60)',
    title: 'Research an account',
    subtitle: 'Get an AI-generated brief',
  },
  {
    id: 'prep-meeting',
    icon: 'calendar' as const,
    iconColor: 'var(--color-lagoon-60)',
    title: 'Prep for a meeting',
    subtitle: 'Connect your calendar',
  },
  {
    id: 'create-opportunity',
    icon: 'sf-opportunity' as const,
    iconColor: 'var(--color-sunflower-60)',
    title: 'Create an Opportunity',
    subtitle: 'Turn a lead into a deal',
  },
];

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function SlackbotConversationView({ onLeadClick }: SlackbotConversationViewProps) {
  const [showGreeting, setShowGreeting] = useState(false);
  const [showSetupHeader, setShowSetupHeader] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);
  const [showNextSteps, setShowNextSteps] = useState(false);
  const [userMessages, setUserMessages] = useState<UserMessage[]>([]);
  const [conversationStarted, setConversationStarted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setShowGreeting(true), 500);
    const t2 = setTimeout(() => setShowSetupHeader(true), 1600);
    const t3 = setTimeout(() => setShowPipeline(true), 2400);
    const t4 = setTimeout(() => setShowNextSteps(true), 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [showGreeting, showSetupHeader, showPipeline, showNextSteps, userMessages]);

  function handleSend(text: string) {
    if (!conversationStarted) setConversationStarted(true);
    setUserMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text, timestamp: formatTime(new Date()) },
    ]);
  }

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        position: 'relative',
        isolation: 'isolate',
      }}
    >
      {/* ── Scrollable content area ── */}
      <div
        ref={scrollRef}
        style={{
          flex: '1 0 0',
          minHeight: '1px',
          width: '100%',
          overflowX: 'clip',
          overflowY: 'auto',
          // Inner content uses flex column so spacer can push messages to bottom
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {conversationStarted ? (
          // ── Conversation mode: spacer + bottom-anchored messages ──
          <>
            {/* Spacer pushes messages to the bottom */}
            <div style={{ flex: 1 }} />

            {userMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                  paddingLeft: '20px',
                  paddingRight: '20px',
                  paddingTop: '8px',
                  paddingBottom: '8px',
                  animation: 'fadeIn 0.3s ease-out',
                }}
              >
                <img
                  src="/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png"
                  alt="Carmen Vega"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    flexShrink: 0,
                    objectFit: 'cover',
                    border: '1px solid rgba(0,0,0,0.08)',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', flex: '1 0 0', minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 900,
                        fontSize: '15px',
                        lineHeight: '22px',
                        color: 'var(--content-primary)',
                      }}
                    >
                      Carmen Vega
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: '12px',
                        lineHeight: '18px',
                        color: 'var(--content-secondary)',
                      }}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      fontSize: '15px',
                      lineHeight: '22px',
                      color: 'var(--content-primary)',
                      margin: 0,
                      wordBreak: 'break-word',
                    }}
                  >
                    {msg.text}
                  </p>
                </div>
              </div>
            ))}
          </>
        ) : (
          // ── Onboarding mode: centered, scrolls from top ──
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              paddingTop: '48px',
              paddingBottom: '48px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                maxWidth: '800px',
                width: '100%',
                paddingLeft: '20px',
                paddingRight: '20px',
              }}
            >
              <AppAvatarHeader
                avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
                name="Slackbot"
                subtitle="Your AI assistant in Slack"
                showNewBadge
              />

              {showGreeting && (
                <div
                  style={{
                    paddingTop: '16px',
                    paddingBottom: '8px',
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
                      marginBottom: '12px',
                    }}
                  >
                    Hey <strong>@Carmen Vega!</strong> I'm Slackbot — your AI assistant inside Slack. I can answer questions, surface insights, and take action on your behalf, all without leaving the conversations you're already in.
                  </p>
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
                    Slack is now your destination for agentic CRM — manage your pipeline, research accounts, and prepare for meetings right where your team already works.
                  </p>
                </div>
              )}

              {showSetupHeader && (
                <div
                  style={{
                    paddingTop: '20px',
                    paddingBottom: '4px',
                    animation: 'fadeIn 0.6s ease-out',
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
                      marginBottom: '12px',
                    }}
                  >
                    To start hitting your first business outcomes, here's what I recommend:
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '8px' }}>
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-ocean-50)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '11px',
                          fontWeight: 700,
                          lineHeight: 1,
                          color: 'var(--color-white)',
                        }}
                      >
                        1
                      </span>
                    </div>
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
                      Build Your Pipeline
                    </p>
                  </div>
                </div>
              )}

              {showPipeline && (
                <div
                  style={{
                    paddingBottom: '16px',
                    paddingLeft: '28px',
                    width: '100%',
                    animation: 'fadeIn 0.6s ease-out',
                    boxSizing: 'border-box',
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
                      marginBottom: '12px',
                    }}
                  >
                    Let's start with your first Lead. The best way to see what a lead looks like is to create one using your own info — so I went ahead and did that:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <LeadEntity
                      name="Carmen Vega"
                      company="Acme Inc"
                      title="Senior Business Operations Manager"
                      status="New"
                      statusColor="var(--color-ocean-50)"
                      timestamp="Just now"
                      fields={[
                        { label: 'Email', value: 'cvega@acmeinc.com' },
                        { label: 'Company', value: 'Acme Inc' },
                        { label: 'Owner', value: 'You' },
                      ]}
                      onClick={onLeadClick}
                    />
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: '13px',
                        lineHeight: '18px',
                        color: 'var(--content-secondary)',
                        margin: 0,
                      }}
                    >
                      You can find this in your <strong>Sales Tracker</strong>. Ready to add more leads to your pipeline?
                    </p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
                      <button
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '13px',
                          fontWeight: 600,
                          lineHeight: '18px',
                          color: 'var(--color-ocean-60)',
                          backgroundColor: 'transparent',
                          border: '1px solid var(--color-ocean-60)',
                          borderRadius: '6px',
                          padding: '5px 12px',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--color-ocean-5)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
                      >
                        Create a lead manually
                      </button>
                      <button
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '13px',
                          fontWeight: 600,
                          lineHeight: '18px',
                          color: 'var(--color-white)',
                          backgroundColor: 'var(--color-ocean-60)',
                          border: '1px solid var(--color-ocean-60)',
                          borderRadius: '6px',
                          padding: '5px 12px',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--color-ocean-70)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--color-ocean-60)'; }}
                      >
                        Let Slackbot help
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {showNextSteps && (
                <div style={{ width: '100%', animation: 'fadeIn 0.6s ease-out' }}>
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      fontSize: '13px',
                      lineHeight: '18px',
                      color: 'var(--content-secondary)',
                      margin: 0,
                      paddingBottom: '4px',
                    }}
                  >
                    Or jump ahead to another outcome:
                  </p>
                  <PromptWell
                    prompts={nextStepPrompts}
                    onPromptClick={(id) => console.log('Prompt clicked:', id)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Message Composer ── */}
      {/* px: 8px, pb: 8px matches Figma node 79:7492 wrapper */}
      <div
        style={{
          width: '100%',
          paddingLeft: '8px',
          paddingRight: '8px',
          paddingBottom: '8px',
          boxSizing: 'border-box',
        }}
      >
        <MessageComposer placeholder="Message Slackbot" onSend={handleSend} />
      </div>
    </div>
  );
}
