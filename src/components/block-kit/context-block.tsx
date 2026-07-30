import type { ReactNode } from 'react';
import classNames from 'classnames';
import styles from './context-block.module.css';

export interface ContextBlockProps {
  elements: ReactNode[];
  className?: string;
}

export function ContextBlock({ elements, className }: ContextBlockProps) {
  return (
    <div className={classNames(styles.root, className)}>
      {elements.map((el, i) => (
        <span key={i} className={styles.element}>
          {el}
        </span>
      ))}
    </div>
  );
}
