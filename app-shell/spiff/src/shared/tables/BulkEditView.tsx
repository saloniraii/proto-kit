import React, { useEffect, useState } from "react"
import classNames from "classnames"
import { isFunction } from "lodash"
import { Button } from "design_system/Button"
import { EllipsisText } from "shared/ellipsis_text/EllipsisText"
import { useTranslation } from "src/i18n"
import styles from "./BulkEditView.module.scss"

// This component provides a light-weight view around a bulk edit table view,
// mostly providing a header

// An example hierarchy for bulk edit views looks like:
//   EditMembers: handles persistence
//     BulkEditView: adds header, etc
//       UsersEditTable: provides data and columns, search and sort
//         BulkEditTableView: provides bulk selection behavior
//           StandardInfiniteScrollTable (or StandardTableOLD): converts columns to TableHeaderColumn's
//             InfiniteScrollTable: provides infinite scroll behavior

type BulkEditViewProps = {
  children: any
  className: string
  confirmDisabled?: boolean
  confirmText: string
  exitPath: string
  hideControls?: boolean
  onConfirm?: Maybe<() => void>
  title: string
}

export const BulkEditView = ({
  children,
  className,
  confirmDisabled = false,
  confirmText,
  exitPath,
  hideControls = false,
  onConfirm,
  title,
}: BulkEditViewProps) => {
  const [disableBtn, setDisableBtn] = useState(confirmDisabled)
  const { t } = useTranslation("common")

  useEffect(() => {
    setDisableBtn(confirmDisabled)
  }, [confirmDisabled])

  const handleConfirm = () => {
    setDisableBtn(true)
    isFunction(onConfirm) && onConfirm()
  }

  // Note!
  // Providing an onClick handler on the submit button will prevent the form
  // submit event from firing in Chrome (but not Firefox). Thus, if you want to
  // provide an onClick handler, that handler should perform the work of
  // "submitting" the form.
  //   - BJ 03/23
  const submitOverrideProps = isFunction(onConfirm) ? { onClick: handleConfirm } : {}

  return (
    <div className={classNames("bulk-edit-view", className)} data-cy="bulk-edit-view">
      <header className="top-bar">
        <h3 className={styles.title}>
          <EllipsisText>{title}</EllipsisText>
        </h3>

        {!hideControls && (
          <div className={classNames("buttons", styles.button)}>
            <Button disabled={disableBtn} size="large" {...submitOverrideProps}>
              {confirmText}
            </Button>
            <Button priority="secondary" size="large" to={exitPath}>
              {t("Cancel")}
            </Button>
          </div>
        )}
      </header>

      <div className="bulk-edit-content layout-container" data-cy="bulk-edit-content">
        {children}
      </div>
    </div>
  )
}
