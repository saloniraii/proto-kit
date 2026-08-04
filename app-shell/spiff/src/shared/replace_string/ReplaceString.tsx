import React, { ReactNode } from "react"
import { escapeRegExp } from "lodash"

type ReplaceStringProps = {
  match: string | RegExp
  renderMatch: (str: string, index: number) => ReactNode
  renderText?: (str: string, index: number) => ReactNode
  str: string
}

/**
 * A simple way to do string replacement with React components
 * @param str The string you would like to do replacement on
 * @param match The string or RegExp you would like to replace within str
 * @param matchReplacer The replacer function to run for each match
 * @param textReplacer The replacer function to run for each non-match (optional)
 * @returns array of React components
 */
export const ReplaceString = ({
  str,
  match,
  renderMatch,
  renderText = (str: string) => str, // defaults to plain text
}: ReplaceStringProps) => {
  const regex = match instanceof RegExp ? match : new RegExp(`(${escapeRegExp(match)})`, "gi")

  return (
    <>
      {str.split(regex).map((str, i) => {
        const odd = i % 2 !== 0
        const index = odd ? (i - 1) / 2 : i / 2 // use zero-based index
        return odd ? renderMatch(str, index) : renderText(str, index)
      })}
    </>
  )
}
