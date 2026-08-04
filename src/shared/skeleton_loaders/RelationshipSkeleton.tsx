import React, { useCallback, useState } from "react"
import { times } from "lodash"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type RelationshipSkeletonProps = {
  numItems?: number
}

/**
 * You can update the SVGs using
 * http://danilowoz.com/create-content-loader/
 */
export const RelationshipSkeleton = ({ numItems = 3 }: RelationshipSkeletonProps) => {
  const [containerWidth, setContainerWidth] = useState(0)

  const containerRef = useCallback((node) => {
    if (node !== null) {
      setContainerWidth(node.getBoundingClientRect().width)
    }
  }, [])

  const innerMargin = 18
  const halfHeight = 80

  const relationshipItemSkeletons = times(numItems, (index) => {
    return (
      <div key={index} className="relationship-skeleton-item">
        <div className="relationship-skeleton-top">
          <ContentLoader
            backgroundColor={grey050}
            foregroundColor={grey100}
            height={halfHeight}
            speed={2}
            viewBox={`0 0 ${containerWidth} ${halfHeight}`}
            width={containerWidth}
          >
            <rect height="38" rx="3" ry="3" width="109" x={innerMargin} y="18" />
            <circle cx={containerWidth - (innerMargin + 140)} cy="36" r="18" />
            <rect
              height="38"
              rx="20"
              ry="20"
              width="81"
              x={containerWidth - (innerMargin + 81)}
              y="18"
            />
          </ContentLoader>
        </div>
        <div className="relationship-skeleton-bottom">
          <ContentLoader
            backgroundColor={grey050}
            foregroundColor={grey100}
            height={halfHeight}
            speed={2}
            viewBox={`0 0 ${containerWidth} ${halfHeight}`}
            width={containerWidth}
          >
            <rect
              height="38"
              rx="3"
              ry="3"
              width={containerWidth - innerMargin * 2}
              x={innerMargin}
              y="21"
            />
          </ContentLoader>
        </div>
      </div>
    )
  })

  return (
    <div
      className="relationship-skeleton-container"
      data-cy="relationship-skeleton-container"
      ref={containerRef}
    >
      {relationshipItemSkeletons}
    </div>
  )
}
