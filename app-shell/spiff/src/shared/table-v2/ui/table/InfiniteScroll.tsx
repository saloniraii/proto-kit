import React from "react"
import { InfiniteLoaderTrigger } from "utilities/InfiniteLoaderTrigger"
import { useTableInstance } from "./TableInstanceContext"
import styles from "./InfiniteScroll.module.scss"

export const InfiniteScroll = ({ loading }: { loading?: boolean }) => {
  const table = useTableInstance()

  return (
    <InfiniteLoaderTrigger
      className={styles.infiniteLoaderTrigger}
      hasNext={table.options.hasMore}
      loading={loading}
      onLoadNext={table.options.loadMore}
    />
  )
}
