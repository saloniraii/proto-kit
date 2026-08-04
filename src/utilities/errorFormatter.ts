import { ApolloError } from "@apollo/client"
import { GraphQLErrors } from "@apollo/client/errors"
import { GraphQLError } from "graphql"
import i18n from "i18next"
import { every, filter, first, groupBy } from "lodash"
import { ErrorTracer } from "./o11y_instrumentation"

type GraphQLErrorDetail = {
  description: string | null
  field: string
  message: string
}
export interface GraphQLValidationError extends GraphQLError {
  details: Array<GraphQLErrorDetail>
  kind: "VALIDATION_ERROR"
}

export class UIValidationError extends Error {
  constructor(message: string) {
    const key = `ui_errors.${message}`
    const text = i18n && i18n.exists(key) ? i18n.t(`ui_errors.${message}`) : message

    super(text)
  }
}

export function formatError(err: unknown) {
  if (isValidationError(err)) {
    return formatValidationError(err.graphQLErrors)
  }
  ErrorTracer.notify(err as any, "unhandled error message")
  return "Oops! Something went wrong."
}

export function formatValidationError(errors: GraphQLErrors) {
  const errorDetails = errors.filter(isValidationErrorKind).flatMap((error) => error.details)
  return groupBy(errorDetails, "field")
}

export function formatExecutionErrors(errors: GraphQLErrors) {
  return errors.map((error) => error.message)
}

export function isValidationError(
  err: unknown,
): err is ApolloError & { graphQLErrors: GraphQLValidationError[] } {
  if (isApolloError(err)) {
    return every(err.graphQLErrors, isValidationErrorKind)
  }
  return false
}

export function anyServerValidationErrors(err: unknown): Record<string, GraphQLErrorDetail[]> {
  if (!isApolloError(err)) return {}
  const validationErrors = filter(err.graphQLErrors, isValidationErrorKind)
  return formatValidationError(validationErrors)
}

export function anyExecutionErrors(err: unknown) {
  if (!isApolloError(err)) return []
  const executionErrors = filter(err.graphQLErrors, isExecutionErrorKind)
  return formatExecutionErrors(executionErrors)
}

export const firstValidationError = (error: unknown, defaultMessage?: string): Maybe<string> => {
  if (error instanceof UIValidationError) return error.message

  const validationErrors = anyServerValidationErrors(error)
  const validationError = first(Object.values(validationErrors).flat())?.message

  return validationError || defaultMessage
}

export const isApolloError = (err: unknown): err is ApolloError =>
  typeof err === "object" && err !== null && "graphQLErrors" in err

const isExecutionErrorKind = (err: GraphQLError): err is GraphQLError =>
  !("kind" in err) || err.kind === undefined

const isValidationErrorKind = (err: GraphQLError): err is GraphQLValidationError =>
  "kind" in err && err.kind === "VALIDATION_ERROR"
