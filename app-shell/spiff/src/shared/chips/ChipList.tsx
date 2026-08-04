import React, { forwardRef } from "react"
import classnames from "classnames"
import styles from "./ChipList.module.scss"

type ChipListProps = React.HTMLAttributes<HTMLUListElement>

export const ChipList = forwardRef<HTMLUListElement, ChipListProps>(
  ({ children, className, ...rest }, forwardedRef) => {
    if (!React.Children.count(children)) return null

    return (
      <ul className={classnames(styles.chipList, className)} ref={forwardedRef} {...rest}>
        {React.Children.map(children, (child) => (
          <li>{child}</li>
        ))}
      </ul>
    )
  },
)
