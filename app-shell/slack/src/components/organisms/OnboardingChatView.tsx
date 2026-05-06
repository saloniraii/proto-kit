import { useRef, useEffect, useState } from 'react';
import { ChatMessage } from '../molecules/ChatMessage';
import type { ChatMessageData } from '../molecules/ChatMessage';
import { RichCard } from '../molecules/RichCard';
import { ConfigCard } from '../molecules/ConfigCard';
import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import type { ActionStep } from '../../data/onboardingData';

export interface RichContent {
  type: 'config_cards';
  configs: {
    emoji: string;
    label: string;
    description: string;
    standardFields: string[];
    customFields: string[];
    key: string;
  }[];
  confirmed: Record<string, boolean>;
  onConfirm: (key: string) => void;
  onCustomize: (key: string) => void;
}

export interface ActionContent {
  type: 'action_step';
  step: ActionStep;
  done: boolean;
  onAction: (action: string) => void;
}

export interface OnboardingChatViewProps {
  messages: ChatMessageData[];
  richContentMap: Record<string, RichContent | ActionContent>;
  onSend: (text: string) => void;
  inputDisabled?: boolean;
  inputPlaceholder?: string;
}

const BOT_AVATAR = '/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png';
const USER_INITIALS = 'CV';

export function OnboardingChatView({ messages, richContentMap, onSend, inputDisabled, inputPlaceholder }: OnboardingChatViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text || inputDisabled) return;
    setInputValue('');
    onSend(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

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
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'clip',
          paddingTop: '48px',
          paddingBottom: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '800px',
            width: '100%',
            margin: '0 auto',
            paddingLeft: '20px',
            paddingRight: '20px',
          }}
        >
          <AppAvatarHeader
            avatarSrc={BOT_AVATAR}
            name="Slackbot"
            subtitle="Your CRM setup assistant"
            showNewBadge
          />

          <div style={{ paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {messages.map(msg => (
              <ChatMessage key={msg.id} message={msg} botAvatarSrc={BOT_AVATAR} userInitials={USER_INITIALS}>
                {msg.buttons && msg.buttons.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                    {msg.buttons.map((btn, i) => (
                      <Button key={i} size="sm" variant={btn.style === 'primary' ? 'primary' : btn.style === 'ghost' ? 'ghost' : 'secondary'} disabled={btn.disabled}>
                        {btn.label}
                      </Button>
                    ))}
                  </div>
                )}
                {richContentMap[msg.id] && renderRichContent(richContentMap[msg.id])}
              </ChatMessage>
            ))}
          </div>
        </div>
      </div>

      {/* Functional composer */}
      <div style={{ width: '100%', padding: '12px 20px 20px' }}>
        <div
          style={{
            backgroundColor: 'var(--color-white)',
            border: `1px solid ${inputDisabled ? 'var(--outline-tertiary)' : 'var(--outline-secondary)'}`,
            borderRadius: '8px',
            boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
            overflow: 'hidden',
            opacity: inputDisabled ? 0.6 : 1,
          }}
        >
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={inputDisabled}
            placeholder={inputPlaceholder || 'Type your answer...'}
            rows={1}
            style={{
              width: '100%',
              padding: '9px 12px 7px',
              border: 'none',
              outline: 'none',
              resize: 'none',
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '22px',
              color: 'var(--content-primary)',
              backgroundColor: 'transparent',
            }}
          />
          <div
            style={{
              display: 'flex',
              height: '40px',
              alignItems: 'center',
              paddingLeft: '8px',
              paddingRight: '6px',
            }}
          >
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <IconBtn name="plus" />
              <IconBtn name="text-format" />
              <IconBtn name="emoji" />
              <IconBtn name="mention" />
              <Divider />
              <IconBtn name="video" />
              <IconBtn name="microphone" />
            </div>
            <div style={{ flex: 1 }} />
            <div
              onClick={handleSend}
              style={{
                backgroundColor: inputValue.trim() ? 'var(--color-jade-60)' : 'var(--base-primary)',
                display: 'flex',
                height: '28px',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
                paddingLeft: '8px',
                paddingRight: '8px',
                cursor: inputValue.trim() ? 'pointer' : 'default',
                transition: 'background-color 0.15s',
              }}
            >
              <Icon name="send" size={18} color={inputValue.trim() ? '#ffffff' : 'var(--content-secondary)'} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderRichContent(content: RichContent | ActionContent) {
  if (content.type === 'config_cards') {
    return (
      <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {content.configs.map(cfg => (
          <ConfigCard
            key={cfg.key}
            emoji={cfg.emoji}
            label={cfg.label}
            description={cfg.description}
            standardFields={cfg.standardFields}
            customFields={cfg.customFields}
            confirmed={content.confirmed[cfg.key] || false}
            onConfirm={() => content.onConfirm(cfg.key)}
            onCustomize={() => content.onCustomize(cfg.key)}
          />
        ))}
      </div>
    );
  }

  if (content.type === 'action_step') {
    const { step, done, onAction } = content;
    return (
      <RichCard>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
          <span style={{ fontSize: '24px', lineHeight: 1, flexShrink: 0 }}>{step.icon}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', lineHeight: '20px', color: 'var(--content-primary)', marginBottom: '2px' }}>
              Step {step.num}: {step.title}
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', lineHeight: '18px', color: 'var(--content-secondary)' }}>
              {step.desc}
            </div>
          </div>
        </div>
        {done ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'var(--color-jade-60)' }}>
            ✅ {step.doneText}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {step.buttons.map((btn, i) => (
              <Button key={i} size="sm" variant={btn.style === 'primary' ? 'primary' : btn.style === 'ghost' ? 'ghost' : 'secondary'} onClick={() => onAction(btn.action)}>
                {btn.label}
              </Button>
            ))}
          </div>
        )}
      </RichCard>
    );
  }

  return null;
}

function IconBtn({ name }: { name: React.ComponentProps<typeof Icon>['name'] }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '28px',
        height: '28px',
        borderRadius: '4px',
        cursor: 'pointer',
      }}
    >
      <Icon name={name} size={18} color="var(--content-secondary)" />
    </div>
  );
}

function Divider() {
  return <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--outline-tertiary)', margin: '0 4px' }} />;
}
