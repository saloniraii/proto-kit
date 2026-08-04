import React from "react"
import { times } from "lodash"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type TableSkeletonProps = {
  dark?: boolean
  numItems?: number
  showAvatar?: boolean
  showHeader?: boolean
  thinRows?: boolean
}

/**
 * You can update the SVGs using
 * http://danilowoz.com/create-content-loader/
 */
export const TableSkeleton = ({
  showHeader = false,
  showAvatar = true,
  numItems = 9,
  dark = false,
  thinRows = false,
}: TableSkeletonProps) => {
  const headerSkeleton = (
    <ContentLoader
      backgroundColor={dark ? "#e9f0f7" : grey050}
      foregroundColor={dark ? "#dbe0e4" : grey100}
      height={thinRows ? 30 : 40}
      speed={2}
      width={1100}
    >
      <rect height="22" rx="5" ry="5" width="113" x="33" y="10" />
      <rect height="22" rx="5" ry="5" width="113" x="185" y="10" />
      <rect height="22" rx="5" ry="5" width="113" x="337" y="10" />
      <rect height="22" rx="5" ry="5" width="113" x="493" y="10" />
      <rect height="22" rx="5" ry="5" width="113" x="655" y="10" />
      <rect height="22" rx="5" ry="5" width="113" x="813" y="10" />
      <rect height="22" rx="5" ry="5" width="113" x="963" y="10" />
    </ContentLoader>
  )

  const tableRowSkeleton = (index: number) => (
    <ContentLoader
      key={index}
      backgroundColor="#f4faff"
      foregroundColor="#EBF1F5"
      height={thinRows ? 40 : 60}
      speed={2}
      style={{ opacity: Number(3 / index).toFixed(1) }}
      width={1100}
    >
      {showAvatar ? <circle cx="49" cy="39" r="20" /> : null}
      <rect
        height="15"
        rx="3"
        ry="3"
        width={showAvatar ? 200 : 250}
        x={showAvatar ? 107 : 29}
        y="30"
      />
      <rect height="15" rx="0" ry="0" width="157" x="357" y="30" />
      <rect height="15" rx="0" ry="0" width="179" x="787" y="30" />
      <rect height="15" rx="0" ry="0" width="84" x="985" y="30" />
      <rect height="15" rx="0" ry="0" width="109" x="661" y="30" />
    </ContentLoader>
  )

  const tableRowSkeletons = times(numItems, tableRowSkeleton)

  return (
    <div className="table-skeleton" data-testid="table-skeleton">
      {showHeader ? headerSkeleton : null}
      {tableRowSkeletons}
    </div>
  )
}
