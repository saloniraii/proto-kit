import React from "react"
import { times } from "lodash"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type SyncableRecordDetailSkeletonProps = {
  numItems?: number
}

/**
 * You can update the SVGs using
 * http://danilowoz.com/create-content-loader/
 */
export const SyncableRecordDetailSkeleton = ({
  numItems = 20,
}: SyncableRecordDetailSkeletonProps) => {
  const syncableRecordDetailItemSkeleton = (index: number) => (
    <ContentLoader
      key={index}
      backgroundColor={grey050}
      className="list-skeleton"
      foregroundColor={grey100}
      height={90}
      speed={1}
      width={350}
    >
      <rect height="11" rx="2" ry="2" width="140" x="2" y="8" />
      <rect height="11" rx="2" ry="2" width="94" x="2" y="38" />
      <rect height="11" rx="2" ry="2" width="129" x="2" y="68" />

      <rect height="11" rx="2" ry="2" width="104" x="234" y="10" />
      <rect height="11" rx="2" ry="2" width="86" x="234" y="40" />
    </ContentLoader>
  )

  const syncableRecordDetailsItemSkeletons = times(numItems, (index) =>
    syncableRecordDetailItemSkeleton(index),
  )

  return <div className="list-skeleton-container">{syncableRecordDetailsItemSkeletons}</div>
}
