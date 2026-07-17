import type { ReactNode } from 'react';
import classNames from 'classnames';
import styles from './rich-text-block.module.css';

export interface RichTextBlockProps {
  children: ReactNode;
  className?: string;
}

export function RichTextBlock({ children, className }: RichTextBlockProps) {
  return <div className={classNames(styles.root, className)}>{children}</div>;
}
