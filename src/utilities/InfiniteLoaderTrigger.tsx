import React, { ComponentPropsWithoutRef, useEffect, useState } from "react"
import { useIntersection } from "shared/hooks"
import { useDebouncedValue } from "shared/pagination/hooks"

const SINGLE_FRAME_IN_MS = 16

export type InfiniteLoaderTriggerProps = {
  hasNext?: boolean
  loading?: boolean
  /** Load pages on init until user can scroll */
  onLoadNext?: () => Promise<any> | void
} & ComponentPropsWithoutRef<"div">

export const InfiniteLoaderTrigger = ({
  hasNext,
  loading,
  onLoadNext = Promise.resolve,
  ...rest
}: InfiniteLoaderTriggerProps) => {
  const [endOfListNode, setEndOfListNode] = useState<HTMLDivElement | null>(null)
  const isEndOfListInViewport = useIntersection(endOfListNode, { rootMargin: "32px" })

  // Allow a slight delay to account for intersection observer's async design.
  // Otherwise its return value may be stale and cause us to overfetch
  const debouncedLoading = useDebouncedValue(loading, SINGLE_FRAME_IN_MS)

  const canLoadNext = !debouncedLoading && hasNext

  useEffect(() => {
    if (isEndOfListInViewport && canLoadNext) {
      onLoadNext()
    }
    /**
     * Explicitly do not depend on `onLoadNext`. This makes the effect resilient to that function's
     * identity changing, and it also makes the effect more accurately reflect its intent, which is
     * to only load more if the end of the list is in view, there's more to load, and we're not
     * already loading.
     */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canLoadNext, isEndOfListInViewport])

  return <div ref={setEndOfListNode} {...rest} />
}
