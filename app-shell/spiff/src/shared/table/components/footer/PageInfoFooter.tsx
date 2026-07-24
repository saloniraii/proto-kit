import React from "react"
import { Flex } from "design_system/Flex"
import { defaultPadding } from "shared/table/plugins/useRowDensity"
import styles from "./PageInfoFooter.module.scss"

type PageInfoFooterProps = {
  loaded: number
  loading?: boolean
  padding?: number
  total: number
}

export const PageInfoFooter = ({
  loaded,
  loading,
  padding = defaultPadding,
  total,
}: PageInfoFooterProps) => {
  if (loading && !total) return null

  return (
    <Flex
      align="center"
      className={styles.pageInfo}
      data-cy="page-info-footer"
      grow={1}
      style={{ padding: `0 ${padding}px` }}
      wrap="wrap"
    >
      {`${loaded} of ${total} Shown`}
    </Flex>
  )
}
