import React from "react"
import ContentLoader, { IContentLoaderProps } from "react-content-loader"

export const TabsSkeleton = (props: IContentLoaderProps) => (
  <ContentLoader speed={2} width={675} {...props}>
    <rect height="16" rx="0" ry="0" width="64" x="0" y="0" />
    <rect height="16" rx="0" ry="0" width="578" x="0" y="20" />
    <rect height="16" rx="0" ry="0" width="578" x="0" y="40" />
    <rect height="16" rx="0" ry="0" width="64" x="72" y="0" />
  </ContentLoader>
)
