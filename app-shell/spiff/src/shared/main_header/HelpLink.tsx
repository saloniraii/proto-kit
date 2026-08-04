import React from "react"
import { salesforceHelpPath } from "routes/pathHelpers"
import { Color } from "shared/icons/Icon"
import QuestionCircleIcon from "shared/icons/notifications/question-circle.svg?react"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"

export const HelpLink = (props: { color?: Color }) => {
  const { t } = useTranslation("shared", { keyPrefix: "main_header" })

  return (
    <Tooltip side="bottom" tip={t("Salesforce Help")}>
      <button
        aria-label={t("Salesforce Help")}
        className="help-link"
        onClick={() => window.open(salesforceHelpPath(), "_blank")}
      >
        <QuestionCircleIcon color={props.color || "grey750"} size="medium" />
      </button>
    </Tooltip>
  )
}
