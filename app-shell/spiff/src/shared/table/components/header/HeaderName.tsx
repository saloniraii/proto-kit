import React, { useState } from "react"
import { ColumnInstance } from "react-table"
import styles from "./HeaderDragLayer.module.scss"

export const HeaderName = <D extends object = {}>({ column }: { column: ColumnInstance<D> }) => {
  const [innerText, setInnerText] = useState<string>()

  return (
    <>
      <span className={styles.hidden} ref={(ref) => setInnerText(ref?.innerText)}>
        {column.render("Header")}
      </span>
      {innerText}
    </>
  )
}
