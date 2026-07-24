import React, { ReactNode } from "react"
import classnames from "classnames"
import { partition } from "lodash"
import { HeaderGroup } from "react-table"
import { defaultRowHeight } from "shared/table/plugins/useRowDensity"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import { useTableContext } from "../Table"
import styles from "./Footer.module.scss"

type CustomFooter = {
  children: ReactNode
  groups?: never
}

type ColumnGroupsFooter<D extends object = {}> = {
  children?: never
  groups: Array<HeaderGroup<D>>
}

type FooterProps<D extends object = {}> = {
  cellClassName?: string
  className?: string
  height?: number
  rowClassName?: string
} & (CustomFooter | ColumnGroupsFooter<D>)

export const Footer = <D extends object = {}>({
  children,
  groups,
  height = defaultRowHeight,
  cellClassName,
  rowClassName,
  ...props
}: FooterProps<D>) => {
  const className = classnames(styles.footer, props.className)
  const columnVirtualizer = useTableContext().columnVirtualizer
  const width = columnVirtualizer?.getTotalSize() ?? undefined

  const style = { height, minHeight: height, width }

  if (groups) {
    const isLargerTableFontEnabled = checkBetaFeatureFlag(
      BetaFeatureFlag["SPLIT.LARGER_TABLE_FONT_ENABLED"],
    )

    const renderSubGroup = (
      footers: HeaderGroup<D>[],
      { width, transform }: { transform?: string; width?: number },
    ) => {
      return (
        <div
          className={classnames(styles.group, rowClassName)}
          role="rowgroup"
          style={{ width, transform }}
        >
          {footers.map((column) => (
            <div
              className={classnames(
                styles.cell,
                cellClassName,
                isLargerTableFontEnabled && styles.largerFont,
              )}
              data-cy="footer-cell"
              {...column.getFooterProps()}
            >
              {column.render("Footer")}
            </div>
          ))}
        </div>
      )
    }

    return (
      <div className={className} style={style}>
        {groups?.map((footerGroup) => {
          const visibleFooters = columnVirtualizer
            ? columnVirtualizer.getVirtualItems().map((item) => footerGroup.headers[item.index])
            : footerGroup.headers
          const [frozenFooters, footers] = partition(visibleFooters, "isFrozen")

          const { frozenHeadersWidth, nonFrozenHeadersWidth } = footerGroup.getHeaderGroupProps()
          const offsetLeft = frozenHeadersWidth ? 0 - frozenHeadersWidth : 0
          const transform = offsetLeft ? `translateX(${offsetLeft}px)` : undefined

          return (
            <div className={styles.footerGroup} {...footerGroup.getFooterGroupProps()}>
              {renderSubGroup(frozenFooters, { width: frozenHeadersWidth })}
              {renderSubGroup(footers, { width: nonFrozenHeadersWidth, transform })}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={className} style={style}>
      {children}
    </div>
  )
}
