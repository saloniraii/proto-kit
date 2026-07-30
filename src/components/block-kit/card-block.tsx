import type { ReactNode } from 'react';
import classNames from 'classnames';
import styles from './card-block.module.css';

export interface CardBlockProps {
  children: ReactNode;
  maxWidth?: string;
  className?: string;
}

export function CardBlock({ children, maxWidth, className }: CardBlockProps) {
  return (
    <div
      className={classNames(styles.root, className)}
      style={maxWidth ? { '--card-max-width': maxWidth } as React.CSSProperties : undefined}
    >
      {children}
    </div>
  );
}
