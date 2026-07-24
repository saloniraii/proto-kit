import { titleize } from "inflection"
import { get, sortBy } from "lodash"
import { GroupBase, OptionsOrGroups } from "react-select"
import { SelectOption } from "./types"

/**
 * Finds the selected option. For use as the `value` in <ReactSelect>.
 *
 * @example
 *   const options = [
 *     { value: "SET",     label: "Set" },
 *     { value: "REDUCED", label: "Reduced" },
 *   ]
 *   findOptionByValue(options, "SET") === [{ value: "SET", label: "Set" }]
 */
export const findOptionByValue = <TOption extends SelectOption>(
  options: OptionsOrGroups<TOption, GroupBase<TOption>>,
  value: any,
) => {
  let option: TOption | undefined
  options.forEach((optionOrGroup) => {
    if (option) return
    // SelectOption
    if ("value" in optionOrGroup) {
      if (optionOrGroup.value === value) option = optionOrGroup
      return
    }
    // SelectOptionGroup
    option = findOptionByValue(optionOrGroup.options, value)?.[0]
  })
  return option ? [option] : null
}

export const selectOptionsFromEnum = <T extends { label: string; value: string | null }>(
  enumerationValues: Record<string, T>,
): T[] => {
  Object.values(enumerationValues).map((enumValue) => enumValue)

  return sortBy(enumerationValues, "label")
}

export const selectOptionsFromTSEnum = (
  enumeration: object,
  enumFormatter?: (enumValue: string) => string,
): Array<{ label: string; value: string }> => {
  const formatter = enumFormatter || titleize

  const options = Object.values(enumeration).map((enumValue) => ({
    label: formatter(enumValue),
    value: enumValue,
  }))

  return sortBy(options, "label")
}

/**
 * Accepts a list of objects.
 * Returns a list of select options.
 *
 * @example
 *   let payoutRules = [
 *     { id: "23ASJ323", name: "DealsSetupByRep" },
 *     { id: "111SSSAA", name: "Individual MRR" },
 *  ]
 *
 *  selectOptionsFromObjectList(payoutRules) =>
 *    [
 *      { value: "23ASJ323", label: "DealsSetupByRep" },
 *      { value: "111SSSAA", label: "Individual MRR"  },
 *    ]
 */
export const selectOptionsFromObjectList = (
  records: Maybe<Record<string, any>>[],
  args: {
    blankIsNull?: boolean
    blankLabel?: string
    includeBlank?: boolean
    labelKey?: string
    sort?: boolean
    sortByKey?: string
    valueKey?: string
  } = {},
): SelectOption[] => {
  const valueKey = args.valueKey || "id"
  const labelKey = args.labelKey || "name"
  const sortByKey = args.sortByKey || labelKey

  const sortedRecords = args.sort === false ? records : sortBy(records, sortByKey)

  const selectOptions: SelectOption[] = sortedRecords.map((record) => ({
    value: get(record, valueKey),
    label: get(record, labelKey),
  }))

  if (args.includeBlank) {
    selectOptions.unshift({
      value: args.blankIsNull ? null : "",
      label: args.blankLabel || "(None)",
    })
  }

  return selectOptions
}

export const nullifyBlankValue = (value: string) => (value === "" ? null : value)

export const nullifyEmptyArray = (array: Array<unknown>) => (array.length === 0 ? null : array)
