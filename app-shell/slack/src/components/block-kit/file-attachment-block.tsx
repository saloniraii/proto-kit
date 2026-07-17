import type { FileAttachment } from './block-renderer';
import styles from './file-attachment-block.module.css';

interface FileAttachmentBlockProps {
  file: FileAttachment;
}

export function FileAttachmentBlock({ file }: FileAttachmentBlockProps) {
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <span className={styles.count}>1 file</span>
        <span className={styles.chevron}>▾</span>
      </div>
      <div className={styles.card}>
        <div className={styles.icon}>
          {file.iconSrc ? (
            <img src={file.iconSrc} alt="" className={styles.iconImg} />
          ) : (
            <span className={styles.iconFallback}>📄</span>
          )}
        </div>
        <div className={styles.info}>
          <span className={styles.title}>{file.title}</span>
          <span className={styles.subtitle}>{file.subtitle}</span>
        </div>
      </div>
    </div>
  );
}
