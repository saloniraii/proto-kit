import React from "react"
import { useTranslation } from "src/i18n"
import { compact } from "utilities/arrayUtilities"

type FunctionShowProps = {
  args: string[]
  name: string
}

export const FunctionShow = ({ name, args }: FunctionShowProps) => {
  const presentArgs = compact(args)

  const { t } = useTranslation("scenes", { keyPrefix: "FunctionShow" })

  return (
    <div className="spiff-interactive-function-show">
      <span className="name">{name}</span>
      <span>(</span>
      {presentArgs.map((arg, index) =>
        index === 0 ? (
          <span className="argument">{arg}</span>
        ) : (
          <span className="argument">
            <span className="comma">,</span>
            {arg}
          </span>
        ),
      )}
      <span>)</span>
      <span className="stamp">{t("Actual Spiff Formula")}</span>
    </div>
  )
}
