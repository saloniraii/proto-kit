import React from "react"
import classNames from "classnames"
import ChevronLeftIcon from "shared/icons/arrows/chevron-left.svg?react"
import ChevronRightIcon from "shared/icons/arrows/chevron-right.svg?react"
import styles from "./PaginationNav.module.scss"

export type PaginationNavProps = {
  alwaysShow?: boolean
  className?: string
  endIndex: number
  onNextClick: () => void
  onPreviousClick: () => void
  short?: boolean
  startIndex: number
  totalCount: number
}

export const PaginationNav = ({
  alwaysShow,
  className,
  endIndex,
  onNextClick,
  onPreviousClick,
  short,
  startIndex,
  totalCount,
}: PaginationNavProps) => {
  const showingStart = Math.max(1, startIndex + 1) // zero based index and stop at 1
  const showingEnd = Math.min(endIndex, totalCount) // stop at total count
  const isFirstPage = showingStart === 1
  const isLastPage = showingEnd === totalCount

  // Rendering an empty div if there are no pages to keep the header space correct
  if (isFirstPage && isLastPage && !alwaysShow) return <div className={styles["pagination-nav"]} />

  return (
    <div className={classNames(styles["pagination-nav"], className)}>
      <div className={styles["pagination-nav-count"]} data-cy="pagination-nav-count">
        {!short && "Showing"} {showingStart}-{showingEnd} of {totalCount}
      </div>
      <div className={styles["pagination-nav-arrows"]}>
        <button
          className={styles["pagination-nav-arrow"]}
          disabled={isFirstPage}
          onClick={onPreviousClick}
        >
          <ChevronLeftIcon size="small" />
        </button>
        <button
          className={styles["pagination-nav-arrow"]}
          disabled={isLastPage}
          onClick={onNextClick}
        >
          <ChevronRightIcon size="small" />
        </button>
      </div>
    </div>
  )
}
