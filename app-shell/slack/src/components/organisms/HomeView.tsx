import { useState } from 'react';
import { Icon } from '../atoms/Icon';
import { ActionCard } from '../molecules/ActionCard';

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

const defaultChecklist: ChecklistItem[] = [
  { id: 'profile', label: 'Set up your profile', done: false },
  { id: 'channels', label: 'Join a channel', done: false },
  { id: 'message', label: 'Send your first message', done: false },
  { id: 'app', label: 'Add an app or integration', done: false },
];

interface HomeViewProps {
  userName?: string;
}

export function HomeView({ userName = 'there' }: HomeViewProps) {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(defaultChecklist);
  const doneCount = checklist.filter((i) => i.done).length;
  const allDone = doneCount === checklist.length;

  function toggleItem(id: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflowY: 'auto',
        backgroundColor: 'var(--base-primary)',
      }}
    >
      {/* Hero greeting */}
      <div
        style={{
          padding: '48px 40px 32px',
          borderBottom: '1px solid var(--outline-tertiary)',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            fontWeight: 400,
            color: 'var(--content-secondary)',
            margin: '0 0 4px',
          }}
        >
          Welcome to Slack
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 900,
            fontSize: 'var(--text-headline)',
            lineHeight: '34px',
            color: 'var(--content-primary)',
            margin: '0 0 8px',
          }}
        >
          👋 Hey {userName}!
        </h1>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            fontWeight: 400,
            lineHeight: '22px',
            color: 'var(--content-secondary)',
            margin: 0,
            maxWidth: '520px',
          }}
        >
          This is your home base in Slack — a place to see what's happening, catch up on
          important conversations, and jump into the work that matters most to you.
        </p>
      </div>

      {/* Body */}
      <div
        style={{
          padding: '32px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '36px',
          flex: 1,
        }}
      >
        {/* Quick actions */}
        <section>
          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-large)',
              lineHeight: '24px',
              color: 'var(--content-primary)',
              margin: '0 0 16px',
            }}
          >
            Get started
          </h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <ActionCard
              title="Find people to message"
              description="Say hi to a teammate"
              backgroundColor="var(--color-lagoon-5)"
            />
            <ActionCard
              title="Browse channels"
              description="Join conversations you care about"
              backgroundColor="var(--color-jade-5)"
            />
            <ActionCard
              title="Try Slack AI"
              description="Summarize, search, and more"
              backgroundColor="var(--color-flamingo-5)"
            />
            <ActionCard
              title="Set up your profile"
              description="Help teammates know you"
              backgroundColor="var(--color-sunflower-5)"
            />
          </div>
        </section>

        {/* Setup checklist */}
        <section>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 700,
                fontSize: 'var(--text-large)',
                lineHeight: '24px',
                color: 'var(--content-primary)',
                margin: 0,
              }}
            >
              Setup checklist
            </h2>
            <div
              style={{
                backgroundColor: allDone
                  ? 'var(--color-jade-50)'
                  : 'var(--color-ocean-10)',
                borderRadius: '10px',
                padding: '2px 8px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: allDone ? '#fff' : 'var(--content-primary)',
                }}
              >
                {doneCount}/{checklist.length}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              maxWidth: '480px',
            }}
          >
            {checklist.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleItem(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'background-color 0.1s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    'var(--surface-highlight-1)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    'transparent';
                }}
              >
                {/* Checkbox */}
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    border: item.done
                      ? 'none'
                      : '2px solid var(--outline-primary)',
                    backgroundColor: item.done ? 'var(--color-jade-50)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'background-color 0.15s, border 0.15s',
                  }}
                >
                  {item.done && (
                    <svg
                      width="12"
                      height="9"
                      viewBox="0 0 12 9"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1 4L4.5 7.5L11 1"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>

                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'var(--text-base)',
                    fontWeight: 400,
                    lineHeight: '22px',
                    color: item.done
                      ? 'var(--content-secondary)'
                      : 'var(--content-primary)',
                    textDecoration: item.done ? 'line-through' : 'none',
                  }}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          {allDone && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px 16px',
                backgroundColor: 'var(--color-jade-5)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                maxWidth: '480px',
              }}
            >
              <span style={{ fontSize: '18px' }}>🎉</span>
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--text-base)',
                  color: 'var(--content-primary)',
                  fontWeight: 600,
                }}
              >
                You're all set! You're ready to get the most out of Slack.
              </span>
            </div>
          )}
        </section>

        {/* Tips row */}
        <section>
          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-large)',
              lineHeight: '24px',
              color: 'var(--content-primary)',
              margin: '0 0 16px',
            }}
          >
            Tips for new members
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0px', maxWidth: '520px' }}>
            {[
              {
                icon: 'search' as const,
                title: 'Search everything',
                body: 'Use ⌘K to jump anywhere, or search to find messages, files, and people.',
              },
              {
                icon: 'bell' as const,
                title: 'Manage your notifications',
                body: 'Set a notification schedule so Slack only pings you when you want it to.',
              },
              {
                icon: 'threads' as const,
                title: 'Reply in threads',
                body: 'Keep channels tidy by replying to messages in a thread instead of the main channel.',
              },
            ].map((tip) => (
              <div
                key={tip.title}
                style={{
                  display: 'flex',
                  gap: '16px',
                  padding: '14px 12px',
                  borderRadius: 'var(--radius-md)',
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--surface-primary)',
                    border: '1px solid var(--outline-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={tip.icon} size={18} color="var(--content-secondary)" />
                </div>
                <div>
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 700,
                      fontSize: 'var(--text-base)',
                      lineHeight: '22px',
                      color: 'var(--content-primary)',
                      margin: '0 0 2px',
                    }}
                  >
                    {tip.title}
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      fontSize: 'var(--text-caption)',
                      lineHeight: '18px',
                      color: 'var(--content-secondary)',
                      margin: 0,
                    }}
                  >
                    {tip.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
