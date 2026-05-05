/**
 * Avatar Component
 *
 * User/workspace avatar with status indicator support
 */

type AvatarSize = 'small' | 'medium' | 'large';
type StatusType = 'online' | 'away' | 'dnd' | 'offline';

interface AvatarProps {
  src: string;
  alt?: string;
  size?: AvatarSize;
  status?: StatusType;
  customStatus?: string; // Emoji for custom status
  className?: string;
}

const sizeMap = {
  small: 24,
  medium: 36,
  large: 48,
};

const statusColorMap: Record<StatusType, string> = {
  online: 'var(--color-jade-60)',
  away: 'transparent', // Away uses a clock icon
  dnd: 'var(--color-rose-60)',
  offline: 'transparent',
};

export function Avatar({
  src,
  alt = 'Avatar',
  size = 'medium',
  status,
  customStatus,
  className = '',
}: AvatarProps) {
  const dimension = sizeMap[size];
  const showStatus = status !== undefined;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: `${dimension}px`,
        height: `${dimension}px`,
        flexShrink: 0,
      }}
    >
      {/* Avatar Image */}
      <img
        src={src}
        alt={alt}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: size === 'small' ? '4px' : '8px',
          border: '1px solid rgba(0,0,0,0.08)',
          objectFit: 'cover',
        }}
      />

      {/* Custom Status Emoji */}
      {customStatus && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '4px',
            paddingBottom: '12px',
            backgroundColor: 'var(--surface-inverse)',
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px',
            fontSize: '14px',
            lineHeight: '16px',
          }}
        >
          {customStatus}
        </div>
      )}

      {/* Online Status Indicator */}
      {showStatus && (
        <div
          style={{
            position: 'absolute',
            bottom: '-6px',
            right: '-6px',
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Status circle */}
          <div
            style={{
              width: '14px',
              height: '14px',
              backgroundColor: statusColorMap[status],
              borderRadius: '50%',
              border: '2px solid var(--base-primary)',
            }}
          />
        </div>
      )}
    </div>
  );
}
