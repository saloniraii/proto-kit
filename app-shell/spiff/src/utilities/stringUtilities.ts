import {
  camelize as camel,
  capitalize as cap,
  humanize as human,
  ordinalize as ordinal,
  pluralize as plural,
  singularize as singular,
  titleize,
  underscore,
} from "inflection"

// contains only whitespace characters: space, \r, \n, etc
export const isBlank = (str: string | null) => {
  if (str == null) {
    return true
  }
  return !str.replace(/\s/g, "").length
}

export const ordinalize = (str: string | null) => {
  if (str == null) return ""

  return ordinal(str.toString())
}

export const pluralize = (str: string | null, count = 2) => {
  if (str == null) return ""
  if (count === 1) return singular(str)
  return plural(str)
}

export const singularize = (str: string | null) => {
  if (str == null) return ""
  return singular(str)
}

export const capitalize = (str: string | null) => {
  if (str == null) return ""
  return cap(str)
}

export const humanize = (str: string | null) => {
  if (str == null) return ""
  return human(str)
}

/**
 * This helper takes in a string and returns its initials or empty string if none were found.
 * @param {string} str
 * @returns {string} initials
 */
export const initializeString = (str: Maybe<string>): string => {
  if (str == null) return ""
  return str
    .replace(/[^\p{sc=Latin}\p{Space_Separator}]/gu, "") // remove non-latin characters
    .replace(/[^\p{Letter}\p{Space_Separator}]/gu, "") // remove non-letters
    .split(/\p{Space_Separator}/u)
    .map((name) => name[0])
    .join("")
}

export const lowercase = (str: string | null) => {
  if (str == null) return ""
  if (!str.toLowerCase) return str
  return str.toLowerCase()
}

export const uppercase = (str: string | null) => {
  if (str == null) return ""
  if (!str.toUpperCase) return str
  return str.toUpperCase()
}

export const kalculatorSafeString = (str: string | null) => {
  // https://github.com/spiff-emu/spiff_rb/blob/master/app/models/concerns/kalculator_identifier_validator.rb
  // Identifiers must start with a letter and contain only letters, numbers and underscores"

  if (str == null) return ""
  if (typeof str != "string") {
    throw "can only check strings"
  }

  return str.replace(/(^[^a-z]+)/i, "").replace(/\W/gi, "")
}

// from https://stackoverflow.com/a/3561711
export const regexEscape = (str: string) => str.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")

export const safeToString = (val: any) => (val != null ? val.toString() : null)

// http://cwestblog.com/2017/06/27/javascript-convert-to-integer/
export const stringToNumber = (value: string | number) => {
  return Math.trunc(typeof value === "string" ? Number(value.replace(/[^0-9.]/g, "")) : value)
}

export const stringToFloat = (val: string) => {
  return parseFloat(val.replace ? val.replace(/[^0-9.]/g, "") : val)
}

export const stringToHash = (str: string) => {
  const hash = str
    .toString()
    .split("")
    .reverse()
    .reduce((value, key) => (value * 33) ^ key.charCodeAt(0), 5381)
  return Math.abs(hash)
}

export const camelize = (str: Maybe<string>, lowerCaseFirst = true) => {
  if (str === null || str === undefined) return null
  if (typeof str != "string") {
    throw "can only camelize strings"
  }
  return camel(str, lowerCaseFirst)
}

export const titleizeCamelCase = (str: Maybe<string>) => {
  if (str === null || str === undefined) return null
  if (typeof str != "string") {
    throw "can only titleize strings"
  }
  return titleize(underscore(str))
}

export function titleizeSnakeCase(str: string): string
export function titleizeSnakeCase(str: Maybe<string>): string | null {
  if (str === null || str === undefined) return null
  if (typeof str != "string") {
    throw "can only titleize strings"
  }
  return titleize(str)
}

export const snakeCamelCase = (str: Maybe<string>) => {
  if (str === null || str === undefined) return null
  if (typeof str != "string") {
    throw "can only snake strings"
  }
  return underscore(str)
}

export const snakeCaseSpaces = (str: Maybe<string>) => {
  if (str === null || str === undefined) return null
  if (typeof str != "string") {
    throw "can only snake strings"
  }
  return str.replace(/\s+/g, "_").toLowerCase()
}

export const uniqueName = (name: string, existingNames: string[] = []) => {
  const digitsRegExp = new RegExp("[^0-9]", "g")
  const filterRegExp = new RegExp(`\\b${name}\\b\\s*(\\([0-9]+\\))?`) // template literals need double \\ or \b will be seen as a backspace
  const parenRegExp = new RegExp("([(][0-9]+[)])", "g")

  // Filter existing names, looking for the name and an optional parenthisis block.
  // We replace the name to be checked and any increment with with spaces and check for remaining length.
  // ie: "Bob" and "Bob (1)" will be empty strings but not "Bob Knight" when checked against "Bob".
  const filteredNames = existingNames.filter(
    (existingName) => !existingName.replace(filterRegExp, "").length,
  )

  // If there are no matching existing names, just return the name.
  if (!filteredNames.length) return name

  // This plucks any increments from matching names, strips
  // everything but digits, converts to integers and sorts numerically
  const increments = filteredNames
    .map((name) => name.match(parenRegExp)?.pop())
    .filter((name): name is string => !!name)
    .map((name) => name.replace(digitsRegExp, ""))
    .map((name) => parseInt(name, 10))
    .sort((a, b) => a - b)

  // Get next last value and add one for the next increment, or start with 1
  const nextIncrement = increments.length ? increments[increments.length - 1] + 1 : 1

  // Return name with increment
  return `${name} (${nextIncrement})`
}
