import React from "react"
import classnames from "classnames"
import { times } from "lodash"
import { ColumnInstance } from "react-table"
import { useTranslation } from "src/i18n"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import styles from "./EmptyStateRowList.module.scss"

const MINIMUM_ROW_COUNT = 3

type EmptyStateRowListProps<D extends object = {}> = {
  headers: Array<ColumnInstance<D>>
  rowCount: number
  rowHeight: number
}

export const EmptyStateRowList = <D extends object = {}>({
  headers,
  rowCount,
  rowHeight,
}: EmptyStateRowListProps<D>) => {
  const isLargerTableFontEnabled = checkBetaFeatureFlag(
    BetaFeatureFlag["SPLIT.LARGER_TABLE_FONT_ENABLED"],
  )
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  // Display at least 3 rows for No Records stamp to properly display
  const displayedRowCount = Math.max(rowCount, MINIMUM_ROW_COUNT)

  return (
    <div className={styles.emptyRowList}>
      <div className={styles.emptyMessage} data-cy="table-empty-state-message">
        <span>{t("No records found")}</span>
      </div>
      {times(displayedRowCount, (index) => (
        <div key={`empty-row-${index}`} className={styles.emptyRow} style={{ height: rowHeight }}>
          {headers.map((header) => (
            <div
              className={classnames(
                styles.cell,
                isLargerTableFontEnabled && styles.largerFont,
                header.isIndex && styles.indexCell,
              )}
              {...header.getHeaderProps(header.getAlignmentProps?.())}
            >
              {header.isIndex && index + 1}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
