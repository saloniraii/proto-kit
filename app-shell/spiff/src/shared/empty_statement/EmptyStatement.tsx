import React from "react"
import { Button } from "design_system/Button"
import { statementPath } from "routes/pathHelpers"
import { useTranslation } from "src/i18n"
import { translateMonthInString } from "utilities/translations"
import { useButtonPromptMessage, useStatementMissingMessage } from "./hooks"

type LatestStatementPeriod = {
  id?: ID
  name?: string
  statementsByUser?: Array<{
    statements?: Array<{ id?: ID }>
    user?: { id?: ID; name: string }
  }>
}

type EmptyStatementProps = {
  latestStatementPeriod?: LatestStatementPeriod
  periodName?: string
}

export const EmptyStatement = ({ periodName, latestStatementPeriod }: EmptyStatementProps) => {
  const statementId = latestStatementPeriod?.statementsByUser?.[0]?.statements?.[0]?.id
  const user = latestStatementPeriod?.statementsByUser?.[0]?.user
  const { t } = useTranslation("shared", { keyPrefix: "empty_statement" })
  const { t: tUtilities } = useTranslation("utilities", { keyPrefix: "monthsFull" })
  const statementMissingMessage = useStatementMissingMessage({ periodName, user, tUtilities })
  const buttonPromptmessage = useButtonPromptMessage(user)

  return (
    <div className="empty-statement" data-cy="empty-statement">
      <div className="background-image" />
      <h2>{t("Oops! We Ran Into a Problem.")}</h2>
      <p className="message">{statementMissingMessage}</p>
      {!!latestStatementPeriod?.id && !!user && (
        <>
          <p className="message">{buttonPromptmessage}</p>
          <Button
            className="goto-latest"
            priority="secondary"
            size="large"
            to={statementPath({
              statementPeriodId: latestStatementPeriod.id,
              statementId,
            })}
          >
            {translateMonthInString(latestStatementPeriod.name ?? "", tUtilities)}
          </Button>
        </>
      )}
    </div>
  )
}
