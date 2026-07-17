import classNames from 'classnames';
import styles from './image-block.module.css';

export interface ImageBlockProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ImageBlock({ src, alt, title, className }: ImageBlockProps) {
  return (
    <figure className={classNames(styles.root, className)}>
      <img className={styles.image} src={src} alt={alt} />
      {title && <figcaption className={styles.title}>{title}</figcaption>}
    </figure>
  );
}
