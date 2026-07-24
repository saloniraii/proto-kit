import React, { ReactNode } from "react"
import { Options } from "react-select"
import { FixedSizeList as VirtualizedList } from "react-window"
import { OptionTypeBase } from "./ReactSelect.const.types"

type Props<T extends OptionTypeBase> = {
  children: ReactNode
  getValue: () => Options<T>
  maxHeight: number
  optionHeight: number
  options: Options<T>
}

export const VirtualizedMenuList = <T extends OptionTypeBase>({
  children,
  getValue,
  maxHeight,
  optionHeight,
  options,
}: Props<T>) => {
  if (!Array.isArray(children)) return <>{children}</>

  const [value] = getValue()
  const initialOffset = options.indexOf(value) * optionHeight

  const contentHeight = children.length * optionHeight
  const isContentLargerThanMaxHeight = contentHeight > maxHeight

  const listHeight = isContentLargerThanMaxHeight ? maxHeight : contentHeight
  return (
    <VirtualizedList
      height={listHeight}
      initialScrollOffset={initialOffset}
      itemCount={children.length}
      itemSize={optionHeight}
      width="100%"
    >
      {({ index, style }) => <div style={style}>{children[index]}</div>}
    </VirtualizedList>
  )
}
