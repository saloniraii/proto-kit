import React, { forwardRef } from "react"
import classnames from "classnames"
import { PureSearchInputV2 } from "./PureSearchInputV2"
import { PureSearchInputV2Props } from "./types"

/**
 * Styled search field. Provides a ref to the text `input` beneath and
 * takes all props that could normally be passed to an input field.
 */

export interface SearchInputV2Props extends PureSearchInputV2Props {}

export const SearchInputV2 = forwardRef<HTMLInputElement, SearchInputV2Props>((props, ref) => {
  const { className, ...rest } = props

  return <PureSearchInputV2 {...rest} className={classnames(className, "expanded")} ref={ref} />
})
