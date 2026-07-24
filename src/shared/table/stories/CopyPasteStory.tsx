import React, { ChangeEvent, useCallback, useMemo, useState } from "react"
import {
  useColumnOrder,
  useFlexLayout,
  useGlobalFilter,
  useResizeColumns,
  useSortBy,
} from "react-table"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import CircleBlockIcon from "shared/icons/basic/circle-block.svg?react"
import FlameIcon from "shared/icons/basic/flame.svg?react"
import PencilCreateIcon from "shared/icons/basic/pencil-create.svg?react"
import { Toolbar } from "shared/toolbar/Toolbar"
import { useTranslation } from "src/i18n"
import { Table } from ".."
import {
  useCellEditing,
  useCellValidation,
  useColumnAlign,
  useColumnFreeze,
  useColumnHiding,
  useColumnHighlight,
  useContextMenu,
  useIndexColumn,
  useRowDensity,
  useSelection,
} from "../plugins"
import { useSpiffTable } from "../useSpiffTable"
import { generateTextOnlyRows, generateTextOnlyRowsFromPartials, textOnlyColumns } from "./helpers"

export const CopyPasteStory = () => {
  const { t: tCommon } = useTranslation("common")
  const staticData = useMemo(() => generateTextOnlyRows(20), [])

  const [data, setData] = useState(staticData)

  const [isEditing, setIsEditing] = useState(false)

  const {
    clearEditingState,
    footerGroups,
    headerGroups,
    getTableBodyProps,
    getTableProps,
    prepareRow,
    rows,
    setGlobalFilter,
    state: { globalFilter, rowHeight },
  } = useSpiffTable(
    {
      columns: textOnlyColumns,
      data,
      disableEditing: !isEditing,
      onRowCreated: (extraRows) => {
        const hydratedExtraRows = generateTextOnlyRowsFromPartials(extraRows)

        setData((prevData) => {
          return [...prevData, ...hydratedExtraRows]
        })
      },
      disableMultiSort: true,
      getRowId: useCallback((row) => row.Id, []),
      initialState: {
        highlightedColumns: {
          Id: {
            style: {
              background: "red",
              border: "3px solid crimson",
              mixBlendMode: "multiply",
              opacity: 0.5,
            },
          },
          ARR: {
            style: {
              background: "cyan",
              borderRadius: 8,
              mixBlendMode: "multiply",
            },
          },
        },
      },
    },
    useFlexLayout,
    useContextMenu,
    useColumnAlign,
    useColumnHiding,
    useRowDensity,
    useColumnOrder,
    useColumnHighlight,
    useResizeColumns,
    useColumnFreeze,
    useGlobalFilter,
    useSortBy,
    useCellValidation,
    useSelection,
    useCellEditing,
    useIndexColumn,
  )

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => setGlobalFilter(event.target.value)
  const handleSaveEdit = () => {
    setIsEditing(false)
  }
  const handleCancelEdit = () => {
    clearEditingState()
    setIsEditing(false)
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "500px" }}>
      <Toolbar theme={isEditing ? "secondary" : "primary"}>
        <Toolbar.Title icon={FlameIcon} title="Copy + Paste" />
        <Toolbar.Search onChange={handleSearch} value={globalFilter} />
        <Toolbar.Separator />
        {!isEditing ? (
          <Toolbar.Button leadingIcon={PencilCreateIcon} onClick={() => setIsEditing(!isEditing)}>
            {tCommon("Edit")}
          </Toolbar.Button>
        ) : (
          <>
            <Toolbar.IconButton
              icon={CircleBlockIcon}
              label={tCommon("Cancel")}
              onClick={handleCancelEdit}
            />
            <Toolbar.IconButton
              icon={CheckMarkIcon}
              label={tCommon("Save")}
              onClick={handleSaveEdit}
            />
          </>
        )}
      </Toolbar>
      <Table dividers={isEditing} {...getTableProps()}>
        <Table.Header headerGroups={headerGroups} />
        <Table.Body
          prepareRow={prepareRow}
          rowHeight={rowHeight}
          rows={rows}
          {...getTableBodyProps()}
        />
        <Table.Footer groups={footerGroups} />
      </Table>
    </div>
  )
}
