import { BlockRenderer, type MessageBlock, BlockKitButton } from '@slack/components/block-kit';
import styles from './modal.module.css';

export interface ModalProps {
  title: string;
  blocks: MessageBlock[];
  submitLabel?: string;
  closeLabel?: string;
  onSubmit?: () => void;
  onClose: () => void;
}

export function Modal({
  title,
  blocks,
  submitLabel = 'Submit',
  closeLabel = 'Cancel',
  onSubmit,
  onClose,
}: ModalProps) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.container} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className={styles.body}>
          <BlockRenderer blocks={blocks} />
        </div>
        <div className={styles.footer}>
          <BlockKitButton label={closeLabel} onClick={onClose} />
          {onSubmit && <BlockKitButton label={submitLabel} variant="primary" onClick={onSubmit} />}
        </div>
      </div>
    </div>
  );
}
