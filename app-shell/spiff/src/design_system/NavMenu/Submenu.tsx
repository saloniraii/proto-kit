import React from "react"
import { Link } from "react-router-dom"
import { NavOption } from "./types"
import styles from "./NavMenu.module.scss"

type SubmenuProps = {
  activeSubMenu: number | null
  index: number
  minHeight?: number | "auto"
  option: NavOption
}

export const Submenu = ({ option, activeSubMenu, index, minHeight }: SubmenuProps) => {
  if (option.subMenu && activeSubMenu === index) {
    return (
      <div className={styles.subMenu} style={{ minHeight }}>
        {option.subMenu.map((subItem, subIndex) => (
          <Link key={subIndex} className={styles.subItem} to={subItem.to}>
            {subItem.label}
          </Link>
        ))}
      </div>
    )
  }

  return null
}
