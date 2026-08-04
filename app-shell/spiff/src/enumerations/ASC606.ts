// TODO: Move to appropriate enum files

import { useMemo } from "react"
import { useTranslation } from "src/i18n"

export const useAccountTypes = () => {
  const { t } = useTranslation("scenes", { keyPrefix: "designer_asc_606" })
  return useMemo(
    () => [
      { id: "P_AND_L", name: t("P&L") },
      { id: "BALANCE_SHEET", name: t("Balance Sheet") },
    ],
    [t],
  )
}

export const useDurationUnits = () => {
  const { t } = useTranslation("scenes", { keyPrefix: "designer_asc_606" })
  return useMemo(
    () => [
      { id: "DAY", name: t("Days") },
      { id: "WEEK", name: t("Weeks") },
      { id: "MONTH", name: t("Months") },
      { id: "YEAR", name: t("Years") },
    ],
    [t],
  )
}
