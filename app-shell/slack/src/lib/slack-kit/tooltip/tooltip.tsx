import { useState, useRef, useCallback, type ReactNode, type ReactElement } from 'react';
import classNames from 'classnames';
import styles from './tooltip.module.css';

export type TooltipPosition = 'top' | 'top-right' | 'top-left' | 'bottom' | 'right' | 'left';

export interface TooltipProps {
  children: ReactElement;
  tip: ReactNode;
  position?: TooltipPosition;
  delay?: number;
  offsetY?: number;
}

export function Tooltip({
  children,
  tip,
  position = 'top',
  delay = 300,
  offsetY = 4,
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback(() => {
    timeoutRef.current = setTimeout(() => setVisible(true), delay);
  }, [delay]);

  const hide = useCallback(() => {
    clearTimeout(timeoutRef.current);
    setVisible(false);
  }, []);

  return (
    <span
      className={styles.wrapper}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {visible && tip && (
        <span
          className={classNames(styles.tip, styles[position])}
          style={{ '--tooltip-offset-y': `${offsetY}px` } as React.CSSProperties}
          role="tooltip"
        >
          {tip}
        </span>
      )}
    </span>
  );
}

export default Tooltip;
