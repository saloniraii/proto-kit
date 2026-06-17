import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';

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
  iconColor = 'rgb(var(--dt_color-plt-aubergine-80))',
  iconBgColor = 'rgb(var(--dt_color-plt-aubergine-5))',
  onClick,
}: SkillEntityProps) {
  const subtitle = `Created by ${creator}  ∙  ${category}`;

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: 'var(--dt_color-constants-white)',
        border: '1px solid var(--dt_color-otl-ter)',
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        width: '100%',
        cursor: onClick ? 'pointer' : 'default',
      }}
      onMouseEnter={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--dt_color-base-sec)'; } : undefined}
      onMouseLeave={onClick ? (e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--dt_color-constants-white)'; } : undefined}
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
            color: iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <SvgIcon name={icon} size="20" />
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
              fontFamily: 'var(--font-family-default)',
              fontWeight: 700,
              fontSize: 'var(--dt_static_type-size-base)',
              lineHeight: '22px',
              color: 'var(--dt_color-content-pry)',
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
              fontFamily: 'var(--font-family-default)',
              fontWeight: 400,
              fontSize: 'var(--dt_static_type-size-caption)',
              lineHeight: '18px',
              color: 'var(--dt_color-content-ter)',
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
            fontFamily: 'var(--font-family-default)',
            fontWeight: 400,
            fontSize: 'var(--dt_static_type-size-base)',
            lineHeight: '22px',
            color: 'var(--dt_color-content-pry)',
            margin: 0,
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
