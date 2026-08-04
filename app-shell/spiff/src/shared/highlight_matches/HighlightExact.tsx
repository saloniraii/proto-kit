import React from "react"
import { ReplaceString } from "shared/replace_string/ReplaceString"
import { HighlightProps } from "./types"
import classes from "./HighlightMatches.module.scss"

/**
 * Highlight exact matches by wrapping them with <strong>
 */
export const HighlightExact = ({ searchTerm, string }: HighlightProps) => {
  return (
    <span className={classes.component}>
      <ReplaceString
        match={searchTerm}
        renderMatch={(match) => <strong>{match}</strong>}
        str={string}
      />
    </span>
  )
}
