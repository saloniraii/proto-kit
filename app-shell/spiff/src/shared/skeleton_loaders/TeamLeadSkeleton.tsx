import React from "react"
import ContentLoader from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

/**
 * You can update the SVGs using
 * http://danilowoz.com/create-content-loader/
 */
export const TeamLeadSkeleton = ({ dark = false }) => {
  return (
    <ContentLoader
      backgroundColor={dark ? "#e9f0f7" : grey050}
      className="team-lead-skeleton"
      foregroundColor={dark ? "#dbe0e4" : grey100}
      height={118}
      speed={2}
      width={356}
    >
      <circle cx="52" cy="52" r="32" />
      <rect height="16" rx="2" ry="2" width="100" x="100" y="20" />
      <rect height="16" rx="2" ry="2" width="100" x="100" y="41" />
      <rect height="16" rx="2" ry="2" width="50" x="100" y="62" />
      <rect height="16" rx="2" ry="2" width="160" x="100" y="83" />
    </ContentLoader>
  )
}
