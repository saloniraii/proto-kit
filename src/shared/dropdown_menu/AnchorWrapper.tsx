import React, { ReactNode } from "react"
import { Link, LinkProps } from "react-router-dom"
import styles from "./DropdownItem.module.scss"

type AnchorWrapperProps = {
  children: ReactNode
  download?: boolean | string
  href?: string
  target?: string
  to?: LinkProps["to"]
}

export const AnchorWrapper = ({ children, download, href, target, to }: AnchorWrapperProps) => {
  if (to) {
    return (
      <Link className={styles.wrapper} download={download} target={target} to={to}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a className={styles.wrapper} download={download} href={href} target={target}>
        {children}
      </a>
    )
  }

  return <>{children}</>
}
