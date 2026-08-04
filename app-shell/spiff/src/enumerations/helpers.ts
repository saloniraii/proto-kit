import { titleize } from "inflection"

// Accepts an object containing enum names and values (this will be changed when
// we start pulling these values from the backend)
// Returns an object with enum names as the key, and an object containing "value"
// and "label" as the value
//
// i.e. enumTypes(PayoutRuleType) =>
// {
//   SET:     { value: "SET",     label: "Set" },
//   REDUCED: { value: "REDUCED", label: "Reduced" },
// }

type ExceptionType = {
  isDisabled?: boolean
  label: string
  name: string
  value: string | null
}
type EnumResultType = {
  isDisabled?: boolean
  label: string
  value: string | null
}

export const enumTypes = (
  enumeration: Record<string, string>,
  exceptions: ExceptionType[] = [],
): Record<string, { label: string; value: string | null }> => {
  const result: Record<string, EnumResultType> = {}
  Object.keys(enumeration).forEach((name) => {
    const value = enumeration[name]
    result[name] = {
      value,
      label: humanizeEnum(value),
    }
  })

  exceptions.forEach((exception) => {
    result[exception.name] = {
      value: exception.value,
      label: exception.label,
      isDisabled: exception.isDisabled || false,
    }
  })

  return result
}

export const humanizeEnum = (enumName: Maybe<string>, options = { useLowercase: false }) => {
  if (enumName == null) return ""

  const result = titleize(enumName)
  return options.useLowercase ? result.toLowerCase() : result
}
