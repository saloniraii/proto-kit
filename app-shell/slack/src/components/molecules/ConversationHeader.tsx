/**
 * ConversationHeader Molecule
 *
 * Header for the conversation view with channel name and actions
 */

import { Icon, type IconName } from '../atoms/Icon';

interface ConversationHeaderProps {
  channelName: string;
  icon?: IconName;
  avatarSrc?: string;
  memberCount?: number;
  onMembersClick?: () => void;
  onHuddleClick?: () => void;
  onSearchClick?: () => void;
}

export function ConversationHeader({
  channelName,
  icon = 'channel',
  avatarSrc,
  memberCount = 12,
  onMembersClick,
  onHuddleClick,
  onSearchClick,
}: ConversationHeaderProps) {
  return (
    <div
      style={{
        borderBottom: '1px solid var(--outline-tertiary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        width: '100%',
        position: 'relative',
        zIndex: 2,
      }}
    >
      {/* Title bar */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          height: '50px',
          alignItems: 'center',
          paddingLeft: '12px',
          paddingRight: '12px',
          flexShrink: 0,
          width: '100%',
        }}
      >
        {/* Left side - channel name */}
        <div
          style={{
            display: 'flex',
            flex: '1 0 0',
            gap: '4px',
            alignItems: 'center',
            minWidth: '1px',
            overflow: 'clip',
          }}
        >
          <div
            style={{
              display: 'flex',
              height: '32px',
              alignItems: 'center',
              paddingLeft: '4px',
              paddingRight: '4px',
              borderRadius: '8px',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                paddingRight: '4px',
                paddingTop: '4px',
                paddingBottom: '4px',
                flexShrink: 0,
              }}
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt=""
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '4px',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <Icon name={icon} size={20} color="var(--content-primary)" />
              )}
            </div>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 900,
                fontSize: '18px',
                lineHeight: '27px',
                color: 'var(--content-primary)',
                whiteSpace: 'nowrap',
                margin: 0,
              }}
            >
              {channelName}
            </p>
          </div>
        </div>

        {/* Right side - action buttons */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            justifyContent: 'flex-end',
            flexShrink: 0,
          }}
        >
          {/* Members button */}
          <button
            onClick={onMembersClick}
            style={{
              backgroundColor: 'var(--base-primary)',
              border: '1px solid var(--outline-tertiary)',
              display: 'flex',
              height: '28px',
              alignItems: 'flex-start',
              overflow: 'clip',
              padding: '4px',
              borderRadius: '8px',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', paddingLeft: '4px' }}>
              <Icon name="dm" size={20} color="var(--content-primary)" />
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                alignItems: 'flex-start',
                justifyContent: 'center',
                paddingLeft: '4px',
                paddingRight: '4px',
              }}
            >
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 700,
                  fontSize: 'var(--text-caption)',
                  lineHeight: '18px',
                  color: 'var(--content-secondary)',
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                  margin: 0,
                }}
              >
                {memberCount}
              </p>
            </div>
          </button>

          {/* Huddle button */}
          <button
            onClick={onHuddleClick}
            style={{
              backgroundColor: 'var(--base-primary)',
              border: '1px solid var(--outline-tertiary)',
              display: 'flex',
              height: '28px',
              alignItems: 'center',
              justifyContent: 'flex-end',
              overflow: 'clip',
              borderRadius: '8px',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: '4px',
                height: '100%',
                alignItems: 'center',
                justifyContent: 'center',
                paddingLeft: '8px',
                paddingRight: '8px',
                paddingTop: '4px',
                paddingBottom: '4px',
              }}
            >
              <Icon name="bell" size={20} color="var(--content-primary)" />
            </div>
          </button>

          {/* Search button */}
          <button
            onClick={onSearchClick}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              padding: '6px',
              borderRadius: '4px',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            <Icon name="more" size={16} color="var(--content-primary)" />
          </button>
        </div>
      </div>

      {/* Tab bar */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          height: '36px',
          alignItems: 'center',
          paddingLeft: '16px',
          paddingRight: '16px',
          flexShrink: 0,
          width: '100%',
        }}
      >
        {/* Messages tab - active */}
        <div
          style={{
            borderBottom: '2px solid var(--color-aubergine-70)',
            display: 'flex',
            gap: '4px',
            height: '36px',
            alignItems: 'center',
            justifyContent: 'center',
            paddingLeft: '8px',
            paddingRight: '8px',
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px',
            flexShrink: 0,
          }}
        >
          <Icon name="threads" size={16} color="var(--content-primary)" />
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-caption)',
              lineHeight: '18px',
              color: 'var(--content-primary)',
              whiteSpace: 'nowrap',
              margin: 0,
            }}
          >
            Messages
          </p>
        </div>

        {/* Other tabs - inactive */}
        {[
          { icon: 'document', label: 'Canvas' },
          { icon: 'bookmark', label: 'Pins' },
          { icon: 'bookmark', label: 'Bookmarks' },
          { icon: 'files', label: 'Files' },
          { icon: 'tools', label: 'Workflow' },
        ].map((tab) => (
          <div
            key={tab.label}
            style={{
              display: 'flex',
              gap: '4px',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              paddingLeft: '8px',
              paddingRight: '8px',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            <Icon name={tab.icon as any} size={16} color="var(--content-secondary)" />
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 700,
                fontSize: 'var(--text-caption)',
                lineHeight: '18px',
                color: 'var(--content-secondary)',
                whiteSpace: 'nowrap',
                margin: 0,
              }}
            >
              {tab.label}
            </p>
          </div>
        ))}

        {/* Add tab button */}
        <div
          style={{
            display: 'flex',
            height: '36px',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingTop: '11px',
            paddingBottom: '11px',
            borderTopLeftRadius: '4px',
            borderTopRightRadius: '4px',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '4px',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'clip',
              padding: '6px',
              borderRadius: '16px',
              flexShrink: 0,
              width: '28px',
              height: '28px',
              cursor: 'pointer',
            }}
          >
            <Icon name="plus" size={16} color="var(--content-secondary)" />
          </div>
        </div>
      </div>
    </div>
  );
}
