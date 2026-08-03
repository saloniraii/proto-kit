import { gql } from "@apollo/client"
import { mcfeelyGql } from "utilities/mcfeely/tags"

export const GetNotificationsForDropdownQuery = mcfeelyGql/* GraphQL */ `
  query GetNotificationsQueryForDropdown($userId: ID!) {
    notifications(userId: $userId) {
      id
      body
      insertedAt
      isRead
      relatedObjectId
      type
      userId
    }
  }
`
export const CompanyTicketSettingsStatusQuery = gql`
  query CompanyTicketSettingsStatusQuery {
    currentUser {
      company {
        companyTicketSettings {
          status
        }
      }
    }
  }
`

export const SyncAndUpdate = gql`
  mutation SyncAndUpdateMutation {
    quickSync
  }
`
