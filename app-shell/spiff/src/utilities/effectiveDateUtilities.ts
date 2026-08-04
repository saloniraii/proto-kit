import { standardPresence, standardDate } from "utilities/standardFormatter"

export const formatEffectiveDate = (date: Maybe<string>) => {
  // there was no temporal record to pull a date from
  if (date === undefined) return standardPresence(date ?? null)
  // there is a temporal record, but it's effective date is null
  if (date === null) return standardPresence(date)

  return standardDate(date)
}
