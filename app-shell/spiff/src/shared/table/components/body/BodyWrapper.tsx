import React, { ReactNode } from "react"
import classnames from "classnames"
import { BodyProps } from "./Body"
import styles from "./Body.module.scss"

type BodyWrapperProps = Pick<BodyProps, "className" | "role" | "style"> & {
  children: ReactNode
  innerHeight: number
  innerWidth: Maybe<number>
}

export const BodyWrapper = ({
  children,
  className,
  innerHeight,
  innerWidth,
  role,
  style,
}: BodyWrapperProps) => (
  <div
    className={classnames("table-body", styles.body, className)}
    data-cy="table-body"
    role={role}
    style={style}
  >
    <div
      className={styles.list}
      style={{ height: innerHeight, width: innerWidth ?? "100%", position: "relative" }}
    >
      {children}
    </div>
  </div>
)
