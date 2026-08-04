import { useMemo } from "react"
import { compact, isArray, isNil, orderBy, sortBy } from "lodash"

/**
 * Use to fetch the edge nodes from a graphQL query result.
 *
 * example:        getEdgeNodes(statement, ["obligations"])
 * nested example: getEdgeNodes(currentUserQuery.data, ["company", "statement", "obligations"])
 *
 * To get the type of the result without having to call the function use EdgeNodes
 *
 * example: EdgeNodes<ConnectorFieldsIndexQuery, "currentUser", "company", "connectorFields">
 *
 * @param object - the data from a query result
 * @param path - the path up to (but not including) the "edges"
 */
export function getEdgeNodes<T extends MR<EdgeWithNode<any>>, K1 extends keyof NN<T>>(
  object: T,
  path: [k1: K1],
  options?: GetEdgeNodesOptions,
): NN<NN<NN<NN<T>[K1]>["edges"]>[0]>["node"][]

export function getEdgeNodes<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]>,
>(
  object: T,
  path: [k1: K1, k2: K2],
  options?: GetEdgeNodesOptions,
): NN<NN<NN<NN<NN<T>[K1]>[K2]>["edges"]>[0]>["node"][]

export function getEdgeNodes<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]>,
  K3 extends keyof NN<NN<NN<T>[K1]>[K2]>,
>(
  object: T,
  path: [k1: K1, k2: K2, k3: K3],
  options?: GetEdgeNodesOptions,
): NN<NN<NN<NN<NN<NN<T>[K1]>[K2]>[K3]>["edges"]>[0]>["node"][]

export function getEdgeNodes(
  object: any,
  path: string[],
  options: GetEdgeNodesOptions = {},
): any[] {
  if (!isArray(path)) return []

  const pathToEdges: Maybe<{ edges: any[] }> = path.reduce((value, key) => value?.[key], object)

  const nodes = pathToEdges?.edges?.map(({ node }) => node) || []

  const { sortDirection, sortField } = options

  if (sortDirection && sortField) return orderBy(nodes, [sortField], [sortDirection])

  if (sortField) return sortBy(nodes, sortField)

  return nodes
}

/**
 * Use to fetch memoized, compacted edge nodes from a graphQL query result.
 *
 * example:        useEdgeNodes(statement, ["obligations"])
 * nested example: useEdgeNodes(currentUserQuery.data, ["company", "statement", "obligations"])
 *
 * To get the type of the result without having to call the function use EdgeNodes.
 *
 * example: EdgeNodes<ConnectorFieldsIndexQuery, "currentUser", "company", "connectorFields">
 *
 * @param object - the data from a query result
 * @param path - the path up to (but not including) the "edges"
 */
export function useEdgeNodes<T extends MR<EdgeWithNode<any>>, K1 extends keyof NN<T>>(
  object: T,
  path: [k1: K1],
  options?: GetEdgeNodesOptions,
): NN<NN<NN<NN<NN<T>[K1]>["edges"]>[0]>["node"]>[]

export function useEdgeNodes<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]>,
>(
  object: T,
  path: [k1: K1, k2: K2],
  options?: GetEdgeNodesOptions,
): NN<NN<NN<NN<NN<NN<T>[K1]>[K2]>["edges"]>[0]>["node"]>[]

export function useEdgeNodes<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]>,
  K3 extends keyof NN<NN<NN<T>[K1]>[K2]>,
>(
  object: T,
  path: [k1: K1, k2: K2, k3: K3],
  options?: GetEdgeNodesOptions,
): NN<NN<NN<NN<NN<NN<NN<T>[K1]>[K2]>[K3]>["edges"]>[0]>["node"]>[]

