import React, { ReactNode } from "react"
import classNames from "classnames"
import { EllipsisText } from "shared/ellipsis_text/EllipsisText"

type ReactSelectOptionWithTooltipProps = {
  children: ReactNode
  cx: any
  innerProps: any
  innerRef: React.Ref<any>
  isDisabled: boolean
  isFocused: boolean
  isSelected: boolean
}

export const ReactSelectOptionWithTooltip =
  (
    useSmallMenu: boolean,
    useMediumMenu: boolean,
    useTooltipPortal?: boolean,
    useVirtualizedList?: boolean,
    optionClassName?: string,
  ) =>
  ({
    children,
    cx,
    isDisabled,
    isFocused,
    isSelected,
    innerRef,
    innerProps,
  }: ReactSelectOptionWithTooltipProps) => {
    return (
      <div
        className={cx(
          {
            option: true,
            "option--is-disabled": isDisabled,
            "option--is-focused": isFocused,
            "option--is-selected": isSelected,
          },
          classNames(
            optionClassName,
            useSmallMenu ? "small" : useMediumMenu ? "medium" : undefined,
          ),
        )}
        ref={innerRef}
        {...innerProps}
      >
        <EllipsisText checkOnMount={useVirtualizedList} usePortal={useTooltipPortal}>
          {children}
        </EllipsisText>
      </div>
    )
  }
