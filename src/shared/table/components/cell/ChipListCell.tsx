import React from "react"
import { CellProps } from "react-table"
import { Chip } from "shared/chips/Chip"
import { TruncatedChipList } from "shared/chips/TruncatedChipList"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./ChipListCell.module.scss"

type ChipListCellProps<D extends object = {}> = CellProps<D, string[]>

const EMPTY_LIST: string[] = []

export const ChipListCell = memoBy(
  <D extends object = {}>(props: ChipListCellProps<D> & { tooltipId?: string }) => {
    const value = props.value ?? EMPTY_LIST
    return (
      <Cell {...props}>
        <TruncatedChipList
          renderOverflow={({ overflowCount, splitIndex }) => (
            <OldTooltip
              align="left"
              id={props.tooltipId || value.toString()}
              multiline={false}
              place="bottom"
              tip={value.slice(splitIndex).map((tag, idx) => (
                <div key={`${tag}-${idx}`} className={styles.listItem}>
                  {tag}
                </div>
              ))}
              tipClass={styles.tooltip}
              usePortal
            >
              <Chip className={styles.chip}>{overflowCount}+</Chip>
            </OldTooltip>
          )}
          style={{ width: "100%" }}
        >
          {value.map((tag, idx) => (
            <Chip key={`${tag}-${idx}`} className={styles.chip}>
              {tag}
            </Chip>
          ))}
        </TruncatedChipList>
      </Cell>
    )
  },
)
