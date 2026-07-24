import React from "react"
import classNames from "classnames"
import { ColumnInstance } from "react-table"
import { Cell } from "shared/table"
import styles from "./LoadingRow.module.scss"

type LoadingRowProps<D extends object = {}> = {
  headers: Array<ColumnInstance<D>>
  index: number
  style?: React.CSSProperties
}

export const LoadingRow = <D extends object = {}>({ headers, style }: LoadingRowProps<D>) => {
  return (
    <div className={styles.loadingRow} style={style}>
      {headers.map((header) => (
        <div
          {...header.getHeaderProps(header.getAlignmentProps?.())}
          className={classNames(styles.loadingCell, header.isIndex && styles.indexCell)}
          role="cell"
        >
          <Cell.Loader />
        </div>
      ))}
    </div>
  )
}
