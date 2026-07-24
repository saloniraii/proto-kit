import React from "react"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import { useTranslation } from "src/i18n"
import {
  oneLowercase,
  oneUppercase,
  oneNumber,
  oneSpecialCharacter,
} from "utilities/typeValidators"

type PasswordRequirementsProps = {
  value: string
}

export const PasswordRequirements = ({ value }: PasswordRequirementsProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "form_fields" })

  return (
    <div className="password-requirements">
      <div className="password-requirement-title">{t("Password Requirements")}</div>
      <div
        className={`password-requirement ${oneLowercase(value) ? "valid" : ""}`}
        data-cy="password-requirement"
      >
        <div>{t("One lowercase letter")}</div>
        <CheckMarkIcon className="green password-requirement-check" data-cy="green" size="small" />
      </div>
      <div
        className={`password-requirement ${oneSpecialCharacter(value) ? "valid" : ""}`}
        data-cy="password-requirement"
      >
        <div>{t("One special character")}</div>
        <CheckMarkIcon className="green password-requirement-check" data-cy="green" size="small" />
      </div>
      <div
        className={`password-requirement ${oneUppercase(value) ? "valid" : ""}`}
        data-cy="password-requirement"
      >
        <div>{t("One uppercase letter")}</div>
        <CheckMarkIcon className="green password-requirement-check" data-cy="green" size="small" />
      </div>
      <div
        className={`password-requirement ${value.length >= 8 ? "valid" : ""}`}
        data-cy="password-requirement"
      >
        <div>{t("{{num}}+ characters", { num: "8" })}</div>
        <CheckMarkIcon className="green password-requirement-check" data-cy="green" size="small" />
      </div>
      <div
        className={`password-requirement ${oneNumber(value) ? "valid" : ""}`}
        data-cy="password-requirement"
      >
        <div>{t("One number")}</div>
        <CheckMarkIcon className="green password-requirement-check" data-cy="green" size="small" />
      </div>
    </div>
  )
}
