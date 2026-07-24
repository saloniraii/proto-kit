import React, { ReactNode } from "react"
import classnames from "classnames"
import { Link } from "react-router-dom"
import { CellProps } from "react-table"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./LinkCell.module.scss"

type LinkCellProps<D extends object = {}> = CellProps<D, string | null> & {
  children: ReactNode | string
  href?: string
  target?: string
  to?: string
}

export const LinkCell = memoBy(
  <D extends object = {}>({ cell, href, target, to, children, ...props }: LinkCellProps<D>) => {
    const isLargerTableFontEnabled = checkBetaFeatureFlag(
      BetaFeatureFlag["SPLIT.LARGER_TABLE_FONT_ENABLED"],
    )

    let content: ReactNode

    if (href) {
      content = (
        <a
          className={classnames(styles.link, isLargerTableFontEnabled && styles.largerFont)}
          href={href}
          target={target}
        >
          {children}
        </a>
      )
    } else if (to) {
      content = (
        <Link
          className={classnames(styles.link, isLargerTableFontEnabled && styles.largerFont)}
          to={to}
        >
          {children}
        </Link>
      )
    } else {
      content = <div>{children}</div>
    }

    return (
      <Cell {...props} cell={cell}>
        {content}
      </Cell>
    )
  },
)
