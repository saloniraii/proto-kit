import React from "react"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type MetricCardSkeletonProps = {
  height?: number
  width?: number
}

const bars = [24, 80, 60, 120, 90, 30, 50, 20]
const barWidth = 12
const barPadding = 20
const chartWidth = bars.length * barWidth + (bars.length - 1) * barPadding

export const MetricCardSkeleton = ({ height = 300, width = 368 }: MetricCardSkeletonProps) => {
  const center = width / 2
  const chartOffset = center - chartWidth / 2

  return (
    <ContentLoader
      backgroundColor={grey050}
      className="metric-card-skeleton"
      foregroundColor={grey100}
      height={height}
      speed={2}
      style={{ height, width }}
      width={width}
    >
      {bars.map((height, index) => (
        <rect
          key={index}
          height={height}
          rx={barWidth / 2}
          ry={barWidth / 2}
          width={barWidth}
          x={chartOffset + index * (barWidth + barPadding)}
          y={180 - height}
        />
      ))}
      <rect height="12" rx="0" ry="0" width="260" x={center - 260 / 2} y="210" />
      <rect height="8" rx="0" ry="0" width="150" x={center - 150 / 2} y="240" />
    </ContentLoader>
  )
}
