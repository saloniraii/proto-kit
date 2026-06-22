import { forwardRef } from 'react';
import classNames from 'classnames';
import styles from './unstyled-button.module.css';

export interface UnstyledButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  htmlType?: 'button' | 'submit' | 'reset';
}

export const UnstyledButton = forwardRef<HTMLButtonElement, UnstyledButtonProps>(
  function UnstyledButton({ className, htmlType = 'button', children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={htmlType}
        className={classNames(styles.root, className)}
        data-qa="unstyled-button"
        {...rest}
      >
        {children}
      </button>
    );
  },
);
