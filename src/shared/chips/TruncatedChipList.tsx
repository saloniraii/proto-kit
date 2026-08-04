import React, { ComponentProps, forwardRef, ReactNode, RefCallback } from "react"
import classnames from "classnames"
import { isNumber } from "lodash"
import { useCombineRefs } from "shared/hooks"
import { Chip } from "./Chip"
import { ChipList } from "./ChipList"
import { useTruncatedChipList } from "./hooks/useTruncatedChipList"
import styles from "./TruncatedChipList.module.scss"

const defaultRenderOverflow = ({ ref, overflowCount }: OverFlowRendererProps) => (
  <Chip ref={ref}>{overflowCount}+</Chip>
)

type OverFlowRendererProps = {
  overflowCount: number
  ref: RefCallback<HTMLDivElement>
  splitIndex: number
}

export type TruncatedChipListProps = ComponentProps<typeof ChipList> & {
  renderOverflow?: (props: OverFlowRendererProps) => ReactNode
}

export const TruncatedChipList = forwardRef<HTMLUListElement, TruncatedChipListProps>(
  (props, forwardedRef) => {
    const { children, className, renderOverflow = defaultRenderOverflow, ...rest } = props
    const { childrenToRender, overflowCount, plusRef, ref, splitIndex } =
      useTruncatedChipList(props)
    const combinedRef = useCombineRefs(forwardedRef, ref)
    const hasOneTagPlusOverflow = childrenToRender.length === 1 && overflowCount > 0
    return (
      <ChipList
        className={classnames(styles.truncatedChipList, className, {
          [styles.hasOneTagPlusOverflow]: hasOneTagPlusOverflow,
        })}
        ref={combinedRef}
        {...rest}
      >
        {childrenToRender}
        {isNumber(overflowCount) && isNumber(splitIndex)
          ? renderOverflow({ overflowCount, ref: plusRef, splitIndex })
          : null}
      </ChipList>
    )
  },
)
