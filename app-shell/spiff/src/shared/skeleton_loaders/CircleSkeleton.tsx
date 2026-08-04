import React from "react"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type CircleSkeletonProps = {
  className?: string
  radius: number
}

export const CircleSkeleton = ({ className, radius }: CircleSkeletonProps) => (
  <div className={className} style={{ height: `${radius * 2}px`, width: `${radius * 2}px` }}>
    <ContentLoader
      backgroundColor={grey050}
      foregroundColor={grey100}
      height={radius * 2}
      speed={2}
      viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      width={radius * 2}
    >
      <circle cx={radius} cy={radius} r={radius} />
    </ContentLoader>
  </div>
)
