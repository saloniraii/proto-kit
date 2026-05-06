interface RichCardProps {
  accentGradient?: string;
  children: React.ReactNode;
}

export function RichCard({ accentGradient = 'linear-gradient(135deg, var(--color-jade-60) 0%, var(--color-ocean-60) 100%)', children }: RichCardProps) {
  return (
    <div
      style={{
        marginTop: '8px',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: 'var(--color-white)',
      }}
    >
      <div style={{ height: '3px', background: accentGradient }} />
      <div style={{ padding: '12px 14px' }}>
        {children}
      </div>
    </div>
  );
}
