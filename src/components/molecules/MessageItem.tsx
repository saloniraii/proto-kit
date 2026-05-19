import { Icon } from '../atoms/Icon';

interface Reaction {
  emoji: string;
  count: number;
}

interface Reply {
  avatarSrcs: string[];
  count: number;
  lastReplyText: string;
}

export interface MessageItemProps {
  name: string;
  avatarSrc: string;
  timestamp: string;
  text: string | React.ReactNode;
  statusEmoji?: string;
  reactions?: Reaction[];
  reply?: Reply;
}

export function MessageItem({
  name,
  avatarSrc,
  timestamp,
  text,
  statusEmoji,
  reactions,
  reply,
}: MessageItemProps) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        flexShrink: 0,
        width: '100%',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          overflow: 'clip',
          padding: '8px 20px',
          flexShrink: 0,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'flex-start',
            flexShrink: 0,
            width: '100%',
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: '36px',
              height: '36px',
              flexShrink: 0,
              overflow: 'clip',
              borderRadius: '8px',
            }}
          >
            <img
              src={avatarSrc}
              alt={name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '8px',
              }}
            />
          </div>

          {/* Content */}
          <div
            style={{
              flex: '1 0 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              minWidth: '1px',
            }}
          >
            {/* Name + Time */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0px 8px',
                height: '18px',
                alignItems: 'flex-start',
                flexShrink: 0,
                width: '100%',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '4px',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 900,
                    fontSize: '15px',
                    lineHeight: '22px',
                    color: 'var(--content-primary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {name}
                </span>
                {statusEmoji && (
                  <span style={{ fontSize: '16px', lineHeight: '16px' }}>
                    {statusEmoji}
                  </span>
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  paddingBottom: '1px',
                  paddingTop: '3px',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: 'var(--text-micro)',
                    lineHeight: '18px',
                    color: 'var(--content-secondary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {timestamp}
                </span>
              </div>
            </div>

            {/* Message Text */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                flexShrink: 0,
                width: '100%',
              }}
            >
              <div
                style={{
                  flex: '1 0 0',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 400,
                  fontSize: 'var(--text-base)',
                  lineHeight: '22px',
                  minWidth: '1px',
                  color: 'var(--content-primary)',
                }}
              >
                {text}
              </div>
            </div>

            {/* Reactions */}
            {reactions && reactions.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  overflow: 'clip',
                  paddingTop: '8px',
                  flexShrink: 0,
                }}
              >
                {reactions.map((reaction, i) => (
                  <div
                    key={i}
                    style={{
                      backgroundColor: 'var(--surface-primary)',
                      display: 'flex',
                      gap: '6px',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '5px 8px',
                      borderRadius: '20px',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ fontSize: '16px', lineHeight: '16px', width: '16px', height: '16px' }}>
                      {reaction.emoji}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: '11px',
                        lineHeight: '16px',
                        color: 'var(--content-primary)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {reaction.count}
                    </span>
                  </div>
                ))}
                {/* Add reaction button */}
                <div
                  style={{
                    backgroundColor: 'var(--surface-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '3px 8px',
                    borderRadius: '20px',
                    flexShrink: 0,
                    cursor: 'pointer',
                  }}
                >
                  <Icon name="emoji" size={18} color="var(--content-secondary)" />
                </div>
              </div>
            )}

            {/* Replies */}
            {reply && (
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  paddingTop: '8px',
                  flexShrink: 0,
                  width: '100%',
                }}
              >
                <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-start', flexShrink: 0 }}>
                  {reply.avatarSrcs.map((src, i) => (
                    <div
                      key={i}
                      style={{
                        width: '24px',
                        height: '24px',
                        flexShrink: 0,
                        overflow: 'clip',
                        borderRadius: '6px',
                      }}
                    >
                      <img
                        src={src}
                        alt=""
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '6px',
                        }}
                      />
                    </div>
                  ))}
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 700,
                    fontSize: '13px',
                    lineHeight: '18px',
                    color: 'var(--content-highlight-1)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {reply.count} {reply.count === 1 ? 'reply' : 'replies'}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: '13px',
                    lineHeight: '18px',
                    color: 'var(--content-secondary)',
                    flex: '1 0 0',
                    minWidth: '1px',
                  }}
                >
                  {reply.lastReplyText}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
