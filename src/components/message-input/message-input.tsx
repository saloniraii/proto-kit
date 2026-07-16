import { useState, useRef, useEffect } from 'react';
import { WysiwygContainer } from '@slack/components/texty/containers/wysiwyg-container';
import styles from './message-input.module.css';

interface MessageInputProps {
  channelName?: string;
  placeholder?: string;
  onSend?: (message: string) => void;
}

export function MessageInput({ channelName, placeholder, onSend }: MessageInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasContent = value.trim().length > 0;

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
    if (!trimmed) return;
    onSend?.(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  return (
    <div className={styles.root} data-qa="message-input">
      <WysiwygContainer hasContent={hasContent} onSubmit={send}>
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
    </div>
  );
}
