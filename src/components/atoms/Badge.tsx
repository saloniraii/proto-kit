/**
 * Badge Component
 *
 * Notification badge used throughout Slack UI
 * Shows unread counts, notification indicators, etc.
 */

interface BadgeProps {
  count?: number;
  variant?: 'notification' | 'dot';
  position?: 'top-right' | 'inline';
  className?: string;
}

export function Badge({ count, variant = 'notification', position = 'top-right', className = '' }: BadgeProps) {
  if (variant === 'dot') {
    return (
      <div
        className={className}
        style={{
          width: '6px',
          height: '6px',
          backgroundColor: 'var(--color-flamingo-60)',
          borderRadius: '50%',
          ...(position === 'top-right' && {
            position: 'absolute',
            top: '4px',
            right: '12px',
          }),
        }}
        data-badge-variant="dot"
      />
    );
  }

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '16px',
        height: '16px',
        padding: '0 5px',
        backgroundColor: 'var(--base-important)',
        borderRadius: '12px',
        boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
        fontSize: '10px',
        fontWeight: 'var(--weight-bold)',
        lineHeight: '15px',
        color: 'var(--content-important)',
        ...(position === 'top-right' && {
          position: 'absolute',
          top: '-4px',
          right: '2px',
        }),
      }}
      data-badge-variant="notification"
    >
      {count}
    </div>
  );
}
