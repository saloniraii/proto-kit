import React from "react"
import faker from "@faker-js/faker"
import moment from "moment"
import { Column } from "react-table"
import { string } from "yup"
import { ChipProps } from "shared/chips/Chip"
import { Cell, ColumnHeader } from "shared/table"
import { PageInfoFooter } from "../components/footer/PageInfoFooter"

export type FakeRow = ReturnType<typeof generateRows>[number]
type FakeTextOnlyRow = ReturnType<typeof generateTextOnlyRows>[number]

export const statusesThemes: Record<string, ChipProps["theme"]> = {
  Active: "light",
  "At Risk": "warning",
  Won: "success",
  Lost: "error",
}

export const currencyOptions = [
  { label: "USD", value: "USD" },
  { label: "EUR", value: "EUR" },
  { label: "GBP", value: "GBP" },
]

export const generateRows = (n: number) =>
  new Array(n).fill(null).map(() => ({
    Id: faker.datatype.uuid(),
    Spiffer: { name: faker.name.findName(), avatarUrl: faker.internet.avatar() },
    ARR: Number(faker.finance.amount()),
    CloseDate: faker.date.recent(),
    TotalMonths: faker.datatype.number(2400),
    DealClosed: faker.datatype.boolean(),
    Status: faker.random.arrayElement(["Active", "At Risk", "Won", "Lost"]),
    AccountName: faker.company.companyName(),
    // between 1 to 15 tags
    Tags: Array(Math.ceil(Math.random() * 14 + 1)).fill(faker.random.word()),
    Currency: faker.random.arrayElement(["USD", "EUR", "GBP"]),
  }))

export const generateTextOnlyRows = (n: number, empty?: boolean) =>
  new Array(n).fill(null).map(() => ({
    Id: faker.datatype.uuid(),
    AccountName: empty ? "" : faker.company.companyName(),
    BuzzWord: empty ? "" : faker.company.bsBuzz(),
    CatchPhrase: empty ? "" : faker.company.companyName(),
    DomainName: empty ? "" : faker.internet.domainName(),
    CurrencyCode: empty ? "" : faker.finance.currencyCode(),
  }))

export const generateTextOnlyRowsFromPartials = <D extends object>(partialRows: Partial<D>[]) => {
  const fakeRows = generateTextOnlyRows(partialRows.length, true)
  return partialRows.map((partialRow, i) => ({
    ...fakeRows[i],
    ...partialRow,
  }))
}

export const columns: Column<FakeRow>[] = [
  {
    accessor: "Id",
    Cell: Cell.Text,
    disableEditing: true,
    Footer: (props) => <PageInfoFooter loaded={props.rows.length} total={100} />,
    Header: (props) => <ColumnHeader {...props}>Id</ColumnHeader>,
  },
  {
    accessor: "Spiffer",
    Cell: Cell.User,
    disableEditing: true,
    Header: (props) => <ColumnHeader {...props}>Spiffer</ColumnHeader>,
    toClipboard: (value) => value.name,
    pinned: true,
  },
  {
    accessor: "AccountName",
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>Account Name</ColumnHeader>,
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
  {
    accessor: "ARR",
    align: "right",
    Cell: Cell.Currency,
    Header: (props) => <ColumnHeader {...props}>ARR</ColumnHeader>,
    sortType: "number",
    width: 130,
  },
  {
    accessor: "CloseDate",
    align: "center",
    Header: (props) => <ColumnHeader {...props}>Close Date</ColumnHeader>,
    Cell: Cell.Date,
    sortType: "datetime",
    width: 150,
    fromClipboard: (value) => moment(value).toDate(),
    toClipboard: (value) => moment(value).format("DD MMM yyyy"),
  },
  {
    accessor: "DealClosed",
    align: "center",
    Cell: Cell.Boolean,
    Header: (props) => <ColumnHeader {...props}>Deal Closed</ColumnHeader>,
    sortType: "basic",
    width: 140,
  },
  {
    accessor: "Status",
    align: "center",
    Cell: (props) => <Cell.Chip theme={statusesThemes[props.cell.value]} {...props} />,
    disableEditing: true,
    Header: (props) => <ColumnHeader {...props}>Status</ColumnHeader>,
  },
  {
    accessor: "TotalMonths",
    align: "right",
    Header: (props) => <ColumnHeader {...props}>Months</ColumnHeader>,
    Cell: Cell.Number,
    sortType: "number",
    width: 120,
  },
  {
    accessor: "Tags",
    align: "left",
    Header: (props) => <ColumnHeader {...props}>Tags</ColumnHeader>,
    Cell: Cell.ChipList,
    width: 200,
  },
  {
    accessor: () => "Amount / MonthlyQuota",
    align: "right",
    Header: (props) => (
      <ColumnHeader.Editable
        {...props}
        defaultValue="Attainment"
        onSubmit={() => {}}
        placeholder="Field Name"
        validationSchema={string().required("Field name is required")}
      >
        Attainment
      </ColumnHeader.Editable>
    ),
    Cell: Cell.Text,
    id: "attainment",
    sortType: "number",
    width: 130,
  },
  {
    accessor: "Currency",
    Header: (props) => <ColumnHeader {...props}>Currency</ColumnHeader>,
    Cell: (props) => <Cell.Typeahead {...props} options={currencyOptions} />,
    width: 200,
  },
]

export const textOnlyColumns: Column<FakeTextOnlyRow>[] = [
  {
    accessor: "AccountName",
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>Account Name *EDIT DISABLED*</ColumnHeader>,
    disableEditing: true,
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
  {
    accessor: "BuzzWord",
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>Buzz Word</ColumnHeader>,
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
  {
    accessor: "CatchPhrase",
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>Catch Phrase</ColumnHeader>,
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
  {
    accessor: "DomainName",
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>Domain Name</ColumnHeader>,
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
  {
    accessor: "CurrencyCode",
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>Currency Code</ColumnHeader>,
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
]
