import classNames from 'classnames';
import styles from './header-block.module.css';

export interface HeaderBlockProps {
  text: string;
  level?: 1 | 2 | 3 | 4;
  className?: string;
}

export function HeaderBlock({ text, level, className }: HeaderBlockProps) {
  const Tag = level ? (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4') : 'div';
  const levelClass = level ? styles[`level${level}`] : styles.levelDefault;
  return <Tag className={classNames(styles.root, levelClass, className)}>{text}</Tag>;
}
