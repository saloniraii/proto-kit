import React, { useState } from "react"
import { RowClickedEvent } from "ag-grid-community"
import { useDispatch } from "react-redux"
import { Button } from "design_system/Button"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { Loader } from "shared/loaders/Loader"
import { StandardModal } from "shared/modals/StandardModal"
import { SearchInput } from "shared/search/SearchInput"
import { VisuallyHidden } from "shared/visually_hidden"
import { useTranslation } from "src/i18n"
import { hideModal } from "src/redux/modal/modalActions"
import { deepMatch } from "utilities/ObjectListFilterer"
import { SelectorModalColumn, SelectorModalTable } from "./SelectorModalTable"
import styles from "./SelectorModal.module.scss"

type SelectorModalProps = {
  allowEmptyApply?: boolean
  allowRowDrag?: boolean
  columns: SelectorModalColumn[]
  loading?: boolean
  onApplyClick: (tabPreferences: string[]) => void
  rowData: any[]
  shownRowIds: string[]
  subtitle?: string
  title: string
}

export const SelectorModal = ({
  allowEmptyApply = false,
  allowRowDrag = false,
  columns,
  loading = false,
  onApplyClick,
  rowData = [],
  shownRowIds,
  subtitle,
  title,
}: SelectorModalProps) => {
  const dispatch = useDispatch()
  const { t } = useTranslation("common")
  const [selectedRowIds, setSeletedRowIds] = useState<string[]>(shownRowIds)
  const [searchTerm, setSearchTerm] = useState<string>("")

  const handleRowClick = ({ data }: RowClickedEvent) => {
    const rowId = data.tableId

    if (selectedRowIds.includes(rowId)) {
      const filteredSelectedRowIds = selectedRowIds.filter(
        (selectedRowId) => selectedRowId !== rowId,
      )
      setSeletedRowIds(filteredSelectedRowIds)
    } else {
      setSeletedRowIds([...selectedRowIds, rowId])
    }
  }

  const handleCloseClick = () => dispatch(hideModal())
  const handleApplyClick = () => {
    onApplyClick(selectedRowIds)
    dispatch(hideModal())
  }

  const filteredRowData = deepMatch(rowData, searchTerm)

  return (
    <StandardModal className={styles.selectorModal} hasExitButton={false}>
      <div className={styles.header}>
        <button className={styles.exitButton} onClick={handleCloseClick}>
          <XMarkIcon />
          <VisuallyHidden>{t("Close")}</VisuallyHidden>
        </button>
        <div className={styles.title}>{title}</div>
        <div className={styles.subtitle}>{subtitle}</div>
      </div>
      {loading ? (
        <div className={styles.loaderContainer}>
          <Loader />
        </div>
      ) : (
        <>
          <div className={styles.actionBar}>
            <SearchInput
              onChange={({ target }) => setSearchTerm(target.value)}
              size="medium"
              value={searchTerm}
            />
            <div className={styles.count}>{`${selectedRowIds.length} Selected`}</div>
            <Button
              disabled={!selectedRowIds.length}
              onClick={() => setSeletedRowIds([])}
              priority="tertiary"
            >
              {t("Clear All")}
            </Button>
          </div>
          <div className={styles.table}>
            <SelectorModalTable
              allowRowDrag={allowRowDrag}
              columns={columns}
              onRowClick={handleRowClick}
              rowData={filteredRowData}
              selectedRowIds={selectedRowIds}
            />
          </div>
          <div className={styles.buttons}>
            <Button
              className={styles.button}
              onClick={handleCloseClick}
              priority="tertiary"
              size="medium"
              tone="neutral"
            >
              {t("Cancel")}
            </Button>
            <Button
              className={styles.button}
              disabled={!selectedRowIds.length && !allowEmptyApply}
              onClick={handleApplyClick}
              priority="primary"
              size="medium"
              tone="positive"
            >
              {t("Apply")}
            </Button>
          </div>
        </>
      )}
    </StandardModal>
  )
}
