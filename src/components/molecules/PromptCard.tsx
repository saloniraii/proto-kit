/**
 * PromptCard Molecule
 *
 * A clickable card displaying a suggested prompt with icon, title, and subtitle
 */

import { Icon, type IconName } from '../atoms/Icon';

interface PromptCardProps {
  icon: IconName;
  iconColor?: string;
  title: string;
  subtitle: string;
  onClick?: () => void;
  delay?: number;
}

export function PromptCard({ icon, iconColor = 'var(--content-primary)', title, subtitle, onClick, delay = 0 }: PromptCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        gap: '9.366px',
        alignItems: 'center',
        padding: '12px',
        backgroundColor: 'var(--surface-primary)',
        border: '0.781px solid var(--outline-tertiary)',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        animation: 'fadeIn 0.3s ease-out',
        animationDelay: `${delay}ms`,
        animationFillMode: 'backwards',
        flex: 1,
        minWidth: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)';
        e.currentTarget.style.borderColor = 'var(--outline-secondary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--surface-primary)';
        e.currentTarget.style.borderColor = 'var(--outline-tertiary)';
      }}
    >
      {/* Content */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          flex: '1 0 0',
          minWidth: '1px',
        }}
      >
        {/* Icon container */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            paddingTop: '3.903px',
            paddingBottom: '3.903px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              borderRadius: '6.244px',
            }}
          >
            <div
              style={{
                width: '15.61px',
                height: '15.61px',
                overflow: 'clip',
              }}
            >
              <Icon name={icon} size={15.61} color={iconColor} />
            </div>
          </div>
        </div>

        {/* Title */}
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '13px',
            lineHeight: '18px',
            color: 'var(--content-primary)',
            margin: 0,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minWidth: '100%',
            width: 'min-content',
          }}
        >
          {title}
        </p>

        {/* Subtitle */}
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 400,
            fontSize: '12px',
            lineHeight: '18px',
            height: '14.049px',
            color: 'var(--content-secondary)',
            margin: 0,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minWidth: '100%',
            width: 'min-content',
          }}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}
