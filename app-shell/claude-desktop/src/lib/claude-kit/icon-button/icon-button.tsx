import type { ButtonHTMLAttributes } from 'react'
import classNames from 'classnames'
import { SvgIcon, type IconName } from '@lib/claude-kit/svg-icon/svg-icon'
import styles from './icon-button.module.css'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName
  label: string
  variant?: 'ghost' | 'solid' | 'accent'
  size?: 'sm' | 'md'
}

export function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 'md',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={classNames(
        styles.root,
        styles[variant],
        styles[size],
        className,
      )}
      {...rest}
    >
      <SvgIcon name={icon} size={size === 'sm' ? 14 : 16} />
    </button>
  )
}
