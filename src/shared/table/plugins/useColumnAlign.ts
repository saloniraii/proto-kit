import {
  ColumnInstance,
  defaultColumn,
  Hooks,
  makePropGetter,
  Meta,
  Row,
  TableInstance,
  TableKeyedProps,
  useGetLatest,
} from "react-table"

export type UseColumnAlignColumnOptions = Partial<{
  align: "left" | "center" | "right"
}>

interface TableAlignmentProps {}

export interface UseColumnAlignColumnProps {
  getAlignmentProps: (props?: Partial<TableAlignmentProps>) => TableAlignmentProps
}

export interface UseColumnAlignCellProps {
  getAlignmentProps: (props?: Partial<TableAlignmentProps>) => TableAlignmentProps
}

defaultColumn.align = "left"

export const useColumnAlign = <D extends object>(hooks: Hooks<D>) => {
  hooks.getAlignmentProps = [defaultGetAlignmentProps]
  hooks.useInstance.push(useInstance)
  hooks.prepareRow.push(prepareRow)
}

useColumnAlign.pluginName = "useColumnAlign"

const defaultGetAlignmentProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { column }: { column: ColumnInstance<D> },
) => [
  props,
  {
    style: {
      justifyContent: column.align,
      textAlign: column.align,
    },
  },
]

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { flatHeaders, getHooks } = instance

  const getInstance = useGetLatest(instance)

  flatHeaders.forEach((column) => {
    column.getAlignmentProps = makePropGetter(getHooks().getAlignmentProps, {
      instance: getInstance(),
      column,
    })
  })
}

function prepareRow<D extends object>(row: Row<D>, { instance }: Meta<D>) {
  const { getHooks } = instance

  row.allCells.forEach((cell) => {
    cell.getAlignmentProps = makePropGetter(getHooks().getAlignmentProps, {
      instance,
      column: cell.column,
    })
  })
}
