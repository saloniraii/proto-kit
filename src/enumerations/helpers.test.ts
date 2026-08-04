import { BBType } from "enumerations/designer"
import { enumTypes, humanizeEnum } from "./helpers"

describe("enumTypes", () => {
  it("creates a list of enums, each with an object containing a value and label", () => {
    // prettier-ignore
    const expected = {
      CONNECTOR_FIELD:  { value: "CONNECTOR_FIELD",  label: "Connector Field" },
      CUSTOM_FIELD:     { value: "CUSTOM_FIELD",     label: "Custom Field" },
      DATASHEET:        { value: "DATASHEET",        label: "Datasheet" },
      LOOKUP_TABLE:     { value: "LOOKUP_TABLE",     label: "Lookup Table" },
      NORMALIZED_FIELD: { value: "NORMALIZED_FIELD", label: "Normalized Field" },
      PAYOUT_RULE:      { value: "PAYOUT_RULE",      label: "Payout Rule" },
      PLAN:             { value: "PLAN",             label: "Plan" },
      QUOTA_TYPE:       { value: "QUOTA_TYPE",       label: "Quota Type"},
      RANGE_TABLE:      { value: "RANGE_TABLE",      label: "Range Table" },
      SCOPE:            { value: "SCOPE",            label: "Scope" },
      SYSTEM_FIELD:     { value: "SYSTEM_FIELD",     label: "System Field" },
      VARIABLE:         { value: "VARIABLE",         label: "Variable" },
      WORKSHEET:        { value: "WORKSHEET",        label: "Worksheet" },
    }

    expect(enumTypes(BBType)).toEqual(expected)
  })

  it("adds an exception to the returned list if the enum name isn't already included", () => {
    // prettier-ignore
    const expected = {
      CONNECTOR_FIELD:  { value: "CONNECTOR_FIELD",  label: "Connector Field" },
      CUSTOM_FIELD:     { value: "CUSTOM_FIELD",     label: "Custom Field" },
      DATASHEET:        { value: "DATASHEET",        label: "Datasheet" },
      LOOKUP_TABLE:     { value: "LOOKUP_TABLE",     label: "Lookup Table" },
      NORMALIZED_FIELD: { value: "NORMALIZED_FIELD", label: "Normalized Field" },
      PAYOUT_RULE:      { value: "PAYOUT_RULE",      label: "Payout Rule" },
      PLAN:             { value: "PLAN",             label: "Plan" },
      QUOTA_TYPE:       { value: "QUOTA_TYPE",       label: "Quota Type"},
      RANGE_TABLE:      { value: "RANGE_TABLE",      label: "Range Table" },
      SCOPE:            { value: "SCOPE",            label: "Scope" },
      SYSTEM_FIELD:     { value: "SYSTEM_FIELD",     label: "System Field" },
      VARIABLE:         { value: "VARIABLE",         label: "Variable" },
      WORKSHEET:        { value: "WORKSHEET",        label: "Worksheet" },
      STATEMENT:        { value: "",                 label: "Some Value",   isDisabled: false },
    }

    const exceptions = [{ name: "STATEMENT", value: "", label: "Some Value" }]
    expect(enumTypes(BBType, exceptions)).toEqual(expected)
  })

  it("modifies an existing item if the enum name is already included in the list", () => {
    // prettier-ignore
    const expected = {
      CONNECTOR_FIELD:  { value: "CONNECTOR_FIELD",  label: "Connector Field" },
      CUSTOM_FIELD:     { value: "CUSTOM_FIELD",     label: "Custom Field" },
      DATASHEET:        { value: "DATASHEET",        label: "Datasheet" },
      LOOKUP_TABLE:     { value: "LOOKUP_TABLE",     label: "Lookup Table" },
      NORMALIZED_FIELD: { value: "NORMALIZED_FIELD", label: "Normalized Field" },
      PAYOUT_RULE:      { value: "PAYOUT_RULE",      label: "Rule",            isDisabled: false },
      PLAN:             { value: "PLAN",             label: "Plan" },
      QUOTA_TYPE:       { value: "QUOTA_TYPE",       label: "Quota Type"},
      RANGE_TABLE:      { value: "RANGE_TABLE",      label: "Range Table" },
      SCOPE:            { value: "SCOPE",            label: "Scope" },
      SYSTEM_FIELD:     { value: "SYSTEM_FIELD",     label: "System Field" },
      VARIABLE:         { value: "VARIABLE",         label: "Variable" },
      WORKSHEET:        { value: "WORKSHEET",        label: "Worksheet" },
    }

    const exceptions = [{ name: "PAYOUT_RULE", value: "PAYOUT_RULE", label: "Rule" }]
    expect(enumTypes(BBType, exceptions)).toEqual(expected)
  })
})

describe("humanizeEnum", () => {
  it("formats a single word", () => {
    expect(humanizeEnum("FINANCE")).toBe("Finance")
  })

  it("formats multiple words", () => {
    expect(humanizeEnum("SPIFF_SUPPORT")).toBe("Spiff Support")
  })

  it("returns an empty string for null", () => {
    expect(humanizeEnum(null)).toBe("")
  })

  it("lowercases the result if toLowerCase is true", () => {
    expect(humanizeEnum("SPIFF_SUPPORT", { useLowercase: true })).toBe("spiff support")
  })
})
