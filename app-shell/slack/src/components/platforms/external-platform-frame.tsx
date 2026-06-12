import styles from './external-platform-frame.module.css';

interface ExternalPlatformFrameProps {
  src: string;
  title: string;
}

export function ExternalPlatformFrame({ src, title }: ExternalPlatformFrameProps) {
  return (
    <div className={styles.root}>
      <iframe
        src={src}
        title={title}
        className={styles.frame}
        loading="eager"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
