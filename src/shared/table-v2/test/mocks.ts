import faker from "@faker-js/faker"
import { times } from "lodash"
import { mockTableObjectColumnSettings, mockTableObjectView } from "test/mocks"
import { TableObjectColumnSettings, TableObjectView } from "types"
import { createColumnHelper } from "../columnHelper"
import { CompanyTableObjectViews } from "../core/persistence"

export const mockTableData = (count: number = 1000) => {
  return times(count, () => ({
    active: faker.datatype.boolean(),
    address: {
      city: faker.address.city(),
      country: faker.address.country(),
    },
    age: faker.datatype.number({ min: 18, max: 70 }),
    avatar: faker.internet.avatar(),
    createdAt: faker.date.past(),
    email: faker.internet.email(),
    firstName: faker.name.firstName(),
    id: faker.datatype.uuid(),
    lastName: faker.name.lastName(),
    updatedAt: faker.date.past(),
    username: faker.internet.userName(),
  }))
}

export type Data = ReturnType<typeof mockTableData>[number]

const columnHelper = createColumnHelper<Data>()

export const mockColumns = () => {
  return [
    columnHelper.text((row) => `${row.firstName} ${row.lastName}`, { id: "name", header: "Name" }),
    columnHelper.text("email", { header: "E-mail" }),
    columnHelper.text("username", { header: "Username" }),
    columnHelper.number("age", { header: "Age" }),
    columnHelper.text("address.city", { header: "City" }),
    columnHelper.text("address.country", { header: "Country" }),
    columnHelper.boolean("active", { header: "Active" }),
    columnHelper.date("createdAt", { header: "Created At" }),
    columnHelper.datetime("updatedAt", { header: "Last Updated At" }),
  ]
}

export const mockCompanyTableObjectViews = (
  overrides?: Partial<TableObjectView>,
): CompanyTableObjectViews => {
  return {
    __typename: "Query",
    currentCompany: {
      __typename: "Company",
      id: "345",
      tableObjectViews: {
        __typename: "TableObjectViewConnection",
        edges: [
          {
            __typename: "TableObjectViewEdge",
            node: overrides ? mockTableObjectView(overrides) : null,
          },
        ],
      },
    },
  }
}

export const mockColumnSettings = (
  columnId: string,
  settings: Partial<TableObjectColumnSettings>,
) => {
  return mockTableObjectColumnSettings({
    columnId,
    frozen: false,
    index: null,
    visible: true,
    width: null,
    ...settings,
  })
}
