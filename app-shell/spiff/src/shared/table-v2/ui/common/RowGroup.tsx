import React, { ComponentProps, forwardRef } from "react"

type RowGroupProps = ComponentProps<"div">

export const RowGroup = forwardRef<HTMLDivElement, RowGroupProps>((props: RowGroupProps, ref) => {
  return <div ref={ref} role="rowgroup" {...props} />
})
