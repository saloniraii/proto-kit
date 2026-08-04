import { ComponentType } from "react"

/** Global identifier type (string); also declared in globals.d.ts for use without import. */
export type ID = string

/**
 * Allows for polymorphic components whose root node can be any HTML element or
 * even another component.
 *
 * @example
 * const Wrapper = ({ as: Container = "div", ...rest }, { as: AsProp }) => (
 *   <Container {...rest} />
 * )
 *
 * const DivWrapper  = (props) => <Wrapper {...props} />
 * const SpanWrapper = (props) => <Wrapper as="span" {...props} />
 * const LinkWrapper = (props) => <Wrapper as={ReactRouter.Link} {...props} />
 */
export type AsProp = keyof JSX.IntrinsicElements | ComponentType<any>

/**
 * Filter an object's keys to a specific type.
 *
 * @example
 * let obj = {
 *   a: 1,
 *   b: 'b',
 *   c: 'c',
 * }
 * FilterKeys<obj, number> // { a: number }
 * FilterKeys<obj, string> // { b: string; c: string }
 */
export type FilterKeys<T, V> = { [P in keyof T]-?: T[P] extends V ? P : never }[keyof T]

export type GraphQLObject = { __typename: string; id: ID }
