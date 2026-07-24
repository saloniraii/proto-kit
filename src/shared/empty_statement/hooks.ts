import { TFunction } from "react-i18next"
import { useTranslation } from "src/i18n"
import { User } from "types/graphql.generated"
import { translateMonthInString } from "utilities/translations"

export const useStatementMissingMessage = ({
  periodName,
  user,
  tUtilities,
}: {
  periodName?: string
  tUtilities: TFunction<"utilities", "monthsFull">
  user?: Pick<User, "name">
}) => {
  const { t } = useTranslation("shared", { keyPrefix: "empty_statement" })
  return user?.name && periodName
    ? t("It looks like {{ userName }} doesn't have a statement for {{ periodName }}.", {
        userName: user?.name,
        periodName: translateMonthInString(periodName, tUtilities),
      })
    : user?.name && !periodName
    ? t("It looks like {{userName}} doesn't have a statement for the selected period.", {
        userName: user.name,
      })
    : !user?.name && periodName
    ? t("It looks like there isn't a statement for {{ periodName }}.", {
        periodName: translateMonthInString(periodName, tUtilities),
      })
    : t("It looks like there isn't a statement for the selected period.")
}

export const useButtonPromptMessage = (user?: Pick<User, "name">) => {
  const { t } = useTranslation("shared", { keyPrefix: "empty_statement" })
  return user?.name
    ? t("Click the button below to view {{userName}}'s most recent statement.", {
        userName: user.name,
      })
    : t("Click the button below to view the most recent statement.")
}
