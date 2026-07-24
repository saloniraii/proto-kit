import React from "react"
import classNames from "classnames"
import { CalendarContainer } from "react-datepicker"
import styles from "./DateField2.module.scss"

type CustomCalendarContainerProps = {
  children: React.ReactNode[]
  className?: string
}

export const CustomCalendarContainer = ({ className, children }: CustomCalendarContainerProps) => {
  const compact = className?.includes("compact")

  return (
    <div className={classNames(styles.dateFieldContainer, { [styles.compact]: compact })}>
      <CalendarContainer className={`${className}`}>{children}</CalendarContainer>
    </div>
  )
}
