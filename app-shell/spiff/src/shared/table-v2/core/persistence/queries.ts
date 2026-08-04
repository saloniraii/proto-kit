import { gql } from "@apollo/client"

export const TableObjectViewFieldsFragment = gql`
  fragment tableObjectViewFields on TableObjectView {
    id
    columnsSettings {
      id
      columnId
      frozen
      index
      sortDirection
      visible
      width
    }
    tableObjectId
    tableObjectType
  }
`

export const CompanyTableObjectViews = gql`
  query CompanyTableObjectViews($tableObjectId: [ID!]) {
    currentCompany {
      id
      tableObjectViews(byTableObjectId: $tableObjectId) {
        edges {
          node {
            id
            ...tableObjectViewFields
          }
        }
      }
    }
  }
  ${TableObjectViewFieldsFragment}
`

export const SaveCompanyTableObjectViews = gql`
  mutation SaveCompanyTableObjectViews(
    $columnIdsToDeleteSettings: [ID!]
    $columnsSettings: [TableObjectViewColumnSettingsInput!]!
    $tableObjectId: ID!
    $tableObjectType: String!
  ) {
    saveTableObjectViewSettings(
      input: {
        tableObjectId: $tableObjectId
        tableObjectType: $tableObjectType
        columnsSettings: $columnsSettings
        columnIdsToDeleteSettings: $columnIdsToDeleteSettings
      }
    ) {
      tableObjectView {
        id
        ...tableObjectViewFields
      }
    }
  }
  ${TableObjectViewFieldsFragment}
`
