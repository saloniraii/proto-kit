import React from "react"
import { Field } from "formik"
import { SelectField } from "shared/form_fields/SelectField"
import { useTranslation } from "src/i18n"
import { Argument } from "./Argument"

export const FunctionArguments = () => {
  const { t } = useTranslation("scenes", { keyPrefix: "marginal_payout" })

  return (
    <div className="arguments">
      <Argument
        label={t("What is your Input Amount?")}
        value={
          <Field
            autoFocus
            className="amount-to-allocate form-input"
            min="0"
            name="amountToAllocate"
            step="3000"
            type="number"
          />
        }
      />

      <Argument
        label="Select a Range Table"
        value={
          <SelectField
            className="table-select"
            name="tableName"
            options={[
              { value: "AcceleratorsTable", label: "AcceleratorsTable" },
              { value: "RatesTable", label: "RatesTable" },
            ]}
          />
        }
      />

      <Argument
        label={t("Enter an initial value")}
        value={
          <Field
            className="initial-value form-input"
            min="0"
            name="initialValue"
            placeholder="(Optional)"
            step="3000"
            type="number"
          />
        }
      />
    </div>
  )
}
