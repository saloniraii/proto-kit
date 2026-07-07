import { memo, useState, type ReactNode } from 'react';
import classNames from 'classnames';
import styles from './background.module.css';

interface MessageBackgroundProps {
  children: ReactNode;
  className?: string;
  highlight?: boolean;
}

export const MessageBackground = memo(function MessageBackground({
  children,
  className,
  highlight = false,
}: MessageBackgroundProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={classNames(styles.root, className, {
        [styles.hovered]: hovered,
        [styles.highlight]: highlight,
      })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-qa="message_kit_background"
    >
      {children}
    </div>
  );
});
