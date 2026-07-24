import React, { ReactNode } from "react"
import { useLocation } from "react-router-dom"

interface NavTextProps {
  children: ReactNode
  excludePaths?: string | RegExp
  matchingPaths: string | RegExp
}

// This component adds an `active` class to the `.nav-text` container when the
// current url matches matchingPaths (like NavLink), but contains static text.
export const NavText = ({ children, matchingPaths, excludePaths }: NavTextProps) => {
  const { pathname } = useLocation()
  const includesNecessaryPaths = matchingPaths ? pathname.match(matchingPaths) : true
  const excludesNecessaryPaths = excludePaths ? !pathname.match(excludePaths) : true

  const active = includesNecessaryPaths && excludesNecessaryPaths

  const activeClass = active ? "active" : ""

  return <span className={`nav-text ${activeClass}`}>{children}</span>
}
