import { TFunction } from "react-i18next"

export enum errorEnum {
  CURRENT_PASSWORD_REQUIRED_ERROR = "Current password is required",
  LOGIN_PASSWORD_REQUIRED_ERROR = "Password is required",
  LOGIN_USERNAME_REQUIRED_ERROR = "Email is required",
  NEW_PASSWORD_MATCH_ERROR = "Your new password must be different from your old password",
  NEW_PASSWORD_REQUIRED_ERROR = "New password is required",
  NEW_PASSWORD_STRENGTH_ERROR = "Not all requirements have been met",
  PASSWORD_CONFIRMATION_MATCH_ERROR = "Password and password confirmation must match",
  PASSWORD_CONFIRMATION_REQUIRED_ERROR = "Password confirmation is required",
}

export enum loginErrorResponseEnum {
  SAME_COMPANY_ERROR = "This and all associated models must be of the same company!",
  PASSWORD_LOGIN_DISABLED = "Your organization has disabled password login. Please sign in using SSO",
  INCORRECT_CREDENTIALS = "Incorrect email or password",
  FIRST_PASSWORD_RESET = "First time password reset required",
  FIRST_PASSWORD_RESET_FORMATED = "We are enhancing our security requirements and now require passwords be reset every 90 days.",
  PASSWORD_RESET = "Password reset required",
  PASSWORD_RESET_FORMATED = "Non-SSO passwords expire every 90 days.",
  PASSWORD_ALREADY_USED = "Password Password already used",
}

export const isLoginError = (errorMessage: loginErrorResponseEnum) => {
  return Object.values(loginErrorResponseEnum).includes(errorMessage)
}

export const translateErrors = (error: string, t: TFunction<"enumerations", "Errors">) => {
  switch (error) {
    case errorEnum.CURRENT_PASSWORD_REQUIRED_ERROR:
      return t("Current password is required")
    case errorEnum.LOGIN_PASSWORD_REQUIRED_ERROR:
      return t("Password is required")
    case errorEnum.LOGIN_USERNAME_REQUIRED_ERROR:
      return t("Email is required")
    case errorEnum.NEW_PASSWORD_MATCH_ERROR:
      return t("Your new password must be different from your old password")
    case errorEnum.NEW_PASSWORD_REQUIRED_ERROR:
      return t("New password is required")
    case errorEnum.NEW_PASSWORD_STRENGTH_ERROR:
      return t("Not all requirements have been met")
    case errorEnum.PASSWORD_CONFIRMATION_MATCH_ERROR:
      return t("Password and password confirmation must match")
    case errorEnum.PASSWORD_CONFIRMATION_REQUIRED_ERROR:
      return t("Password confirmation is required")
    case loginErrorResponseEnum.SAME_COMPANY_ERROR:
      return t("This and all associated models must be of the same company!")
    case loginErrorResponseEnum.PASSWORD_LOGIN_DISABLED:
      return t("Your organization has disabled password login. Please sign in using SSO")
    case loginErrorResponseEnum.INCORRECT_CREDENTIALS:
      return t("Incorrect email or password")
    case loginErrorResponseEnum.FIRST_PASSWORD_RESET:
    case loginErrorResponseEnum.FIRST_PASSWORD_RESET_FORMATED:
      return t(
        "We are enhancing our security requirements and now require passwords be reset every 90 days.",
      )
    case loginErrorResponseEnum.PASSWORD_RESET:
    case loginErrorResponseEnum.PASSWORD_RESET_FORMATED:
      return t("Non-SSO passwords expire every 90 days.")
    case loginErrorResponseEnum.PASSWORD_ALREADY_USED:
      return t("You have used this password previously. Please choose a new password.")

    default:
      return error
  }
}
