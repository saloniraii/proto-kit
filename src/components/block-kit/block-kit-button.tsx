import classNames from 'classnames';
import { UnstyledButton } from '@lib/slack-kit/button/unstyled-button';
import styles from './block-kit-button.module.css';

export interface BlockKitButtonProps {
  label: string;
  variant?: 'default' | 'primary' | 'danger';
  state?: 'enabled' | 'pressed' | 'inactive';
  onClick?: () => void;
}

export function BlockKitButton({
  label,
  variant = 'default',
  state = 'enabled',
  onClick,
}: BlockKitButtonProps) {
  return (
    <UnstyledButton
      className={classNames(styles.root, styles[variant], {
        [styles.inactive]: state === 'inactive',
        [styles.pressed]: state === 'pressed',
      })}
      disabled={state !== 'enabled'}
      onClick={onClick}
    >
      {label}
    </UnstyledButton>
  );
}
