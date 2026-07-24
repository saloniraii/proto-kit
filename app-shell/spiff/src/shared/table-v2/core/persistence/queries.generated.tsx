import * as Types from '../../../../../types/graphql.generated';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type TableObjectViewFields = { __typename: 'TableObjectView', id: string, tableObjectId: string, tableObjectType: string, columnsSettings: Array<{ __typename: 'TableObjectColumnSettings', id: string, columnId: string, frozen: boolean, index?: number | null, sortDirection?: string | null, visible: boolean, width?: number | null }> };

export type CompanyTableObjectViewsVariables = Types.Exact<{
  tableObjectId?: Types.InputMaybe<Array<Types.Scalars['ID']> | Types.Scalars['ID']>;
}>;


export type CompanyTableObjectViews = { __typename: 'Query', currentCompany: { __typename: 'Company', id: string, tableObjectViews?: { __typename: 'TableObjectViewConnection', edges?: Array<{ __typename: 'TableObjectViewEdge', node?: { __typename: 'TableObjectView', id: string, tableObjectId: string, tableObjectType: string, columnsSettings: Array<{ __typename: 'TableObjectColumnSettings', id: string, columnId: string, frozen: boolean, index?: number | null, sortDirection?: string | null, visible: boolean, width?: number | null }> } | null } | null> | null } | null } };

export type SaveCompanyTableObjectViewsVariables = Types.Exact<{
  columnIdsToDeleteSettings?: Types.InputMaybe<Array<Types.Scalars['ID']> | Types.Scalars['ID']>;
  columnsSettings: Array<Types.TableObjectViewColumnSettingsInput> | Types.TableObjectViewColumnSettingsInput;
  tableObjectId: Types.Scalars['ID'];
  tableObjectType: Types.Scalars['String'];
}>;


export type SaveCompanyTableObjectViews = { __typename: 'Mutation', saveTableObjectViewSettings?: { __typename: 'saveTableObjectViewSettingsPayload', tableObjectView: { __typename: 'TableObjectView', id: string, tableObjectId: string, tableObjectType: string, columnsSettings: Array<{ __typename: 'TableObjectColumnSettings', id: string, columnId: string, frozen: boolean, index?: number | null, sortDirection?: string | null, visible: boolean, width?: number | null }> } } | null };

export const TableObjectViewFields = gql`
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
    `;
export const CompanyTableObjectViewsDocument = gql`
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
    ${TableObjectViewFields}`;

/**
 * __useCompanyTableObjectViews__
 *
 * To run a query within a React component, call `useCompanyTableObjectViews` and pass it any options that fit your needs.
 * When your component renders, `useCompanyTableObjectViews` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCompanyTableObjectViews({
 *   variables: {
 *      tableObjectId: // value for 'tableObjectId'
 *   },
 * });
 */
export function useCompanyTableObjectViews(baseOptions?: Apollo.QueryHookOptions<CompanyTableObjectViews, CompanyTableObjectViewsVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CompanyTableObjectViews, CompanyTableObjectViewsVariables>(CompanyTableObjectViewsDocument, options);
      }
export function useCompanyTableObjectViewsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CompanyTableObjectViews, CompanyTableObjectViewsVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CompanyTableObjectViews, CompanyTableObjectViewsVariables>(CompanyTableObjectViewsDocument, options);
        }
export type CompanyTableObjectViewsHookResult = ReturnType<typeof useCompanyTableObjectViews>;
export type CompanyTableObjectViewsLazyQueryHookResult = ReturnType<typeof useCompanyTableObjectViewsLazyQuery>;
export type CompanyTableObjectViewsQueryResult = Apollo.QueryResult<CompanyTableObjectViews, CompanyTableObjectViewsVariables>;
export const SaveCompanyTableObjectViewsDocument = gql`
    mutation SaveCompanyTableObjectViews($columnIdsToDeleteSettings: [ID!], $columnsSettings: [TableObjectViewColumnSettingsInput!]!, $tableObjectId: ID!, $tableObjectType: String!) {
  saveTableObjectViewSettings(input: {tableObjectId: $tableObjectId, tableObjectType: $tableObjectType, columnsSettings: $columnsSettings, columnIdsToDeleteSettings: $columnIdsToDeleteSettings}) {
    tableObjectView {
      id
      ...tableObjectViewFields
    }
  }
}
    ${TableObjectViewFields}`;
export type SaveCompanyTableObjectViewsMutationFn = Apollo.MutationFunction<SaveCompanyTableObjectViews, SaveCompanyTableObjectViewsVariables>;

/**
 * __useSaveCompanyTableObjectViews__
 *
 * To run a mutation, you first call `useSaveCompanyTableObjectViews` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSaveCompanyTableObjectViews` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [saveCompanyTableObjectViews, { data, loading, error }] = useSaveCompanyTableObjectViews({
 *   variables: {
 *      columnIdsToDeleteSettings: // value for 'columnIdsToDeleteSettings'
 *      columnsSettings: // value for 'columnsSettings'
 *      tableObjectId: // value for 'tableObjectId'
 *      tableObjectType: // value for 'tableObjectType'
 *   },
 * });
 */
export function useSaveCompanyTableObjectViews(baseOptions?: Apollo.MutationHookOptions<SaveCompanyTableObjectViews, SaveCompanyTableObjectViewsVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SaveCompanyTableObjectViews, SaveCompanyTableObjectViewsVariables>(SaveCompanyTableObjectViewsDocument, options);
      }
export type SaveCompanyTableObjectViewsHookResult = ReturnType<typeof useSaveCompanyTableObjectViews>;
export type SaveCompanyTableObjectViewsMutationResult = Apollo.MutationResult<SaveCompanyTableObjectViews>;
export type SaveCompanyTableObjectViewsMutationOptions = Apollo.BaseMutationOptions<SaveCompanyTableObjectViews, SaveCompanyTableObjectViewsVariables>;