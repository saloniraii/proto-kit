import React from "react"
import classNames from "classnames"
import ChevronLeftIcon from "shared/icons/arrows/chevron-left.svg?react"
import ChevronRightIcon from "shared/icons/arrows/chevron-right.svg?react"
import { useTranslation } from "src/i18n"
import { PaginationPageInfo } from "types"
import { ClickHandlerProps } from "./ServerPaginationNav.types"
import styles from "./PaginationNav.module.scss"

type ServerPaginationNavProps = {
  className?: string
  connection: {
    edges?: Maybe<Maybe<any>[]>
    pageInfo: PaginationPageInfo
    totalCount: number
  }
  onNextClick: (props: ClickHandlerProps) => void
  onPreviousClick: (props: ClickHandlerProps) => void
  pageCount?: number
}

export const ServerPaginationNav = ({
  className,
  connection,
  pageCount = 30,
  onNextClick,
  onPreviousClick,
}: ServerPaginationNavProps) => {
  const { edges, pageInfo, totalCount } = connection || {}
  const { t } = useTranslation("scenes", { keyPrefix: "tickets" })

  if (!edges || !pageInfo || !totalCount) {
    return <div className={styles["pagination-nav"]} />
  }

  const { endCursor, hasNextPage, hasPreviousPage, rangeEnd, rangeStart, startCursor } = pageInfo

  return (
    <div className={classNames(styles["pagination-nav"], className)}>
      <div className={styles["pagination-nav-count"]}>
        {t("Showing {{rangeStart}} - {{rangeEnd}} of {{total}}", {
          rangeStart,
          rangeEnd,
          total: totalCount,
        })}
      </div>
      <div className={styles["pagination-nav-arrows"]}>
        <button
          className={styles["pagination-nav-arrow"]}
          disabled={!hasPreviousPage}
          onClick={() => startCursor && onPreviousClick({ startCursor, pageCount })}
        >
          <ChevronLeftIcon size="small" />
        </button>
        <button
          className={styles["pagination-nav-arrow"]}
          disabled={!hasNextPage}
          onClick={() => endCursor && onNextClick({ endCursor, pageCount })}
        >
          <ChevronRightIcon size="small" />
        </button>
      </div>
    </div>
  )
}
