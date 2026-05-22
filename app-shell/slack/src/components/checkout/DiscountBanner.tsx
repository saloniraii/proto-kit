export function DiscountBanner() {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-aubergine-80)',
        color: '#fff',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 24px',
        fontSize: 'var(--text-base)',
        fontWeight: 'var(--weight-bold)',
      }}
    >
      <span aria-hidden style={{ fontSize: '20px' }}>🎉</span>
      <span>You'll get 50% off for 3 months of Slack Pro after your trial.</span>
    </div>
  );
}
