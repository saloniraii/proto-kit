import React from "react"

export const CalendarContainer = ({
  className,
  children,
}: {
  children: React.ReactNode[]
  className?: string
}) => <div className={`old-datepicker ${className}`}>{children}</div>
