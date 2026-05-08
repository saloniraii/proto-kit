import { useState } from 'react';

interface RecommendationCardProps {
  icon: string;
  title: string;
  body: string;
  buttonLabel: string;
  buttonVariant: 'primary' | 'inactive';
  onButtonClick: () => void;
}

export function RecommendationCard({
  icon,
  title,
  body,
  buttonLabel,
  buttonVariant,
  onButtonClick,
}: RecommendationCardProps) {
  const [showToast, setShowToast] = useState(false);

  function handleClick() {
    if (buttonVariant === 'inactive') {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } else {
      onButtonClick();
    }
  }

  return (
    <>
      <div
        style={{
          flex: '1 1 0',
          minWidth: '220px',
          maxWidth: '360px',
          backgroundColor: 'var(--base-primary)',
          border: '1px solid var(--outline-tertiary)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <span style={{ fontSize: '28px', lineHeight: 1 }}>{icon}</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'var(--text-base)',
              lineHeight: '22px',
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
              color: 'var(--content-secondary)',
              margin: 0,
            }}
          >
            {body}
          </p>
        </div>
        <button
          onClick={handleClick}
          style={{
            alignSelf: 'flex-start',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-caption)',
            fontWeight: 700,
            lineHeight: '18px',
            color: buttonVariant === 'primary' ? 'var(--color-white)' : 'var(--content-secondary)',
            backgroundColor: buttonVariant === 'primary' ? 'var(--color-jade-60)' : 'transparent',
            border: buttonVariant === 'primary' ? 'none' : '1px solid var(--outline-secondary)',
            borderRadius: '6px',
            padding: '6px 14px',
            cursor: 'pointer',
          }}
        >
          {buttonLabel}
        </button>
      </div>

      {showToast && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: 'var(--base-inverse-primary)',
            color: 'var(--color-white)',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-caption)',
            fontWeight: 400,
            padding: '10px 16px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            zIndex: 9999,
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          Coming soon ✨
        </div>
      )}
    </>
  );
}
