export function TypingIndicator() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', height: '20px' }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--content-tertiary)',
            animation: 'typingBlink 1.4s infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </span>
  );
}
