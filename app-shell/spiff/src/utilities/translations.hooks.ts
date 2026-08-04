import { useMemo } from "react"
import moment from "moment"
import { useTranslation } from "src/i18n"
import { Scalars } from "types"
import { translateRoleName } from "./translations"

export const useTranslateRoleName = (str: string | null) => {
  const { t: tUserRoles } = useTranslation("userRoles")

  return translateRoleName(str, tUserRoles)
}

export const useTranslateRoleNameFn = () => {
  const { t: tUserRoles } = useTranslation("userRoles")

  return useMemo(() => (str: string | null) => translateRoleName(str, tUserRoles), [tUserRoles])
}

export const useTranslatedDate = ({
  date,
  showTime,
}: {
  date?: Maybe<Scalars["ISO8601DateTime"]>
  showTime?: boolean
}) => {
  const { i18n } = useTranslation()

  if (!date) return ""

  const options: Intl.DateTimeFormatOptions = showTime
    ? {
        dateStyle: "medium",
        timeStyle: "short",
        hour12: true,
      }
    : {
        dateStyle: "medium",
      }

  const formattedDate = showTime ? moment(date).format("yyyy-MM-DD") : moment(date).toISOString()
  return new Intl.DateTimeFormat(i18n.language, options).format(new Date(formattedDate))
}
