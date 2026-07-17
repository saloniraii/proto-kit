import { useState, useRef, useEffect, type DragEvent } from 'react';
import { WysiwygContainer } from '@slack/components/texty/containers/wysiwyg-container';
import styles from './message-input.module.css';

interface MessageInputProps {
  channelName?: string;
  placeholder?: string;
  onSend?: (message: string) => void;
}

interface Attachment {
  id: string;
  name: string;
  size: number;
}

export function MessageInput({ channelName, placeholder, onSend }: MessageInputProps) {
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragDepthRef = useRef(0);
  const hasContent = value.trim().length > 0 || attachments.length > 0;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function send() {
    const trimmed = value.trim();
    if (!trimmed && attachments.length === 0) return;
    const attachmentPart = attachments.length
      ? attachments.map((a) => `📎 ${a.name}`).join(' ')
      : '';
    const message = [trimmed, attachmentPart].filter(Boolean).join(' — ');
    onSend?.(message);
    setValue('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const next: Attachment[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      next.push({ id: `${f.name}-${f.size}-${i}-${next.length}`, name: f.name, size: f.size });
    }
    setAttachments((prev) => [...prev, ...next]);
  }

  function handleDragEnter(e: DragEvent<HTMLDivElement>) {
    if (!hasFilePayload(e)) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDragOver(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    if (!hasFilePayload(e)) return;
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragOver(false);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    if (!hasFilePayload(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    if (!hasFilePayload(e)) return;
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDragOver(false);
    addFiles(e.dataTransfer.files);
  }

  function removeAttachment(id: string) {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div
      className={`${styles.root}${isDragOver ? ` ${styles.rootDragOver}` : ''}`}
      data-qa="message-input"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <WysiwygContainer hasContent={hasContent} onSubmit={send}>
        {attachments.length > 0 && (
          <div className={styles.attachments}>
            {attachments.map((a) => (
              <div key={a.id} className={styles.attachmentChip}>
                <span className={styles.attachmentIcon} aria-hidden="true">📎</span>
                <span className={styles.attachmentName}>{a.name}</span>
                <span className={styles.attachmentSize}>{formatSize(a.size)}</span>
                <button
                  type="button"
                  className={styles.attachmentRemove}
                  aria-label={`Remove ${a.name}`}
                  onClick={() => removeAttachment(a.id)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        <div className={styles.inputArea}>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || `Message #${channelName}`}
            rows={1}
            className={styles.textarea}
            data-qa="message_input"
          />
        </div>
      </WysiwygContainer>
      {isDragOver && (
        <div className={styles.dropOverlay} aria-hidden="true">
          <div className={styles.dropOverlayInner}>
            <div className={styles.dropOverlayIcon}>📎</div>
            <div className={styles.dropOverlayText}>Drop files to attach</div>
          </div>
        </div>
      )}
    </div>
  );
}

function hasFilePayload(e: DragEvent<HTMLDivElement>): boolean {
  const types = e.dataTransfer?.types;
  if (!types) return false;
  for (let i = 0; i < types.length; i++) {
    if (types[i] === 'Files') return true;
  }
  return false;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
