import * as Types from '../../../types/graphql.generated';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type CompanyTeamsWithManagersQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type CompanyTeamsWithManagersQuery = { __typename: 'Query', currentUser: { __typename: 'User', id: string, company: { __typename: 'Company', id: string, teams?: { __typename: 'TeamConnection', edges?: Array<{ __typename: 'TeamEdge', node?: { __typename: 'Team', id: string, name: string, teamManagers: Array<{ __typename: 'TeamManager', id: string, user: { __typename: 'User', id: string, name: string } }> } | null } | null> | null } | null } } };


export const CompanyTeamsWithManagersQueryDocument = gql`
    query CompanyTeamsWithManagersQuery {
  currentUser {
    id
    company {
      id
      teams(sort: [{column: "name", direction: ASC}]) {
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
    `;

/**
 * __useCompanyTeamsWithManagersQuery__
 *
 * To run a query within a React component, call `useCompanyTeamsWithManagersQuery` and pass it any options that fit your needs.
 * When your component renders, `useCompanyTeamsWithManagersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCompanyTeamsWithManagersQuery({
 *   variables: {
 *   },
 * });
 */
export function useCompanyTeamsWithManagersQuery(baseOptions?: Apollo.QueryHookOptions<CompanyTeamsWithManagersQuery, CompanyTeamsWithManagersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CompanyTeamsWithManagersQuery, CompanyTeamsWithManagersQueryVariables>(CompanyTeamsWithManagersQueryDocument, options);
      }
export function useCompanyTeamsWithManagersQueryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CompanyTeamsWithManagersQuery, CompanyTeamsWithManagersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CompanyTeamsWithManagersQuery, CompanyTeamsWithManagersQueryVariables>(CompanyTeamsWithManagersQueryDocument, options);
        }
export type CompanyTeamsWithManagersQueryHookResult = ReturnType<typeof useCompanyTeamsWithManagersQuery>;
export type CompanyTeamsWithManagersQueryLazyQueryHookResult = ReturnType<typeof useCompanyTeamsWithManagersQueryLazyQuery>;
export type CompanyTeamsWithManagersQueryQueryResult = Apollo.QueryResult<CompanyTeamsWithManagersQuery, CompanyTeamsWithManagersQueryVariables>;