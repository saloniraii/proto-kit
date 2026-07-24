import React from "react"
import { ColumnInstance, FooterProps } from "react-table"
import { Flex } from "design_system/Flex"
import { useTranslation } from "src/i18n"
import styles from "./SelectedPageInfoFooter.module.scss"

type SelectedPageInfoFooterProps<D extends object = {}> = FooterProps<D> & {
  column?: ColumnInstance<D>
  total?: number
}

export const SelectedPageInfoFooter = <D extends object = {}>({
  column,
  getSelectedFlatRows,
  recordTotal,
  useTableSelector,
}: SelectedPageInfoFooterProps<D>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const selectedCells = useTableSelector((state) => state.selectedCells)
  const selectedCellTotal = selectedCells.length
  const selectedRowTotal = getSelectedFlatRows().length

  const rowContent = selectedRowTotal != 0 && ` ${t("Selected Records")}: ${selectedRowTotal}`
  const cellContent = selectedCellTotal != 0 && ` ${t("Selected Cells")}: ${selectedCellTotal}`
  const selectedContent = selectedRowTotal > 0 ? rowContent : cellContent

  return (
    <Flex
      align="center"
      grow={1}
      wrap="wrap"
      {...column?.getAlignmentProps?.()}
      style={{ position: "relative", zIndex: 99 }}
    >
      <div className={styles.container}>
        <span>
          {t("Total Records")}: {recordTotal || 0}
        </span>
        {selectedContent && (
          <>
            <span className={styles.divider}>|</span>
            <span>{selectedContent}</span>
          </>
        )}
      </div>
    </Flex>
  )
}
