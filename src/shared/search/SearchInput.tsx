import React, { forwardRef } from "react"
import classnames from "classnames"
import { CollapsibleSearchInput } from "./CollapsibleSearchInput"
import { PureSearchInput } from "./PureSearchInput"
import { PureSearchInputProps } from "./types"

/**
 * Styled search field that collapses by default. Provides a ref to the text `input` beneath and
 * takes all props that could normally be passed to an input field.
 */

export interface SearchInputProps extends PureSearchInputProps {
  collapsible?: boolean
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>((props, ref) => {
  const { className, collapsible = true, ...rest } = props
  if (collapsible) {
    return <CollapsibleSearchInput {...rest} className={className} ref={ref} />
  }

  return <PureSearchInput {...rest} className={classnames(className, "expanded")} ref={ref} />
})
