import React from "react"
import { isEmpty, isObject } from "lodash"
import {
  formatExecutionErrors,
  formatValidationError,
  isApolloError,
} from "utilities/errorFormatter"
import { ValidationError } from "./ValidationError/ValidationError"

export const FormErrors = ({ errors }: { errors: unknown }) => {
  // TODO: Errors needs a comprehensive run-through. For now, show only validation
  // errors first, then only general graphql errors, then server errors (ugly)

  const graphQLErrors = isApolloError(errors) ? errors.graphQLErrors : []
  const validationErrors = formatValidationError(graphQLErrors)
  const generalGraphQLError = formatExecutionErrors(graphQLErrors)[0]
  const serverError = isObject(errors) && "message" in errors ? errors.message : null

  return (
    <>
      {!isEmpty(validationErrors) ? (
        <div className="validation-errors form-errors">
          {Object.keys(validationErrors).map((field) =>
            validationErrors[field].map(({ message, description }) => (
              <ValidationError
                key={`${field}${message}`}
                description={description}
                message={message}
              />
            )),
          )}
        </div>
      ) : generalGraphQLError ? (
        <div className="validation-errors form-errors">
          <div className="general-graphql-error error">
            <span className="message">{generalGraphQLError}</span>
          </div>
        </div>
      ) : (
        serverError && (
          <div className="validation-errors form-errors">
            <div className="server-error error">
              <span className="message">{serverError}</span>
            </div>
          </div>
        )
      )}
    </>
  )
}
