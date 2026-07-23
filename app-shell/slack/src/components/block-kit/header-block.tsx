import classNames from 'classnames';
import styles from './header-block.module.css';

export interface HeaderBlockProps {
  text: string;
  className?: string;
}

export function HeaderBlock({ text, className }: HeaderBlockProps) {
  return <div className={classNames(styles.root, className)}>{text}</div>;
}
