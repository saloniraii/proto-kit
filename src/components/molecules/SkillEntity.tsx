import { Icon, type IconName } from '../atoms/Icon';

interface SkillEntityProps {
  title: string;
  creator?: string;
  category?: string;
  description: string;
  icon?: IconName;
  iconColor?: string;
  iconBgColor?: string;
  onClick?: () => void;
}

export function SkillEntity({
  title,
  creator = 'Slack CRM',
  category = 'Sales',
  description,
  icon = 'ai-skills',
  iconColor = 'var(--color-aubergine-80)',
  iconBgColor = 'var(--color-aubergine-5)',
  onClick,
}: SkillEntityProps) {
  const subtitle = `Created by ${creator}  ∙  ${category}`;

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: 'var(--color-white)',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        width: '100%',
        cursor: onClick ? 'pointer' : 'default',
      }}
      onMouseEnter={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--base-secondary)'; } : undefined}
      onMouseLeave={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--color-white)'; } : undefined}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          padding: '12px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            backgroundColor: iconBgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name={icon} size={20} color={iconColor} />
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: '1 0 0',
            minWidth: '1px',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-base)',
              lineHeight: '22px',
              color: 'var(--content-primary)',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: 'var(--text-caption)',
              lineHeight: '18px',
              color: 'var(--content-tertiary)',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {subtitle}
          </p>
        </div>
      </div>

      {/* Description */}
      <div
        style={{
          padding: '0 12px 12px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 400,
            fontSize: 'var(--text-base)',
            lineHeight: '22px',
            color: 'var(--content-primary)',
            margin: 0,
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
