import React, { ReactElement, ReactNode, useState } from "react"
import classNames from "classnames"
import Linkify from "linkify-react"
import { Button, ButtonProps } from "design_system/Button"
import { Flex } from "design_system/Flex"
import { IconButton } from "design_system/IconButton"
import { Color, Icon as IconType } from "shared/icons/Icon"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { Icon } from "./Icon"
import styles from "./InlineBanner.module.scss"

type MaybeButton =
  | {
      button: ReactElement<ButtonProps>
      buttonAction?: never
      buttonClassName?: never
      buttonText?: never
    }
  | {
      button?: never
      buttonAction: () => void
      buttonClassName?: string
      buttonText: string
    }
  | {
      button?: never
      buttonAction?: () => void
      buttonClassName?: string
      buttonText?: string
    }

export type InlineBannerProps = {
  bannerIcon?: IconType
  center?: Boolean
  className?: string
  dismissible?: boolean
  fullWidth?: boolean
  iconColor?: Color
  secondaryButtonAction?: () => void
  secondaryButtonText?: string
  text: ReactNode
  theme?: "designer"
  type?: "danger" | "info" | "success" | "warning"
} & MaybeButton

export const InlineBanner = ({
  bannerIcon,
  button,
  buttonAction,
  buttonClassName,
  buttonText,
  center,
  className,
  dismissible,
  fullWidth,
  iconColor,
  secondaryButtonAction,
  secondaryButtonText,
  text,
  theme,
  type,
}: InlineBannerProps) => {
  const [isDismissed, setIsDismissed] = useState(false)

  if (isDismissed) {
    return null
  }

  return (
    <div
      className={classNames(
        "inline-banner",
        styles["inline-banner"],
        theme && styles[theme],
        type && styles[type],
        className,
        {
          [styles["full-width"]]: fullWidth,
        },
      )}
      data-cy="inline-banner"
    >
      <Flex align="center" grow={1}>
        <Flex align="center" grow={1} justify={center ? "center" : undefined}>
          <Icon icon={bannerIcon} iconColor={iconColor} theme={theme} type={type} />
          <div className={styles["inline-banner-text"]} data-cy="inline-banner-text">
            <Linkify options={{ target: "_blank", rel: "noreferrer noopener" }} tagName="span">
              {text}
            </Linkify>
          </div>
        </Flex>
        {secondaryButtonAction && secondaryButtonText && (
          <Button
            className={styles["inline-banner-secondary-button"]}
            onClick={secondaryButtonAction}
            priority="secondary"
            tone="negative"
          >
            {secondaryButtonText}
          </Button>
        )}
        {button ? (
          <>
            {React.cloneElement(button, {
              priority: "secondary",
              ...button.props,
              className: classNames(styles["inline-banner-button"], button.props.className),
            })}
          </>
        ) : (
          <>
            {buttonAction && buttonText && (
              <Button
                className={classNames(styles["inline-banner-button"], buttonClassName)}
                onClick={buttonAction}
                priority="secondary"
              >
                {buttonText}
              </Button>
            )}
          </>
        )}
      </Flex>
      {dismissible ? (
        <IconButton
          aria-label="dismiss banner"
          icon={XMarkIcon}
          onClick={() => setIsDismissed(true)}
          priority="tertiary"
        />
      ) : null}
    </div>
  )
}
