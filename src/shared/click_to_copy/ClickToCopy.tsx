import React from "react"
import classNames from "classnames"
import { IconButton } from "design_system/IconButton"
import { useCopyToClipboard } from "shared/hooks"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import CopyIcon from "shared/icons/basic/copy.svg?react"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"
import styles from "./ClickToCopy.module.scss"

type ClickToCopyProps = {
  className: string
  text: string
}

export const ClickToCopy = ({ text, className }: ClickToCopyProps) => {
  const { t: tCommon } = useTranslation("common")

  const [isCopied, copy] = useCopyToClipboard()

  const handleCopy = () => copy(text)

  return (
    <button className={classNames(className, styles.clickToCopy)} onClick={handleCopy}>
      <div className={styles.text}>{text}</div>
      {isCopied ? (
        <Tooltip tip={tCommon("Copied!")}>
          <IconButton
            aria-label={tCommon("Copied!")}
            icon={CheckMarkIcon}
            priority="primary"
            size="small"
            tone="positive"
          />
        </Tooltip>
      ) : (
        <IconButton
          aria-label={tCommon("Copy")}
          className={classNames(styles.copyIcon)}
          icon={CopyIcon}
          onClick={handleCopy}
          priority="primary"
          size="small"
          tone="positive"
        />
      )}
    </button>
  )
}
