import React from "react"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { ToggleItemType, ToggleList, ToggleListProps } from "shared/toggle-list"
import { Toolbar } from "shared/toolbar/Toolbar"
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
          <div className={styles.buttons}>
            <Toolbar.IconButton
              className={styles.cancelButton}
              icon={XMarkIcon}
              label={tCommon("Cancel")}
              onClick={onCancel}
              size="x-small"
            />
            <Toolbar.IconButton
              icon={CheckMarkIcon}
              label={tCommon("Save")}
              onClick={onSubmit}
              size="x-small"
              theme="secondary"
            />
          </div>
        )}
      </header>
      <ToggleList {...props} />
    </section>
  )
}
