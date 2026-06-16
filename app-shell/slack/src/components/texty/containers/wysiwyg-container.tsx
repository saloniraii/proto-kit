import { useState, type ReactNode } from 'react';
import { TextyFormattingBar } from '@slack/components/texty/formatting-bar/texty-formatting-bar';
import { TextyButtons } from '@slack/components/texty/texty-buttons/texty-buttons';
import { SendButton } from '@slack/components/texty/send-button';
import styles from './wysiwyg-container.module.css';

interface WysiwygContainerProps {
  children: ReactNode;
  hasContent?: boolean;
  isDisabled?: boolean;
  enableSendButton?: boolean;
  enableScheduleSendButton?: boolean;
  enableFileButton?: boolean;
  enableEmojiButton?: boolean;
  enableMentionButton?: boolean;
  enableStoryButton?: boolean;
  enableAudioButton?: boolean;
  enableComposerButton?: boolean;
  enableFormattingBar?: boolean;
  onSubmit?: () => void;
  onPlusClick?: () => void;
}

export function WysiwygContainer({
  children,
  hasContent = false,
  isDisabled = false,
  enableSendButton = true,
  enableScheduleSendButton = true,
  enableFileButton = true,
  enableEmojiButton = true,
  enableMentionButton = true,
  enableStoryButton = true,
  enableAudioButton = true,
  enableComposerButton = true,
  enableFormattingBar = true,
  onSubmit,
  onPlusClick,
}: WysiwygContainerProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      className={styles.root}
      data-qa="wysiwyg-container"
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    >
      {enableFormattingBar && (
        <div className={styles.formatting} data-qa="wysiwyg-container_formatting-enabled">
          <TextyFormattingBar
            useStickyComposer
            textyHasFocus={isFocused}
            isDisabled={isDisabled}
          />
        </div>
      )}
      {children}
      <div className={styles.footer} data-qa="wysiwyg-container_footer">
        <div className={styles.toolbarButtons} data-qa="wysiwyg-container_toolbar-buttons">
          <TextyButtons
            enableFileButton={enableFileButton}
            enableEmojiButton={enableEmojiButton}
            enableMentionButton={enableMentionButton}
            enableStoryButton={enableStoryButton}
            enableAudioButton={enableAudioButton}
            enableComposerButton={enableComposerButton}
            onPlusClick={onPlusClick}
          />
        </div>
        <div className={styles.suffix} data-qa="wysiwyg-container_suffix">
          {enableSendButton && (
            <SendButton
              disabled={!hasContent || isDisabled}
              onSend={onSubmit}
              enableScheduleSendButton={enableScheduleSendButton}
            />
          )}
        </div>
      </div>
    </div>
  );
}
