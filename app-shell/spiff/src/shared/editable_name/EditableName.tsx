import React from "react"
import classNames from "classnames"
import { Formik, Form, Field } from "formik"
import { noop } from "lodash"
import { object, string } from "yup"
import { DecoratedInput } from "shared/form_fields/DecoratedInput"
import { useTranslation } from "src/i18n"
import { PermissionsVisibilityWrapper } from "utilities/PermissionsVisibilityWrapper"
import { PolicyFn } from "utilities/policies"

const validationSchema = object().shape({
  name: string().nullable().required("Name is required"),
})

type EditableNameProps = {
  autoComplete?: string
  autoFocus?: boolean
  className?: string
  disabled?: boolean
  maxLength?: number
  name: string
  onBlur: (name: string) => void
  placeholder?: string
  policy?: PolicyFn
  validate?: boolean
}

export const EditableName = ({
  autoComplete = "on",
  autoFocus = false,
  className = "",
  disabled = false,
  maxLength,
  name,
  onBlur,
  placeholder,
  policy,
  validate = true,
}: EditableNameProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "editable_name" })

  const handleBlur = (e: React.FocusEvent<HTMLFormElement>) => {
    const name = e.target.value
    if (name !== "") {
      onBlur(name)
    }
  }

  return (
    <div className={classNames("editable-name", className)} data-cy="editable-name">
      <PermissionsVisibilityWrapper
        alternate={
          <div className="uneditable-name" data-cy="uneditable-name">
            {name}
          </div>
        }
        policy={policy}
      >
        <Formik
          enableReinitialize
          initialValues={{ name }}
          onSubmit={noop}
          validateOnBlur={validate}
          validateOnChange={validate}
          validationSchema={validationSchema}
        >
          {({ errors, touched }) => (
            <Form onBlur={handleBlur}>
              <DecoratedInput
                error={touched.name && errors.name}
                input={
                  <Field
                    aria-label={t("editable-name")}
                    autoComplete={autoComplete}
                    autoFocus={!!autoFocus}
                    className="form-input name as-text"
                    disabled={disabled}
                    maxLength={maxLength}
                    name="name"
                    placeholder={placeholder}
                    type="text"
                  />
                }
              />
            </Form>
          )}
        </Formik>
      </PermissionsVisibilityWrapper>
    </div>
  )
}
