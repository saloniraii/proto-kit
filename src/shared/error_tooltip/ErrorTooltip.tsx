import React from "react"
import classNames from "classnames"
import { Button } from "design_system/Button"
import { useCopyToClipboard } from "shared/hooks"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import CopyIcon from "shared/icons/basic/copy.svg?react"
import AlertCircleIcon from "shared/icons/notifications/alert-circle.svg?react"
import { Tooltip, TooltipProps } from "shared/tooltip"
import { useTranslation } from "src/i18n"
import styles from "./ErrorTooltip.module.scss"

type ErrorTooltipProps = Omit<TooltipProps, "tip" | "trigger"> & {
  errors: string | string[]
  title?: string
}

export const ErrorTooltip = ({
  children,
  errors,
  tipClassName,
  title,
  ...props
}: ErrorTooltipProps) => {
  return (
    <Tooltip
      align="start"
      delayDuration={500}
      disabled={errors.length === 0}
      side="right"
      theme="light"
      tip={
        <>
          <Header errors={errors} title={title} />
          <Errors errors={errors} />
        </>
      }
      tipClassName={classNames(styles.tip, tipClassName)}
      {...props}
    >
      {children}
    </Tooltip>
  )
}

const Header = ({ errors, title }: Pick<ErrorTooltipProps, "errors" | "title">) => {
  const { t } = useTranslation("shared", { keyPrefix: "error_tooltip" })
  const { t: tCommon } = useTranslation("common")

  const [isCopied, copy] = useCopyToClipboard(2000)

  return (
    <div className={styles.header}>
      <AlertCircleIcon color="conch600" size="small" />
      {title || t("Error Details")}
      <Button
        disabled={isCopied}
        onClick={() => copy(Array.isArray(errors) ? errors.join("\n") : errors)}
        priority="secondary"
        size="small"
        tone="neutral"
        trailingIcon={isCopied ? CheckMarkIcon : CopyIcon}
      >
        {isCopied ? tCommon("Copied!") : tCommon("Copy")}
      </Button>
    </div>
  )
}

const Errors = (props: Pick<ErrorTooltipProps, "errors">) => {
  const errors = Array.isArray(props.errors) ? props.errors : [props.errors]
  return (
    <ul className={styles.errors}>
      {errors.map((error, index) => (
        <li key={index}>{error}</li>
      ))}
    </ul>
  )
}
