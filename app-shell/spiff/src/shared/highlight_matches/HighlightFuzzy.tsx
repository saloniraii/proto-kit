import React, { useMemo } from "react"
import classnames from "classnames"
import DOMPurify from "dompurify"
import fuzzyHighlight from "fuzzysearch-highlight"
import { HighlightProps } from "./types"
import classes from "./HighlightMatches.module.scss"

/**
 * Highlight fuzzy matches by wrapping them with <strong>
 */
export const HighlightFuzzy = ({ className, string, searchTerm }: HighlightProps) => {
  const highlightedHTML = useMemo(() => fuzzyHighlight(searchTerm, string), [searchTerm, string])
  const safeHTML = useMemo(() => DOMPurify.sanitize(highlightedHTML ?? ""), [highlightedHTML])

  if (!string || !searchTerm) return <>{string}</>
  if (!highlightedHTML) return <>{string}</>

  // Avoid XSS

  return (
    <span
      className={classnames(className, classes.component)}
      // We literally *just* sanitized this with DOMPurify, smh
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: safeHTML }}
    />
  )
}
