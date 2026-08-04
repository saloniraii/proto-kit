import React, { useMemo } from "react"
import { sumBy } from "lodash"
import { Column, useFlexLayout, useTable } from "react-table"
import { standardCurrency } from "utilities/standardFormatter"
import { stringToNumber } from "utilities/stringUtilities"
import { tables } from "../library"
import { AllocationHighlight } from "./AllocationHighlight"
import { addCalculationValuesToTable } from "./helpers"
import styles from "./AllocationTable.module.scss"

type AllocationTableProps = {
  amountToAllocate: string
  initialValue: string
  tableName: keyof typeof tables
}

export const AllocationTable = ({
  amountToAllocate,
  initialValue,
  tableName,
}: AllocationTableProps) => {
  const formattedAmountToAllocate = stringToNumber(amountToAllocate)
  const formattedInitialValue = stringToNumber(initialValue)

  const data = useMemo(
    () =>
      addCalculationValuesToTable(
        tables[tableName],
        formattedAmountToAllocate,
        formattedInitialValue,
      ),
    [formattedAmountToAllocate, formattedInitialValue, tableName],
  )

  const columns: Column<(typeof data)[number]>[] = useMemo(
    () => [
      { accessor: "name", Header: "Name" },
      {
        accessor: "lowerBound",
        Header: "Lower Bound",
        Cell: ({ value }: any) => <>{standardCurrency(value, { fractionDigits: 0 })}</>,
      },
      {
        accessor: "upperBound",
        Header: "Upper Bound",
        Cell: ({ value }: any) => <>{standardCurrency(value, { fractionDigits: 0 })}</>,
      },
      {
        accessor: "payoutFormula",
        Header: "Payout",
        Cell: ({ row }: any) => {
          const r = row.original
          const shouldShowFormula = !!r.amountToAllocate
          if (shouldShowFormula) {
            const lo = standardCurrency(r.lowerAllocationBound, { fractionDigits: 0 })
            const hi = standardCurrency(r.upperAllocationBound, { fractionDigits: 0 })
            return (
              <>
                <span className={styles.allocationDifference}>
                  {r.allocation === 0 ? 0 : `(${hi} - ${lo})`}
                </span>
                <span>{r.payoutFormula.replace("allocation", "")}</span>
              </>
            )
          }
          return <>{r.payoutFormula}</>
        },
      },
    ],
    [],
  )

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } = useTable(
    { columns, data },
    useFlexLayout,
  )

  return (
    <div className="allocation-table">
      <table {...getTableProps()} className={styles.allocationTable}>
        <thead>
          {headerGroups.map((hg) => {
            const { key, ...rest } = hg.getHeaderGroupProps()
            return (
              <tr key={key} {...rest}>
                {hg.headers.map((col) => {
                  const { key: ck, ...cRest } = col.getHeaderProps()
                  return (
                    <th key={ck} {...cRest}>
                      {col.render("Header")}
                    </th>
                  )
                })}
              </tr>
            )
          })}
        </thead>
        <tbody {...getTableBodyProps()}>
          {rows.map((row) => {
            prepareRow(row)
            const { key, ...rest } = row.getRowProps()
            return (
              <tr key={key} {...rest}>
                {row.cells.map((cell) => {
                  const { key: ck, ...cRest } = cell.getCellProps()
                  return (
                    <td key={ck} {...cRest}>
                      {cell.render("Cell")}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      {!!amountToAllocate && (
        <div className="payout-total">
          <span className="label">Total</span>
          <span className="value">
            {standardCurrency(sumBy(data, "payoutValue"), { fractionDigits: 0 })}
          </span>
        </div>
      )}
      <AllocationHighlight
        amountToAllocate={formattedAmountToAllocate}
        initialValue={formattedInitialValue}
        table={data}
      />
    </div>
  )
}
