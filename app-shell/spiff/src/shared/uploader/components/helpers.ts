import { isNil } from "lodash"

/**
 * Build a FormData instance from a record.
 * @param fields Form fields to submit
 * @returns a FormData instance containing your fields
 */
export const createFormDataFromObj = (fields: Record<string, Maybe<string | number>> = {}) => {
  const body = new FormData()
  Object.entries(fields).forEach(([key, value]) => {
    !isNil(value) && body.append(key, String(value))
  })
  return body
}
