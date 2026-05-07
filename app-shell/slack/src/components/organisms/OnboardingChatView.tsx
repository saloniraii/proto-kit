import { useRef, useEffect, useState } from 'react';
import { ChatMessage } from '../molecules/ChatMessage';
import type { ChatMessageData } from '../molecules/ChatMessage';
import { RichCard } from '../molecules/RichCard';
import { ConfigCard } from '../molecules/ConfigCard';
import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import type { ActionStep, FakeMeeting, FakeCallSummary } from '../../data/onboardingData';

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

export interface MeetingPrepContent {
  type: 'meeting_prep';
  meeting: FakeMeeting;
}

export interface RecordUpdatesContent {
  type: 'record_updates';
  call: FakeCallSummary;
  approved: Record<string, boolean>;
  onApprove: (recordName: string) => void;
  onApproveAll: () => void;
}

export type AnyRichContent = RichContent | ActionContent | MeetingPrepContent | RecordUpdatesContent;

export interface OnboardingChatViewProps {
  messages: ChatMessageData[];
  richContentMap: Record<string, AnyRichContent>;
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
        flex: 1,
        minWidth: 0,
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        position: 'relative',
        isolation: 'isolate',
        transition: 'flex 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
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

function renderRichContent(content: AnyRichContent) {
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

  if (content.type === 'meeting_prep') {
    const { meeting } = content;
    const { prep, contact, account } = meeting;
    return (
      <RichCard>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📋</span>
            <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', color: 'var(--content-primary)' }}>
              Meeting Prep: {meeting.title}
            </span>
          </div>

          <div style={{ padding: '10px 12px', backgroundColor: 'var(--surface-primary)', borderRadius: '6px', border: '1px solid var(--outline-tertiary)' }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)', marginBottom: '4px' }}>Objective</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-primary)', lineHeight: '18px' }}>{prep.objective}</div>
          </div>

          <div style={{ padding: '10px 12px', backgroundColor: 'var(--surface-primary)', borderRadius: '6px', border: '1px solid var(--outline-tertiary)' }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)', marginBottom: '6px' }}>Attendees</div>
            {prep.attendeeDetails.map((a, i) => (
              <div key={i} style={{ marginBottom: i < prep.attendeeDetails.length - 1 ? '8px' : 0 }}>
                <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'var(--content-primary)' }}>{a.name} — {a.title}</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-secondary)', lineHeight: '16px' }}>{a.relationship}</div>
              </div>
            ))}
          </div>

          <div style={{ padding: '10px 12px', backgroundColor: 'var(--surface-primary)', borderRadius: '6px', border: '1px solid var(--outline-tertiary)' }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)', marginBottom: '6px' }}>CRM Context</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px', fontFamily: 'var(--font-sans)', fontSize: '12px' }}>
              <div><span style={{ color: 'var(--content-tertiary)' }}>Account:</span> <span style={{ color: 'var(--content-primary)', fontWeight: 500 }}>{account.name}</span></div>
              <div><span style={{ color: 'var(--content-tertiary)' }}>Contact:</span> <span style={{ color: 'var(--content-primary)', fontWeight: 500 }}>{contact.name}</span></div>
              <div><span style={{ color: 'var(--content-tertiary)' }}>Stage:</span> <span style={{ color: 'var(--content-primary)', fontWeight: 500 }}>{prep.sfData.stage}</span></div>
              <div><span style={{ color: 'var(--content-tertiary)' }}>Value:</span> <span style={{ color: 'var(--content-primary)', fontWeight: 500 }}>{prep.sfData.value}</span></div>
              <div style={{ gridColumn: '1 / -1' }}><span style={{ color: 'var(--content-tertiary)' }}>Last Activity:</span> <span style={{ color: 'var(--content-primary)', fontWeight: 500 }}>{prep.sfData.lastActivity}</span></div>
            </div>
          </div>

          <div style={{ padding: '10px 12px', backgroundColor: 'var(--surface-primary)', borderRadius: '6px', border: '1px solid var(--outline-tertiary)' }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)', marginBottom: '6px' }}>Talking Points</div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {prep.talkingPoints.map((tp, i) => (
                <li key={i} style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-primary)', lineHeight: '18px', padding: '3px 0 3px 14px', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, top: '9px', width: '5px', height: '5px', borderRadius: '2px', backgroundColor: 'var(--color-ocean-60)' }} />
                  {tp}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </RichCard>
    );
  }

  if (content.type === 'record_updates') {
    const { call, approved, onApprove, onApproveAll } = content;
    const allApproved = call.proposedUpdates.every(u => approved[u.recordName]);
    return (
      <RichCard>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📝</span>
            <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', color: 'var(--content-primary)' }}>
              Recommended Updates
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-secondary)', lineHeight: '18px' }}>
            Based on your call with <strong>{call.title.replace(/^.*—\s*/, '')}</strong>, here are the CRM records I'd update:
          </div>

          {call.proposedUpdates.map((update, idx) => (
            <div key={idx} style={{ border: '1px solid var(--outline-tertiary)', borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', backgroundColor: 'var(--surface-primary)', borderBottom: '1px solid var(--outline-tertiary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px' }}>{update.objectType === 'leads' ? '🎯' : update.objectType === 'contacts' ? '👤' : update.objectType === 'accounts' ? '🏢' : '📈'}</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'var(--content-primary)' }}>{update.recordName}</span>
                {approved[update.recordName] && (
                  <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', color: 'var(--color-jade-60)' }}>✅ Applied</span>
                )}
              </div>
              <div style={{ padding: '8px 12px' }}>
                {Object.entries(update.changes).map(([field, { old: oldVal, new: newVal }]) => (
                  <div key={field} style={{ display: 'flex', alignItems: 'baseline', padding: '4px 0', borderBottom: '1px solid var(--outline-tertiary)', gap: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', width: '140px', flexShrink: 0 }}>{field}</span>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', textDecoration: 'line-through' }}>{oldVal}</span>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>→</span>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--color-jade-60)', fontWeight: 600 }}>{newVal}</span>
                  </div>
                ))}
              </div>
              {!approved[update.recordName] && (
                <div style={{ padding: '8px 12px', borderTop: '1px solid var(--outline-tertiary)', display: 'flex', justifyContent: 'flex-end' }}>
                  <Button size="sm" variant="primary" onClick={() => onApprove(update.recordName)}>Approve</Button>
                </div>
              )}
            </div>
          ))}

          {!allApproved && call.proposedUpdates.length > 1 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button size="sm" variant="secondary" onClick={onApproveAll}>Approve All</Button>
            </div>
          )}
          {allApproved && (
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'var(--color-jade-60)', textAlign: 'center', padding: '4px' }}>
              ✅ All updates applied to your CRM
            </div>
          )}
        </div>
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
