import { useTranslation } from "src/i18n"
import { VariableAnalyticType } from "types"

// TODO: These will get out of sync, look at using Typescript to generate these

const formats = {
  PERCENT: "PERCENT",
  CURRENCY: "CURRENCY",
  STRING: "STRING",
  NUMBER: "NUMBER",
  DATE: "DATE",
}

const types = {
  REDUCED: "REDUCED",
  CONSTANT: "CONSTANT",
  ATTRIBUTE: "ATTRIBUTE",
}

const analyticTypes = VariableAnalyticType

export const VariableEnum = { formats, types }

export const useVariableEnumMetaData = () => {
  const { t } = useTranslation("common")
  const defaultLabel = `(${t("None")})`

  return {
    formats: {
      STRING: { value: "STRING", label: defaultLabel },
      [formats.PERCENT]: { value: formats.PERCENT, label: t("Percent") },
      [formats.CURRENCY]: { value: formats.CURRENCY, label: t("Currency") },
      [formats.NUMBER]: { value: formats.NUMBER, label: t("Number") },
      [formats.DATE]: { value: formats.DATE, label: t("Date") },
    },
    types: {
      [types.REDUCED]: { value: types.REDUCED, label: t("Reduced") },
      [types.CONSTANT]: { value: types.CONSTANT, label: t("Constant") },
      [types.ATTRIBUTE]: { value: types.ATTRIBUTE, label: t("Attribute") },
    },
    analyticTypes: {
      NONE: { value: null, label: defaultLabel },
      [analyticTypes.Bonus]: { value: analyticTypes.Bonus, label: t("Bonus") },
      [analyticTypes.Bookings]: { value: analyticTypes.Bookings, label: t("Bookings") },
      [analyticTypes.Other]: { value: analyticTypes.Other, label: t("Other") },
      [analyticTypes.QuotaAttainment]: {
        name: analyticTypes.QuotaAttainment,
        value: analyticTypes.QuotaAttainment,
        label: t("Quota Attainment"),
      },
    },
  }
}
