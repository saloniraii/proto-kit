import { TypingIndicator } from '../atoms/TypingIndicator';

export interface ChatMessageData {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  buttons?: { label: string; style: 'primary' | 'secondary' | 'ghost'; action: string; disabled?: boolean }[];
  isTyping?: boolean;
  timestamp: string;
}

interface ChatMessageProps {
  message: ChatMessageData;
  botAvatarSrc: string;
  userInitials: string;
  children?: React.ReactNode;
}

export function ChatMessage({ message, botAvatarSrc, userInitials, children }: ChatMessageProps) {
  const isBot = message.sender === 'bot';

  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        padding: '6px 20px',
        animation: 'fadeIn 0.3s ease-out',
        alignItems: 'flex-start',
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          flexShrink: 0,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isBot ? 'transparent' : 'var(--color-jade-60)',
          color: '#ffffff',
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: '13px',
        }}
      >
        {isBot ? (
          <img src={botAvatarSrc} alt="Slackbot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          userInitials
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '2px' }}>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 900,
              fontSize: '15px',
              lineHeight: '22px',
              color: 'var(--content-primary)',
            }}
          >
            {isBot ? 'Slackbot' : 'You'}
          </span>
          {isBot && (
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 700,
                fontSize: '10px',
                lineHeight: '14px',
                color: 'var(--content-tertiary)',
                backgroundColor: 'var(--surface-primary)',
                padding: '1px 4px',
                borderRadius: '3px',
                textTransform: 'uppercase',
              }}
            >
              APP
            </span>
          )}
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: '12px',
              lineHeight: '16px',
              color: 'var(--content-tertiary)',
            }}
          >
            {message.timestamp}
          </span>
        </div>

        {message.isTyping ? (
          <TypingIndicator />
        ) : message.text ? (
          <div
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '22px',
              color: 'var(--content-primary)',
            }}
            dangerouslySetInnerHTML={{ __html: formatMarkdown(message.text) }}
          />
        ) : null}

        {children}
      </div>
    </div>
  );
}

function formatMarkdown(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}
