import * as Types from '../../../types/graphql.generated';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type GetNotificationsQueryForDropdownVariables = Types.Exact<{
  userId: Types.Scalars['ID'];
}>;


export type GetNotificationsQueryForDropdown = { __typename: 'Query', notifications?: Array<{ __typename: 'Notification', id: string, body: string, insertedAt: any, isRead?: boolean | null, relatedObjectId?: string | null, type: Types.NotificationType, userId: string } | null> | null };

export type CompanyTicketSettingsStatusQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type CompanyTicketSettingsStatusQuery = { __typename: 'Query', currentUser: { __typename: 'User', company: { __typename: 'Company', companyTicketSettings?: { __typename: 'CompanyTicketSettings', status: Types.CompanyTicketSettingsStatus } | null } } };

export type SyncAndUpdateMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type SyncAndUpdateMutation = { __typename: 'Mutation', quickSync: boolean };


export const GetNotificationsQueryForDropdownDocument = gql`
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
    `;

/**
 * __useGetNotificationsQueryForDropdown__
 *
 * To run a query within a React component, call `useGetNotificationsQueryForDropdown` and pass it any options that fit your needs.
 * When your component renders, `useGetNotificationsQueryForDropdown` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetNotificationsQueryForDropdown({
 *   variables: {
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useGetNotificationsQueryForDropdown(baseOptions: Apollo.QueryHookOptions<GetNotificationsQueryForDropdown, GetNotificationsQueryForDropdownVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetNotificationsQueryForDropdown, GetNotificationsQueryForDropdownVariables>(GetNotificationsQueryForDropdownDocument, options);
      }
export function useGetNotificationsQueryForDropdownLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetNotificationsQueryForDropdown, GetNotificationsQueryForDropdownVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetNotificationsQueryForDropdown, GetNotificationsQueryForDropdownVariables>(GetNotificationsQueryForDropdownDocument, options);
        }
export type GetNotificationsQueryForDropdownHookResult = ReturnType<typeof useGetNotificationsQueryForDropdown>;
export type GetNotificationsQueryForDropdownLazyQueryHookResult = ReturnType<typeof useGetNotificationsQueryForDropdownLazyQuery>;
export type GetNotificationsQueryForDropdownQueryResult = Apollo.QueryResult<GetNotificationsQueryForDropdown, GetNotificationsQueryForDropdownVariables>;
export const CompanyTicketSettingsStatusQueryDocument = gql`
    query CompanyTicketSettingsStatusQuery {
  currentUser {
    company {
      companyTicketSettings {
        status
      }
    }
  }
}
    `;

/**
 * __useCompanyTicketSettingsStatusQuery__
 *
 * To run a query within a React component, call `useCompanyTicketSettingsStatusQuery` and pass it any options that fit your needs.
 * When your component renders, `useCompanyTicketSettingsStatusQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCompanyTicketSettingsStatusQuery({
 *   variables: {
 *   },
 * });
 */
export function useCompanyTicketSettingsStatusQuery(baseOptions?: Apollo.QueryHookOptions<CompanyTicketSettingsStatusQuery, CompanyTicketSettingsStatusQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CompanyTicketSettingsStatusQuery, CompanyTicketSettingsStatusQueryVariables>(CompanyTicketSettingsStatusQueryDocument, options);
      }
export function useCompanyTicketSettingsStatusQueryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CompanyTicketSettingsStatusQuery, CompanyTicketSettingsStatusQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CompanyTicketSettingsStatusQuery, CompanyTicketSettingsStatusQueryVariables>(CompanyTicketSettingsStatusQueryDocument, options);
        }
export type CompanyTicketSettingsStatusQueryHookResult = ReturnType<typeof useCompanyTicketSettingsStatusQuery>;
export type CompanyTicketSettingsStatusQueryLazyQueryHookResult = ReturnType<typeof useCompanyTicketSettingsStatusQueryLazyQuery>;
export type CompanyTicketSettingsStatusQueryQueryResult = Apollo.QueryResult<CompanyTicketSettingsStatusQuery, CompanyTicketSettingsStatusQueryVariables>;
export const SyncAndUpdateMutationDocument = gql`
    mutation SyncAndUpdateMutation {
  quickSync
}
    `;
export type SyncAndUpdateMutationMutationFn = Apollo.MutationFunction<SyncAndUpdateMutation, SyncAndUpdateMutationVariables>;

/**
 * __useSyncAndUpdateMutation__
 *
 * To run a mutation, you first call `useSyncAndUpdateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSyncAndUpdateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [syncAndUpdateMutation, { data, loading, error }] = useSyncAndUpdateMutation({
 *   variables: {
 *   },
 * });
 */
export function useSyncAndUpdateMutation(baseOptions?: Apollo.MutationHookOptions<SyncAndUpdateMutation, SyncAndUpdateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SyncAndUpdateMutation, SyncAndUpdateMutationVariables>(SyncAndUpdateMutationDocument, options);
      }
export type SyncAndUpdateMutationHookResult = ReturnType<typeof useSyncAndUpdateMutation>;
export type SyncAndUpdateMutationMutationResult = Apollo.MutationResult<SyncAndUpdateMutation>;
export type SyncAndUpdateMutationMutationOptions = Apollo.BaseMutationOptions<SyncAndUpdateMutation, SyncAndUpdateMutationVariables>;