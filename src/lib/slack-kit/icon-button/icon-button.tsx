import React from 'react';
import classNames from 'classnames';
import { UnstyledButton } from '@lib/slack-kit/button/index';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './icon-button.module.css';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: IconName;
  size?: 'x-small' | 'small' | 'medium' | 'large';
  backgroundStyle?: 'light' | 'dark';
  shape?: 'square' | 'circle';
  'aria-label': string;
}

const IconButtonBase = (
  {
    children,
    backgroundStyle,
    size = 'medium',
    disabled,
    icon,
    className,
    shape = 'square',
    ...rest
  }: IconButtonProps,
  ref: React.ForwardedRef<HTMLButtonElement>,
) => {
  const isAriaDisabled = rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';

  const classes = classNames(
    styles.root,
    styles[`size_${size}`],
    {
      [styles.default]: !backgroundStyle,
      [styles.light]: backgroundStyle === 'light',
      [styles.dark]: backgroundStyle === 'dark',
      [styles.circle]: shape === 'circle',
      [styles.disabled]: !!disabled || isAriaDisabled,
    },
    className,
  );

  let content = children;
  if (icon) {
    content = <SvgIcon name={icon} size="inherit" />;
  }

  return (
    <UnstyledButton
      {...rest}
      ref={ref}
      className={classes}
      disabled={disabled}
    >
      {content}
    </UnstyledButton>
  );
};

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(IconButtonBase);

export { IconButton };
export default IconButton;
