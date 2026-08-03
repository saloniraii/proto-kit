import { BlockKitButton } from './block-kit-button';
import styles from './email-block.module.css';

export interface EmailBlockProps {
  to: string;
  subject: string;
  body: string;
  sent?: boolean;
  onSend?: () => void;
  onEdit?: () => void;
  onSave?: () => void;
}

export function EmailBlock({ to, subject, body, sent, onSend, onEdit, onSave }: EmailBlockProps) {
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div className={styles.fieldRow}>
          <span className={styles.fieldLabel}>To</span>
          <span className={styles.fieldValue}>{to}</span>
        </div>
        <div className={styles.fieldRow}>
          <span className={styles.fieldLabel}>Subject</span>
          <span className={`${styles.fieldValue} ${styles.fieldValueBold}`}>{subject}</span>
        </div>
      </div>
      <div className={styles.body}>{body}</div>
      <div className={styles.footer}>
        {sent ? (
          <span className={styles.sentLabel}>&#x2705; Email sent to {to}</span>
        ) : (
          <>
            {onSend && <BlockKitButton label="Send email" variant="primary" onClick={onSend} />}
            {onEdit && <BlockKitButton label="Edit draft" onClick={onEdit} />}
            {onSave && <BlockKitButton label="Save for later" onClick={onSave} />}
          </>
        )}
      </div>
    </div>
  );
}
