import classNames from 'classnames';
import styles from './divider-block.module.css';

export interface DividerBlockProps {
  className?: string;
}

export function DividerBlock({ className }: DividerBlockProps) {
  return <hr className={classNames(styles.root, className)} />;
}
