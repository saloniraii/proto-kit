import { memo } from 'react';
import classNames from 'classnames';
import styles from './channel-close-button.module.css';

interface ChannelCloseButtonProps {
  visible: boolean;
  onClose: () => void;
}

export const ChannelCloseButton = memo(function ChannelCloseButton({
  visible,
  onClose,
}: ChannelCloseButtonProps) {
  return (
    <button
      className={classNames(styles.root, { [styles.visible]: visible })}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      aria-label="Close conversation"
      data-qa="channel-close-button"
    >
      ×
    </button>
  );
});
