import { Icon } from '../atoms/Icon';

interface TimelineDividerProps {
  variant: 'date' | 'new';
  label?: string;
}

export function TimelineDivider({ variant, label = 'Today' }: TimelineDividerProps) {
  if (variant === 'new') {
    return (
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          display: 'flex',
          gap: '4px',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'clip',
          paddingRight: '8px',
          flexShrink: 0,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            flex: '1 0 0',
            height: '1px',
            minWidth: '1px',
            backgroundColor: 'var(--outline-important)',
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '13px',
            lineHeight: '18px',
            color: 'var(--content-important)',
            textAlign: 'right',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          New
        </span>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        height: '36px',
        overflow: 'clip',
        position: 'relative',
        flexShrink: 0,
        width: '100%',
      }}
    >
      {/* Horizontal line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 'calc(50% + 0.5px)',
          height: '1px',
          backgroundColor: 'var(--base-tertiary)',
          transform: 'translateY(-50%)',
        }}
      />
      {/* Floating pill */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'var(--color-white)',
          border: '1px solid var(--outline-tertiary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingLeft: '16px',
          paddingRight: '8px',
          paddingTop: '4px',
          paddingBottom: '4px',
          borderRadius: '32px',
          overflow: 'clip',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '13px',
            lineHeight: '18px',
            color: 'var(--content-primary)',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
        <Icon name="caret-down" size={20} color="var(--content-primary)" />
      </div>
    </div>
  );
}
