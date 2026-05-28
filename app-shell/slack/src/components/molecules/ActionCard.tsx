/**
 * ActionCard Molecule
 *
 * Action card for onboarding or quick actions
 */

interface ActionCardProps {
  title: string;
  description: string;
  backgroundColor?: string;
  image?: string;
  onClick?: () => void;
}

export function ActionCard({
  title,
  description,
  backgroundColor = 'var(--color-lagoon-5)',
  onClick,
}: ActionCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor,
        border: '1px solid #eaeaea',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        alignItems: 'flex-start',
        maxHeight: '246px',
        maxWidth: '180px',
        minWidth: '180px',
        overflow: 'clip',
        paddingLeft: '12px',
        paddingRight: '12px',
        paddingTop: '16px',
        paddingBottom: '16px',
        borderRadius: '12px',
        alignSelf: 'stretch',
        boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
        flexShrink: 0,
        width: '180px',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <div
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          alignItems: 'flex-start',
          minHeight: '1px',
          width: '100%',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '15px',
            lineHeight: '22px',
            maxHeight: '44px',
            minWidth: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            color: 'var(--content-primary)',
            margin: 0,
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
            height: '18px',
            color: 'var(--content-secondary)',
            width: '153px',
            margin: 0,
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
