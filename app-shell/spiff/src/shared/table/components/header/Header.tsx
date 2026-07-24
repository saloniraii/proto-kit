import React from "react"
import classNames from "classnames"
import { HeaderGroup as HeaderGroupType } from "react-table"
import { HeaderDragLayer } from "./HeaderDragLayer"
import { HeaderGroup } from "./HeaderGroup"
import styles from "./Header.module.scss"

type HeaderProps<D extends object = {}> = {
  className?: string
  headerGroups: Array<HeaderGroupType<D>>
}

export const Header = <D extends object = {}>({ headerGroups, className }: HeaderProps<D>) => (
  <div className={classNames(styles.header, className)}>
    {headerGroups.map((headerGroup) => (
      <HeaderGroup headerGroup={headerGroup} {...headerGroup.getHeaderGroupProps()} />
    ))}
    <HeaderDragLayer />
  </div>
)