export function useEdgeNodes(object: any, path: string[], options: GetEdgeNodesOptions = {}) {
  return useMemo(() => {
    // @ts-ignore TEMPORARY - there must be a way to get around `path` being the incorrect type here
    return compact(getEdgeNodes(object, path, options))
    // Ignore the exhaustive-deps rule and stringify the `path` and `options` dependencies to make
    // this helper easier to use. It's often called with an inline path array, which would technically
    // be a new reference on every render. Stringifying it instead acts as a deep equality checker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [object, JSON.stringify(path), JSON.stringify(options)])
}

// types ----------------------------------------------------------------------------

/**
 * The type of the edge nodes in a GraphQL query. Use when there is between one
 * and three levels between the top of the query and "edges". Can be used in
 * conjunction with getEdgeNodes() or useEdgeNodes().
 *
 * Example:
 *   EdgeNodes<SomeQuery, "functionName", "nestedKey">
 */
// prettier-ignore
export type EdgeNodes<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]> = never,
  K3 extends keyof NN<NN<NN<T>[K1]>[K2]> = never,
> = [K2] extends [never]
  ? EdgeNodes1<T, K1>
  : [K3] extends [never]
    ? EdgeNodes2<T, K1, K2>
    : EdgeNodes3<T, K1, K2, K3>

/**
 * The type of the edge nodes in a GraphQL query. Use when there is 1 level
 * between the top of the query and "edges". Can be used in conjunction with
 * getEdgeNodes().
 *
 * Example:
 *   EdgeNodes1<SomeQuery, "functionName">
 */
type EdgeNodes1<T extends MR<EdgeWithNode<any>>, K1 extends keyof NN<T>> = NN<
  NN<NN<NN<T>[K1]>["edges"]>[0]
>["node"]
/**
 * The type of the edge nodes in a GraphQL query. Use when there are 2 levels
 * between the top of the query and "edges". Can be used in conjunction with
 * getEdgeNodes().
 *
 * Example:
 *   EdgeNodes2<AnotherQuery, "something", "here">
 */
type EdgeNodes2<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]>,
> = NN<NN<NN<NN<NN<T>[K1]>[K2]>["edges"]>[0]>["node"]
/**
 * The type of the edge nodes in a GraphQL query. Use when there are 3 levels
 * between the top of the query and "edges". Can be used in conjunction with
 * getEdgeNodes().
 *
 * Example:
 *   EdgeNodes3<ConnectorFieldsIndexQuery, "currentUser", "company", "connectorFields">
 */
type EdgeNodes3<
  T extends MR<EdgeWithNode<any>>,
  K1 extends keyof NN<T>,
  K2 extends keyof NN<NN<T>[K1]>,
  K3 extends keyof NN<NN<NN<T>[K1]>[K2]>,
> = NN<NN<NN<NN<NN<NN<T>[K1]>[K2]>[K3]>["edges"]>[0]>["node"]

// private types --------------------------------------------------------------------

type MaybeRecord<T> = Maybe<Record<string, T | any>> | undefined
type EdgeWithNode<T> = Maybe<{ edges?: Maybe<Maybe<{ node?: T }>[]> }> | undefined
// Aliases for readability
type NN<T> = NonNullable<T>
type MR<T> = MaybeRecord<T>

type GetEdgeNodesOptions = { sortDirection?: "asc" | "desc"; sortField?: string }

// validateNodeType ----------------------------------------------------------------

/**
 * Given a single node from a GraphQL query result, narrow the possible types down to the single
 * one matching the provided `__typename`.
 *
 * Note: Both function signatures are needed to satisfy the compiler. The first narrows the return
 * type to the single correct one for each use case, and the second lists all possible return types.
 *
 * @example
 *
 * ```tsx
 * const { data } = useStatementQuery({ variables: { id: "abc" } })
 *
 * // This variable's type will be a huge union with all the possible node `__typename`s
 * const poorlyTypedStatement = data?.statement
 *
 * // Now the type is narrowed to the Statement option, or an error will have been thrown.
 * const statement = validateType(poorlyTypedStatement, "Statement")
 * ```
 */
export function validateNodeType<T extends Maybe<{ __typename: string }>, N extends string>(
  node: T,
  typename: N,
): NarrowNodeByTypename<T, N>
export function validateNodeType<T extends Maybe<{ __typename: string }>, N extends string>(
  node: T,
  typename: N,
): T | never {
  if (isNil(node)) return node
  if (node.__typename !== typename) {
    throw new Error(
      `Expected type name "${typename}" but got "${node?.__typename}".\n\n${JSON.stringify(node)}`,
    )
  }
  return node
}

/**
 * If the typename matches then the return type will be T, else it won't return anything (never). This
 * can be used anywhere you want to define a type that narrows a union by typename.
 *
 * @example
 * type StatementProps = {
 *   // Gets the "statement" value from StatementQuery's data and narrows the union down to "Statement"
 *   statement: NarrowNodeByTypename<StatementQuery["statement"], "Statement">
 * }
 */
export type NarrowNodeByTypename<T, N> = T extends Maybe<{ __typename: N }> ? T : never
