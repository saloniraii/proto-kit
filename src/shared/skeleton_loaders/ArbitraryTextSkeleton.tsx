import React, { useState, useCallback } from "react"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export const ArbitraryTextSkeleton = ({
  height,
  widthPercentage = 1.0,
  spacer = 10,
  align = "left",
}: ArbitraryTextSkeletonProps) => {
  const [containerDimensions, setContainerDimensions] = useState({
    height: 0,
    width: 0,
  })

  const containerRef = useCallback((node) => {
    if (node !== null) {
      const { width, height } = node.getBoundingClientRect()
      setContainerDimensions({ width, height })
    }
  }, [])

  const startX =
    align === "left"
      ? 0
      : (containerDimensions.width - containerDimensions.width * widthPercentage) / 2
  return (
    <div ref={containerRef} style={{ height, marginBottom: `${spacer}px` }}>
      <ContentLoader
        backgroundColor={grey050}
        foregroundColor={grey100}
        height={containerDimensions.height}
        speed={2}
        viewBox={`0 0 ${containerDimensions.width} ${containerDimensions.height}`}
        width={containerDimensions.width}
      >
        <rect
          height={height}
          rx="0"
          ry="0"
          width={containerDimensions.width * widthPercentage}
          x={startX}
          y="0"
        />
      </ContentLoader>
    </div>
  )
}

//---------------------------------------------

export type ArbitraryTextSkeletonProps = {
  align?: "left" | "center"
  height: number
  spacer?: number
  widthPercentage?: number
}
