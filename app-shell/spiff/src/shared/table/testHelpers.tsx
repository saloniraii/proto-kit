/* eslint-disable import/no-extraneous-dependencies */
import React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { chunk } from "lodash"
import { Accessor, Column } from "react-table"
import { TestTable } from "./TestTable"

export const setupTableViewport = (width = 1024, height = 768) => {
  window.HTMLElement.prototype.getBoundingClientRect = () =>
    ({
      bottom: height,
      height,
      left: 0,
      right: width,
      top: 0,
      width,
    }) as DOMRect
}

/**
 * Returns all table header elements
 */
export const getAllTableHeaders = () => [...Array.from(screen.getAllByRole("columnheader"))]

/**
 * Returns all table header element text
 */
export const getAllTableHeaderText = () =>
  screen.getAllByRole("columnheader").map((e) => e.textContent)

/**
 * Returns all table cell elements grouped by row
 * @param skipIndex skips index cell for every row _(defaults to true)_
 */
export const getTableCellsByRow = (skipIndex: boolean = true) => {
  const columnCount = getAllTableHeaders().length
  const rows = chunk(screen.getAllByRole("cell"), columnCount)

  return skipIndex ? rows.map((row) => row.slice(1)) : rows
}

/**
 * Changes the cell value by double-clicking and typing followed by Enter
 * @param cell the cell element to be edited
 * @param value the value that should be entered in the cell
 */
export const fireCellValueChange = (cell: HTMLElement, value: string) => {
  userEvent.dblClick(cell)

  const input = screen.getByRole("textbox")
  userEvent.clear(input)
  userEvent.type(input, `${value}{Enter}`)
}

export const checkColumnAccessors = ({
  columns,
  expectedValues,
}: {
  columns: Column<any>[]
  expectedValues: string[]
}) => {
  describe("column accessors", () => {
    const columnAccessors = columns
      .filter((column) => typeof column.accessor === "string")
      .map((column) => column.accessor)

    it("should have the correct count of column accessors", () => {
      expect(columnAccessors.length).toEqual(expectedValues.length)
    })

    expectedValues.forEach((value) => {
      it(`should include a column with an accessor of ${value}`, () => {
        expect(columnAccessors.includes(value)).toBe(true)
      })
    })
  })
}

export const checkColumnAccessorFns = ({
  columns,
  expectedValues,
}: {
  columns: Column<any>[]
  expectedValues: Accessor<any>[]
}) => {
  describe("column accessor functions", () => {
    const columnAccessors = columns
      .filter((column) => typeof column.accessor === "function")
      .map((column) => column.accessor)

    it("should have the correct count of column accessor functions", () => {
      expect(columnAccessors.length).toEqual(expectedValues.length)
    })

    expectedValues.forEach((value) => {
      it(`should include a column with an accessor function of ${value}`, () => {
        expect(columnAccessors.includes(value)).toEqual(true)
      })
    })
  })
}

export const checkColumnHeaderLabels = ({
  columns,
  expectedValues,
}: {
  columns: Column<any>[]
  expectedValues: string[]
}) => {
  describe("check header labels", () => {
    expectedValues.forEach((value) => {
      it(`should include a column header with the label of ${value}`, () => {
        render(<TestTable columns={columns} />)
        expect(screen.getByText(value)).toBeInTheDocument()
      })
    })
  })
}

export const checkColumnIds = ({
  columns,
  expectedValues,
}: {
  columns: Column<any>[]
  expectedValues: string[]
}) => {
  describe("column ids", () => {
    const columnIds = columns.map((column) => column.id)

    it("should have the correct count of column ids", () => {
      expect(columnIds.length).toEqual(expectedValues.length)
    })

    expectedValues.forEach((value) => {
      it(`should include a column with an id of ${value}`, () => {
        expect(columnIds.includes(value)).toBe(true)
      })
    })
  })
}

export const checkColumnBooleanAttributes = ({
  columns,
  booleanAttribute,
  expectedValues,
}: {
  booleanAttribute: string
  columns: Column<any>[]
  expectedValues: string[]
}) => {
  const describeName = `column ${booleanAttribute}`

  // eslint-disable-next-line jest/valid-describe
  describe(describeName, () => {
    const columnsIds = columns
      .filter((column) => column[booleanAttribute as keyof typeof column])
      .map((column) => column.id)

    it(`should have the correct count of columns with the ${booleanAttribute} set to true`, () => {
      expect(columnsIds.length).toEqual(expectedValues.length)
    })

    expectedValues.forEach((value) => {
      it(`should have the ${booleanAttribute} attribute for the ${value} column set to true`, () => {
        expect(columnsIds.includes(value)).toBe(true)
      })
    })
  })
}

export const checkDisabledSoryByColumns = ({
  columns,
  expectedValues,
}: {
  columns: Column<any>[]
  expectedValues: string[]
}) => {
  describe("disabled sortBy columns", () => {
    const columnSortDisabled = columns
      .filter((column) => column.disableSortBy)
      .map((column) => column.id)

    expectedValues.forEach((value) => {
      it(`should have the sortBy disabled for the ${value} column`, () => {
        expect(columnSortDisabled.includes(value)).toBe(true)
      })
    })
  })
}

export const checkColumnWidths = ({
  columns,
  expectedValues,
}: {
  columns: Column<any>[]
  expectedValues: number[]
}) => {
  describe("column widths", () => {
    const columnWidths = columns.filter((column) => !!column.width).map((column) => column.width)

    it("should include the correct column widths", () => {
      expect(columnWidths).toEqual(expectedValues)
    })
  })
}
