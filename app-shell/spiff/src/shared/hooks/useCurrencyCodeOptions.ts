import { useMemo } from "react"
import { FormattedOption } from "scenes/in_app/users/index/MassUserManagementTable/filter/types"
import { getCurrencySymbol } from "utilities/currencyUtilities"
import { useCurrentCompany } from "./useCurrent"

type CurrencyOption = FormattedOption & {
  symbol: string
}

type Options = {
  enableNum?: boolean
  enablePct?: boolean
  searchTerm?: string
}

export const numOption: CurrencyOption = {
  id: "NUM",
  value: "NUM",
  name: "NUM",
  label: "NUM",
  symbol: "#",
}

export const pctOption: CurrencyOption = {
  id: "PCT",
  value: "PCT",
  name: "PCT",
  label: "PCT",
  symbol: "%",
}

export const useCurrencyCodeOptions = (options: Options) => {
  const { currentCompany } = useCurrentCompany()
  const { enableNum, enablePct, searchTerm } = options
  const currencyCodes = currentCompany.currencyCodes

  const currencyCodeOptions: CurrencyOption[] = useMemo(() => {
    const options =
      currencyCodes?.map((code) => ({
        id: code as string,
        value: code as string,
        name: code as string,
        label: code as string,
        symbol: getCurrencySymbol(code),
      })) || []

    const hasCurrencies = options.length > 0
    hasCurrencies && enableNum && options.push(numOption)
    hasCurrencies && enablePct && options.push(pctOption)
    return options.filter(
      (code) => code.label && code.label?.match(searchTerm?.toUpperCase() ?? ""),
    )
  }, [currencyCodes, enableNum, enablePct, searchTerm])

  return currencyCodeOptions
}
