import { Dispatch, SetStateAction, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { Row, SortingRule } from "react-table"
import {
  defaultHeaderHeight,
  defaultPadding,
  defaultRowHeight,
  UseRowDensityState,
} from "shared/table/plugins/useRowDensity"
import { removeAllSelectedRows, setSelectedRows } from "src/redux/table/tableActions"
import { SortType } from "types"
import { CONDENSED_ROW_HEIGHT, CONDENSED_ROW_PADDING } from "./const"
import { convertSortByToSort } from "./helpers"

export const useSortState = (
  initialState: SortType[],
): [SortType[], Dispatch<SetStateAction<SortType[]>>] => {
  const [sort, setSort] = useState<SortType[]>(initialState)

  return [sort, setSort]
}

type UseSortEffectProps = {
  setSort: Dispatch<SetStateAction<SortType[]>>
  sortBy: SortingRule<any>[]
}

export const useSortEffect = ({ sortBy, setSort }: UseSortEffectProps) => {
  useEffect(() => {
    if (sortBy.length) {
      const sort = convertSortByToSort(sortBy)
      setSort(sort)
    } else {
      setSort([])
    }
  }, [setSort, sortBy])
}

export const useRowSelectEffect = (selectedFlatRows: Row<any>[]) => {
  const dispatch = useDispatch()

  useEffect(() => {
    const selectedRows = selectedFlatRows.map((selectedFlatRow) => selectedFlatRow.original)

    dispatch(setSelectedRows(selectedRows))

    return () => {
      dispatch(removeAllSelectedRows())
    }
  }, [dispatch, selectedFlatRows])
}

export const useRowDensityEffect = ({
  highDensity,
  setRowDensity,
}: {
  highDensity: boolean
  setRowDensity: (density: Partial<UseRowDensityState>) => void
}) => {
  useEffect(() => {
    if (highDensity) {
      setRowDensity({
        padding: CONDENSED_ROW_PADDING,
        rowHeight: CONDENSED_ROW_HEIGHT,
        headerHeight: CONDENSED_ROW_HEIGHT,
      })
    } else {
      setRowDensity({
        padding: defaultPadding,
        rowHeight: defaultRowHeight,
        headerHeight: defaultHeaderHeight,
      })
    }
  }, [highDensity, setRowDensity])
}
