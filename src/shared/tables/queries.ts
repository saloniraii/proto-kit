import { gql } from "@apollo/client"

export const CompanyTeamsWithManagersQuery = gql`
  query CompanyTeamsWithManagersQuery {
    currentUser {
      id
      company {
        id
        teams(sort: [{ column: "name", direction: ASC }]) {
          edges {
            node {
              id
              name
              teamManagers {
                id
                user {
                  id
                  name
                }
              }
            }
          }
        }
      }
    }
  }
`
