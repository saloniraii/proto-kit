import React from "react"
import ContentLoader, { IContentLoaderProps } from "react-content-loader"
import { grey100, grey050 } from "styles/variables"

export type VersionsSkeletonProps = IContentLoaderProps

export const VersionsSkeleton = (props: VersionsSkeletonProps) => (
  <ContentLoader
    backgroundColor={grey050}
    foregroundColor={grey100}
    height={350}
    speed={2}
    viewBox="0 0 250 350"
    width={250}
    {...props}
  >
    <rect height="45" rx="0" ry="0" width="205" x="25" y="24" />
    <rect height="45" rx="0" ry="0" width="205" x="25" y="81" />
    <rect height="45" rx="0" ry="0" width="205" x="25" y="138" />
    <rect height="45" rx="0" ry="0" width="205" x="25" y="195" />
    <rect height="45" rx="0" ry="0" width="205" x="25" y="252" />
    <rect height="45" rx="0" ry="0" width="205" x="25" y="309" />
    <rect height="290" rx="0" ry="0" width="2" x="14" y="45" />
    <circle cx="15" cy="45" r="4" />
    <circle cx="15" cy="104" r="4" />
    <circle cx="15" cy="162" r="4" />
    <circle cx="15" cy="218" r="4" />
    <circle cx="15" cy="275" r="4" />
    <circle cx="15" cy="332" r="4" />
  </ContentLoader>
)
