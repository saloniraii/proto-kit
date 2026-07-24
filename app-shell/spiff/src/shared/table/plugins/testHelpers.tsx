import React, { ReactNode } from "react"
import faker from "@faker-js/faker"
import { Column, TableInstance } from "react-table"
import { RowCell } from "../components/body/RowCell"
// eslint-disable-next-line import/no-extraneous-dependencies

export const buildFakeUser = () => ({
  id: faker.datatype.uuid(),
  age: faker.datatype.number({ min: 10, max: 70 }),
  avatar: faker.internet.avatar(),
  email: faker.internet.email(),
  firstName: faker.name.firstName(),
  lastName: faker.name.lastName(),
  username: faker.internet.userName(),
  active: faker.datatype.boolean(),
  private: faker.datatype.boolean(),
})

export const buildFakeUserWithIndex = (index: number) => ({
  index,
  id: faker.datatype.uuid(),
  age: faker.datatype.number({ min: 10, max: 70 }),
  avatar: faker.internet.avatar(),
  email: faker.internet.email(),
  firstName: faker.name.firstName(),
  lastName: faker.name.lastName(),
  username: faker.internet.userName(),
})

export const buildFakeUserWithNestedValue = () => ({
  company: {
    title: faker.name.jobTitle(),
  },
  ...buildFakeUser(),
})

export type FakeUser = ReturnType<typeof buildFakeUser>

export type FakeUserWithCompanyTitle = ReturnType<typeof buildFakeUserWithNestedValue>

export const columns: Column<FakeUser>[] = [
  { Header: "Username", accessor: "username", align: "center" },
  { Header: "Email", accessor: "email", disableEditing: true },
  { Header: "First Name", accessor: "firstName" },
  { Header: "Last Name", accessor: "lastName" },
  { Header: "Age", accessor: "age", align: "right" },
]

export const TestTable = ({
  footer,
  header,
  instance,
}: {
  footer?: ReactNode
  header?: ReactNode
  instance: TableInstance<any>
}) => {
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    registerScrollElement,
    registerTableRef,
    rows,
    prepareRow,
  } = instance

  return (
    <table
      {...getTableProps()}
      ref={(node) => {
        registerScrollElement(node)
        registerTableRef(node)
      }}
    >
      <thead>
        {header ||
          headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                <th {...column.getHeaderProps()} {...column.getAlignmentProps?.()}>
                  {column.render("Header")}
                </th>
              ))}
            </tr>
          ))}
      </thead>
      <tbody {...getTableBodyProps({ style: { overflow: "auto" } })}>
        {rows.map((row) => {
          prepareRow(row)
          return (
            <tr {...row.getRowProps()}>
              {row.cells.map((cell) => {
                return (
                  <RowCell
                    as="td"
                    cell={cell}
                    {...cell.getCellProps()}
                    {...cell.getAlignmentProps?.()}
                  />
                )
              })}
            </tr>
          )
        })}
      </tbody>
      {footer}
    </table>
  )
}
