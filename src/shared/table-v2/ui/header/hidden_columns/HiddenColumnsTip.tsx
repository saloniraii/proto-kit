import React from "react"
import { Flex } from "design_system/Flex"
import { IconButton } from "design_system/IconButton"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { ToggleItemType, ToggleList, ToggleListProps } from "shared/toggle-list"
import { useTranslation } from "src/i18n"
import styles from "./HiddenColumnsTip.module.scss"

type HiddenColumnsTipProps = ToggleListProps & {
  onCancel: () => void
  onSubmit: () => void
  onToggle: (item: ToggleItemType) => void
  showControls: boolean
}

export const HiddenColumnsTip = ({
  showControls,
  onCancel,
  onSubmit,
  ...props
}: HiddenColumnsTipProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })
  const { t: tCommon } = useTranslation("common")

  return (
    <section>
      <header className={styles.header}>
        <h3 className={styles.title}>{t("Hidden Columns")}</h3>

        {showControls && (
          <Flex gap={4}>
            <IconButton
              aria-label={tCommon("Cancel")}
              icon={XMarkIcon}
              onClick={onCancel}
              priority="secondary"
              size="small"
              tone="neutral"
            />
            <IconButton
              aria-label={tCommon("Save")}
              icon={CheckMarkIcon}
              onClick={onSubmit}
              priority="primary"
              size="small"
              tone="positive"
            />
          </Flex>
        )}
      </header>
      <ToggleList isSingleSelect searchable={false} {...props} />
    </section>
  )
}
