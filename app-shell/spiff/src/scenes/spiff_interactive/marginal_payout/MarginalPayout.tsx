import React from "react"
import { Formik, Form } from "formik"
import { DocumentTitle } from "shared/document_title/DocumentTitle"
import { useTranslation } from "src/i18n"
import { FunctionShow } from "../FunctionShow"
import { tables } from "../library"
import { AllocationTable } from "./AllocationTable"
import { FunctionArguments } from "./FunctionArguments"

// This component provides an interactive tutorial of the marginal_payout function

export const MarginalPayout = () => {
  const { t } = useTranslation("scenes", { keyPrefix: "marginal_payout" })

  return (
    <div className="spiff-interactive-function marginal-payout">
      <Formik<{
        amountToAllocate: string
        initialValue: string
        tableName: keyof typeof tables
      }>
        initialValues={{
          amountToAllocate: "",
          initialValue: "",
          tableName: "AcceleratorsTable",
        }}
        onSubmit={() => {}}
      >
        {(formProps) => {
          const { amountToAllocate, tableName, initialValue } = formProps.values

          return (
            <>
              <div className="function-setup">
                <div className="layout-container">
                  <span className="logo" />
                  <DocumentTitle>{t("Marginal Payout Visualizer")}</DocumentTitle>
                  <h2>{t("Marginal Payout Visualizer")}</h2>
                  <p>
                    {t(
                      "Marginal payouts can be a confusing concept, but we think Spiff helps make this calculation simple. The visualization below shows how the marginal_payout function works.",
                    )}
                  </p>

                  <Form>
                    <FunctionArguments />
                  </Form>

                  <FunctionShow
                    args={[amountToAllocate || "InputAmount", tableName, initialValue]}
                    name="marginal_payout"
                  />
                </div>
              </div>

              <div className="function-behavior">
                <AllocationTable
                  key={tableName}
                  amountToAllocate={amountToAllocate}
                  initialValue={initialValue}
                  tableName={tableName}
                />
              </div>
            </>
          )
        }}
      </Formik>
    </div>
  )
}
