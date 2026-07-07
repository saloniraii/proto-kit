import { memo } from 'react';
import classNames from 'classnames';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './send-button.module.css';

interface SendButtonProps {
  disabled?: boolean;
  onSend?: () => void;
  enableScheduleSendButton?: boolean;
}

export const SendButton = memo(function SendButton({
  disabled = true,
  onSend,
  enableScheduleSendButton = true,
}: SendButtonProps) {
  return (
    <div className={styles.root} data-qa="texty-send-button-wrapper">
      <button
        className={classNames(styles.sendButton, {
          [styles.sendButtonActive]: !disabled,
          [styles.sendButtonDisabled]: disabled,
        })}
        onClick={!disabled ? onSend : undefined}
        disabled={disabled}
        aria-label="Send message"
        data-qa="texty_send_button"
      >
        <div className={styles.sendButtonInner}>
          <SvgIcon name="send-filled" size="18" />
        </div>
      </button>
      {enableScheduleSendButton && (
        <button
          className={classNames(styles.scheduleButton, {
            [styles.sendButtonDisabled]: disabled,
          })}
          aria-label="Schedule for later"
          data-qa="texty_send_options_button"
          disabled={disabled}
        >
          <SvgIcon name="caret-down" size="18" />
        </button>
      )}
    </div>
  );
});
