import React, { ReactNode, useEffect } from "react"
import { CellProps } from "react-table"
import { ReactSelect } from "shared/form_fields/ReactSelect"
import { Option } from "shared/form_fields/ReactSelect.const.types"
import { findOptionByValue } from "shared/form_fields/helpers"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./TypeaheadCell.module.scss"

type TypeaheadCellProps<D extends object, V extends Maybe<string>> = CellProps<D, V> & {
  className?: string
  options: Option[]
  renderValue?: (value: V) => ReactNode
}

export const TypeaheadCell = memoBy(
  <D extends object, V extends Maybe<string>>({
    cell,
    className,
    options,
    renderValue,
    ...props
  }: TypeaheadCellProps<D, V>) => {
    const [menuIsOpen, setMenuIsOpen] = React.useState(true)

    useEffect(() => {
      setMenuIsOpen(cell.isEditing)
    }, [cell.isEditing])

    const cancelEdit = () => {
      setMenuIsOpen(false)
      cell.onCancelEditing()
      cell.focus?.()
    }

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      cell.onValueChange(e.target.value)
      setMenuIsOpen(false)
      cell.focus?.()
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape") {
        e.nativeEvent.stopImmediatePropagation()
        cancelEdit()
      }
    }

    const handleBlur = () => {
      cancelEdit()
    }

    return (
      <Cell {...props} cell={cell}>
        {cell.isEditing && options.length > 0 ? (
          // These handlers catch events that bubble up from the select
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions
          <div
            className={styles.typeaheadCell}
            onClick={() => setMenuIsOpen(true)}
            onKeyDown={handleKeyDown}
          >
            <ReactSelect
              autoFocus
              menuIsOpen={menuIsOpen}
              name="mum-select"
              onBlur={handleBlur}
              onChange={handleChange}
              options={options}
              shouldScrollIntoView={false}
              usePortal
              value={findOptionByValue(options, cell.value)}
            />
          </div>
        ) : renderValue ? (
          renderValue(cell.value)
        ) : (
          cell.value ?? ""
        )}
      </Cell>
    )
  },
)
