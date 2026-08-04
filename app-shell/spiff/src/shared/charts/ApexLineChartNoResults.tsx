import React from "react"
import { Flex } from "design_system/Flex"
import { useTranslation } from "src/i18n"

export const ApexLineChartNoResults = () => {
  const { t } = useTranslation("scenes", { keyPrefix: "statements" })

  return (
    <Flex align="center" justify="center" style={{ height: "100%" }}>
      {t("No results found")}
    </Flex>
  )
}
