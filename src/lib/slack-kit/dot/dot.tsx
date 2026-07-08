import classNames from 'classnames';
import styles from './dot.module.css';

export interface DotProps {
  position?: 'top-right' | 'inline';
  className?: string;
}

export function Dot({ position = 'inline', className }: DotProps) {
  return (
    <div
      className={classNames(
        styles.dot,
        { [styles.topRight]: position === 'top-right' },
        className,
      )}
      data-qa="dot"
    />
  );
}
