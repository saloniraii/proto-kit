/**
 * AppAvatarHeader Molecule
 *
 * Header for app/bot conversations showing avatar, name, badge, and subtitle
 */

interface AppAvatarHeaderProps {
  avatarSrc: string;
  name: string;
  subtitle: string;
  showNewBadge?: boolean;
}

export function AppAvatarHeader({
  avatarSrc,
  name,
  subtitle,
  showNewBadge = false,
}: AppAvatarHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        animation: 'fadeIn 0.4s ease-out',
      }}
    >
      {/* Avatar */}
      <img
        src={avatarSrc}
        alt={name}
        style={{
          width: '73px',
          height: '73px',
          borderRadius: '14.6px',
          boxShadow: '0px 4.563px 13.688px 0px rgba(0,0,0,0.08)',
          flexShrink: 0,
        }}
      />

      {/* Text content */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {/* Name and Badge */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
          }}
        >
          <h1
            style={{
              fontFamily: 'var(--font-family-default)',
              fontWeight: 700,
              fontSize: '18px',
              lineHeight: '27px',
              color: 'var(--dt_color-content-pry)',
              margin: 0,
            }}
          >
            {name}
          </h1>
          {showNewBadge && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingLeft: '6px',
                paddingRight: '6px',
                paddingTop: '2px',
                paddingBottom: '2px',
                backgroundColor: 'rgb(var(--dt_color-plt-flamingo-60))',
                borderRadius: '4px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-family-default)',
                  fontWeight: 700,
                  fontSize: '11px',
                  lineHeight: '16px',
                  color: 'var(--dt_color-constants-white)',
                }}
              >
                New
              </span>
            </div>
          )}
        </div>

        {/* Subtitle */}
        <p
          style={{
            fontFamily: 'var(--font-family-default)',
            fontWeight: 400,
            fontSize: 'var(--dt_static_type-size-caption)',
            lineHeight: '18px',
            color: 'var(--dt_color-content-sec)',
            margin: 0,
          }}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}
