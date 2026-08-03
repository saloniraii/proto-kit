import React from "react"
import classNames from "classnames"
import { times } from "lodash"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type ListSkeletonProps = {
  className?: string
  itemClassName?: string
  itemHeight?: number
  itemWidth?: number
  numItems?: number
}

/**
 * You can update the SVGs using
 * http://danilowoz.com/create-content-loader/
 */
export const ListSkeleton = ({
  className,
  itemClassName,
  numItems = 20,
  itemWidth = 380,
  itemHeight = 19,
}: ListSkeletonProps) => {
  const listItemSkeleton = (index: number) => (
    <ContentLoader
      key={index}
      backgroundColor={grey050}
      className={classNames("list-skeleton", itemClassName)}
      foregroundColor={grey100}
      height={52}
      speed={1}
      width={400}
    >
      <rect height={itemHeight} rx="4" ry="4" width={itemWidth} x="11" y="15" />
    </ContentLoader>
  )

  return (
    <div className={classNames("list-skeleton-container", className)} data-testid="list-skeleton">
      {times(numItems, listItemSkeleton)}
    </div>
  )
}
