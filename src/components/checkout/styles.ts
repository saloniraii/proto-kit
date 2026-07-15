import type { CSSProperties } from 'react';

export const sectionStyle: CSSProperties = {
  padding: '24px 0',
};

export const sectionHeadingStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: 'var(--text-subtitle)',
  fontWeight: 'var(--weight-bold)',
  color: 'var(--content-primary)',
};

export const labelStyle: CSSProperties = {
  fontSize: 'var(--text-caption)',
  fontWeight: 'var(--weight-bold)',
  color: 'var(--content-primary)',
  marginBottom: '4px',
};

export const fieldStyle: CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--outline-tertiary)',
  borderRadius: '6px',
  fontFamily: 'inherit',
  fontSize: 'var(--text-base)',
  color: 'var(--content-primary)',
  backgroundColor: 'var(--base-primary)',
  boxSizing: 'border-box',
};
