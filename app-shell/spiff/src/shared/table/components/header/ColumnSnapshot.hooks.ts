import { useEffect, useState } from "react"

export const useCalculatedHeight = (tableRef: HTMLElement | null) => {
  const [height, setHeight] = useState<number | string>("100%")

  useEffect(() => {
    const body = tableRef?.querySelector<HTMLElement>("[role='rowgroup']")

    if (tableRef && body) {
      const resizeObserver = new ResizeObserver(() => {
        const { top } = tableRef.getBoundingClientRect()
        const { bottom } = body.getBoundingClientRect()
        setHeight(bottom - top + tableRef.scrollTop - 1) // subtract 1px border-bottom
      })

      resizeObserver.observe(tableRef)
      resizeObserver.observe(body)

      return () => resizeObserver.disconnect()
    }
  }, [tableRef])

  return height
}
