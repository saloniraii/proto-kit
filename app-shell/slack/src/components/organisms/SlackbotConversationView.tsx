/**
 * SlackbotConversationView Organism
 *
 * Special conversation view for Slackbot showing welcome message and prompt suggestions
 */

import { useState, useEffect } from 'react';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import { PromptWell } from '../molecules/PromptWell';
import { MessageComposer } from '../molecules/MessageComposer';
import { LeadEntity } from '../molecules/WorkObjectEntity';

interface SlackbotConversationViewProps {
  onLeadClick?: () => void;
}

const mockPrompts = [
  {
    id: 'add-more-leads',
    icon: 'user' as const,
    iconColor: 'var(--color-ocean-60)',
    title: 'Add more leads',
    subtitle: 'Import a CSV or create manually',
  },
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
    id: 'generate-lead-gen-form',
    icon: 'document' as const,
    iconColor: 'var(--color-sunflower-60)',
    title: 'Generate a lead gen form',
    subtitle: 'Build a basic form to capture leads',
  },
];

export function SlackbotConversationView({ onLeadClick }: SlackbotConversationViewProps) {
  const [showText, setShowText] = useState(false);
  const [showEntity, setShowEntity] = useState(false);
  const [showPrompts, setShowPrompts] = useState(false);

  useEffect(() => {
    const textTimer = setTimeout(() => setShowText(true), 500);
    const entityTimer = setTimeout(() => setShowEntity(true), 1200);
    const promptsTimer = setTimeout(() => setShowPrompts(true), 2000);

    return () => {
      clearTimeout(textTimer);
      clearTimeout(entityTimer);
      clearTimeout(promptsTimer);
    };
  }, []);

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
      {/* Content area */}
      <div
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          alignItems: 'center',
          minHeight: '1px',
          width: '100%',
          position: 'relative',
          zIndex: 1,
          overflowX: 'clip',
          overflowY: 'auto',
          paddingTop: '48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            paddingBottom: '48px',
          }}
        >
          {/* Centered content container */}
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
            {/* App Avatar Header */}
            <AppAvatarHeader
              avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
              name="Slackbot"
              subtitle="Your personal AI agent"
              showNewBadge
            />

            {/* Welcome Message */}
            {showText && (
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
                  Hey <strong>@Carmen Vega!</strong> Welcome to Slack CRM — your new home for managing customer relationships, right where you already work.
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: 'var(--text-base)',
                    lineHeight: '22px',
                    color: 'var(--content-primary)',
                    margin: 0,
                    marginBottom: '16px',
                  }}
                >
                  Let's start by building your pipeline. I'll create your first Lead using your info — so you can see exactly what a lead looks like before adding others.
                </p>
              </div>
            )}

            {/* Lead Entity — Slackbot "created your first lead" reply */}
            {showEntity && (
              <div
                style={{
                  paddingBottom: '16px',
                  width: '100%',
                  animation: 'fadeIn 0.6s ease-out',
                  backgroundColor: 'var(--color-white)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    backgroundColor: 'var(--color-white)',
                    padding: '0px',
                  }}
                >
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
                    ✅ Done! Here's your first lead:
                  </p>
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
                    You can find this in your <strong>Sales Tracker</strong>. What would you like to do next?
                  </p>
                </div>
              </div>
            )}

            {/* Prompt Well */}
            {showPrompts && (
              <PromptWell
                prompts={mockPrompts}
                onPromptClick={(id) => console.log('Prompt clicked:', id)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Message Composer */}
      <div
        style={{
          width: '100%',
          paddingLeft: '20px',
          paddingRight: '20px',
          paddingBottom: '20px',
          paddingTop: '12px',
        }}
      >
        <MessageComposer placeholder="Message Slackbot" />
      </div>
    </div>
  );
}
