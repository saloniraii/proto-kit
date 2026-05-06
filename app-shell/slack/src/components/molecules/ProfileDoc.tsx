interface ProfileDocProps {
  type: 'user' | 'company';
  title: string;
  fields: { label: string; value: string; isNew?: boolean }[];
  status: 'building' | 'ready';
}

export function ProfileDoc({ type, title, fields, status }: ProfileDocProps) {
  const icon = type === 'user' ? '👤' : '🏢';

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        borderRadius: '10px',
        border: '1px solid var(--outline-tertiary)',
        overflow: 'hidden',
        animation: 'fadeIn 0.35s ease-out',
      }}
    >
      <div
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          borderBottom: '1px solid var(--outline-tertiary)',
          backgroundColor: 'var(--surface-primary)',
        }}
      >
        <span style={{ fontSize: '16px' }}>{icon}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 900, fontSize: '13px', color: 'var(--content-primary)' }}>
          {title}
        </span>
        <span
          style={{
            marginLeft: 'auto',
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            padding: '2px 6px',
            borderRadius: '3px',
            backgroundColor: status === 'ready' ? 'rgba(0,122,90,0.1)' : 'var(--surface-primary)',
            color: status === 'ready' ? 'var(--color-jade-60)' : 'var(--content-tertiary)',
          }}
        >
          {status === 'ready' ? 'Ready' : 'Building...'}
        </span>
      </div>

      <div style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: '12px', lineHeight: '20px' }}>
        {fields.length === 0 ? (
          <span style={{ color: 'var(--content-tertiary)', fontStyle: 'italic' }}>Waiting for your answers...</span>
        ) : (
          fields.map((f, i) => (
            <div key={i}>
              <span style={{ color: 'var(--content-tertiary)' }}>{f.label}:</span>{' '}
              <span style={{ color: f.isNew ? 'var(--color-sunflower-60)' : 'var(--content-primary)', fontWeight: 700 }}>{f.value}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
