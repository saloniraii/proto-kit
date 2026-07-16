import { memo } from 'react';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './texty-buttons.module.css';

interface TextyButtonsProps {
  enableEmojiButton?: boolean;
  enableMentionButton?: boolean;
  enableFileButton?: boolean;
  enableStoryButton?: boolean;
  enableAudioButton?: boolean;
  enableComposerButton?: boolean;
  enableDividerForShortcutsButton?: boolean;
  onPlusClick?: () => void;
  onComposerClick?: () => void;
}

export const TextyButtons = memo(function TextyButtons({
  enableEmojiButton = true,
  enableMentionButton = true,
  enableFileButton = true,
  enableStoryButton = true,
  enableAudioButton = true,
  enableComposerButton = true,
  enableDividerForShortcutsButton = true,
  onPlusClick,
  onComposerClick,
}: TextyButtonsProps) {
  return (
    <div className={styles.root} data-qa="texty-buttons">
      {enableFileButton && (
        <button
          className={styles.plusButton}
          onClick={onPlusClick}
          aria-label="Attach"
          data-qa="composer-plus-button"
        >
          <div className={styles.plusButtonBg} />
          <div className={styles.plusButtonIcon}>
            <SvgIcon name="plus" size="16" />
          </div>
        </button>
      )}

      {enableComposerButton && (
        <button className={styles.actionIcon} aria-label="Formatting" onClick={onComposerClick}>
          <SvgIcon name="text" size="18" />
        </button>
      )}
      {enableEmojiButton && (
        <button className={styles.actionIcon} aria-label="Emoji">
          <SvgIcon name="emoji" size="18" />
        </button>
      )}
      {enableMentionButton && (
        <button className={styles.actionIcon} aria-label="Mention">
          <SvgIcon name="mentions" size="18" />
        </button>
      )}

      {(enableStoryButton || enableAudioButton) && <div className={styles.divider} />}

      {enableStoryButton && (
        <button className={styles.actionIcon} aria-label="Record video clip">
          <SvgIcon name="video" size="18" />
        </button>
      )}
      {enableAudioButton && (
        <button className={styles.actionIcon} aria-label="Record audio clip">
          <SvgIcon name="microphone" size="18" />
        </button>
      )}

      {enableDividerForShortcutsButton && <div className={styles.divider} />}

      <button className={styles.actionIcon} aria-label="Shortcuts">
        <SvgIcon name="edit" size="18" />
      </button>
    </div>
  );
});
