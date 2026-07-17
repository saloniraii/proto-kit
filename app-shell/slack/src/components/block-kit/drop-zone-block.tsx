import classNames from 'classnames';
import styles from './drop-zone-block.module.css';

export interface DropZoneBlockProps {
  label: string;
  className?: string;
}

export function DropZoneBlock({ label, className }: DropZoneBlockProps) {
  return <div className={classNames(styles.root, className)}>{label}</div>;
}
