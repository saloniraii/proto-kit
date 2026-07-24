import React, { useEffect, useState } from "react"
import styles from "./Table.module.scss"

export const TablePortal = ({ tableRef }: { tableRef: HTMLElement | null }) => {
  const [width, setWidth] = useState<number | string>("100%")

  useEffect(() => {
    const body = tableRef?.querySelector<HTMLElement>("[role='rowgroup']")
    if (body) {
      const resizeObserver = new ResizeObserver(() => setWidth(body.clientWidth))

      resizeObserver.observe(body)

      return () => resizeObserver.disconnect()
    }
  }, [tableRef])

  return (
    <>
      <div className={styles.portal} data-portal="layer-1" style={{ width }} />
      <div className={styles.portal} data-portal="layer-2" style={{ width }} />
    </>
  )
}
