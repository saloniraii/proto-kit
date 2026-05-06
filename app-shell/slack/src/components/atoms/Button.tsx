interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', disabled = false, onClick, children }: ButtonProps) {
  const baseStyles: React.CSSProperties = {
    fontFamily: 'var(--font-sans)',
    fontWeight: 700,
    fontSize: size === 'sm' ? '12px' : '13px',
    lineHeight: '18px',
    padding: size === 'sm' ? '4px 10px' : '6px 14px',
    borderRadius: '6px',
    border: 'none',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    transition: 'all 0.12s ease',
    whiteSpace: 'nowrap',
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: 'var(--color-jade-60)',
      color: '#ffffff',
    },
    secondary: {
      backgroundColor: 'transparent',
      color: 'var(--content-primary)',
      border: '1px solid var(--outline-secondary)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--content-secondary)',
    },
  };

  return (
    <button
      style={{ ...baseStyles, ...variantStyles[variant] }}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--color-jade-70)';
        if (variant === 'secondary') e.currentTarget.style.backgroundColor = 'var(--surface-primary)';
        if (variant === 'ghost') e.currentTarget.style.color = 'var(--content-primary)';
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        if (variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--color-jade-60)';
        if (variant === 'secondary') e.currentTarget.style.backgroundColor = 'transparent';
        if (variant === 'ghost') e.currentTarget.style.color = 'var(--content-secondary)';
      }}
    >
      {children}
    </button>
  );
}
