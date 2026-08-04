import { Moment } from "moment"
import { TFunction } from "react-i18next"
import { UserRole } from "types"

export const translatedMomentFromNow = (
  momentDate: Moment,
  t: TFunction<"utilities", "translatedMomentFromNow">,
) => {
  const str = momentDate.fromNow()
  const num = parseInt(str, 10)
  const trimmedStr = str.replace(/[0-9]/g, "").trim()

  switch (trimmedStr) {
    case "a day ago":
      return t("a day ago")
    case "a few seconds ago":
      return t("a few seconds ago")
    case "a minute ago":
      return t("a minute ago")
    case "a month ago":
      return t("a month ago")
    case "a year ago":
      return t("a year ago")
    case "an hour ago":
      return t("an hour ago")

    case "seconds ago":
      return t("{{num}} seconds ago", { num })
    case "minutes ago":
      return t("{{num}} minutes ago", { num })
    case "hours ago":
      return t("{{num}} hours ago", { num })
    case "days ago":
      return t("{{num}} days ago", { num })
    case "months ago":
      return t("{{num}} months ago", { num })
    case "years ago":
      return t("{{num}} years ago", { num })
    default:
      return str
  }
}

enum monthFull {
  January = "January",
  February = "February",
  March = "March",
  April = "April",
  May = "May",
  June = "June",
  July = "July",
  August = "August",
  September = "September",
  October = "October",
  November = "November",
  December = "December",
}

export const translateMonth = (
  month: monthFullType | string,
  t: TFunction<"utilities", "monthsFull">,
) => {
  if (!isFullMonth(month)) return month

  switch (month) {
    case "January":
      return t("January")
    case "February":
      return t("February")
    case "March":
      return t("March")
    case "April":
      return t("April")
    case "May":
      return t("May")
    case "June":
      return t("June")
    case "July":
      return t("July")
    case "August":
      return t("August")
    case "September":
      return t("September")
    case "October":
      return t("October")
    case "November":
      return t("November")
    case "December":
      return t("December")
    default:
      return month
  }
}

export const translateRoleName = (
  roleName: Maybe<UserRole | string>,
  t: TFunction<"userRoles">,
) => {
  switch (roleName) {
    case "Company Admin":
    case UserRole.CompanyAdmin:
    case "company_admin":
      return t("Company Admin", "Company Admin")

    case "Deactivated":
    case UserRole.Deactivated:
    case "deactivated":
      return t("Deactivated", "Deactivated")

    case "Editing Manager":
    case UserRole.EditingManager:
    case "editing_manager":
      return t("Editing Manager", "Editing Manager")

    case "Finance":
    case UserRole.Finance:
    case "finance":
      return t("Finance", "Finance")

    case "Manager":
    case UserRole.Manager:
    case "manager":
      return t("Manager", "Manager")

    case "Representative":
    case UserRole.Representative:
    case "representative":
      return t("Representative", "Representative")

    case "Spiff All Access":
    case UserRole.SpiffAllAccess:
    case "spiff_all_access":
      return t("Spiff All Access", "Spiff All Access")

    case "Spiff Support":
    case UserRole.SpiffSupport:
    case "spiff_support":
      return t("Spiff Support", "Spiff Support")

    case "IT Support":
    case UserRole.ItSupport:
    case "it_support":
      return t("IT Support", "IT Support")

    case "Custom Role":
    case UserRole.CustomRole:
    case "custom_role":
      return t("Custom Role", "Custom Role")

    case null:
    case undefined:
      return t("Unknown")

    default:
      return roleName
  }
}

// TODO: deprecated in favor of user.roleName graphql field
export const translateSpiffDefaultRoles = (name: string | null, t: TFunction<"userRoles">) => {
  switch (name) {
    case "company_admin":
      return t("Company Admin", "Company Admin")
    case "deactivated":
      return t("Deactivated", "Deactivated")
    case "editing_manager":
      return t("Editing Manager", "Editing Manager")
    case "finance":
      return t("Finance", "Finance")
    case "it_support":
      return t("IT Support", "IT Support")
    case "manager":
      return t("Manager", "Manager")
    case "representative":
      return t("Representative", "Representative")
    case "custom_role":
      return t("Custom Role", "Custom Role")
    default:
      return name || ""
  }
}

export const isFullMonth = (string: monthFullType | string) => {
  return !!monthFull[string as monthFullType]
}

export const translateMonthInString = (
  statementPeriodName: string,
  t: TFunction<"utilities", "monthsFull">,
) => {
  if (!statementPeriodName || typeof statementPeriodName !== "string") return statementPeriodName

  return statementPeriodName
    .split(" ")
    .map((str: string) => translateMonth(str, t))
    .join(" ")
}

export const translateSourceType = (
  sourceType: string,
  t: TFunction<"utilities", "sourceTypes">,
) => {
  switch (sourceType) {
    case "ConnectorField":
      return t("ConnectorField")
    case "PayoutRule":
      return t("PayoutRule")
    case "PostcalculatedField":
      return t("PostcalculatedField")
    case "Variable":
      return t("Variable")
    default:
      return sourceType
  }
}

export const translateRecordType = (
  recordType: string,
  t: TFunction<"utilities", "recordTypes">,
) => {
  switch (recordType) {
    case "Account":
      return t("Account")
    case "Calculation":
      return t("Calculation")
    case "Company":
      return t("Company")
    case "Dataset":
      return t("Dataset")
    case "Deal":
      return t("Deal")
    case "Deal Split":
      return t("Deal Split")
    case "Line":
      return t("Line")
    case "Line Item":
      return t("Line Item")
    case "Payment":
      return t("Payment")
    case "Plan":
      return t("Plan")
    case "Product":
      return t("Product")
    case "Quota":
      return t("Quota")
    case "Range Row":
      return t("Range Row")
    case "Range Table":
      return t("Range Table")
    case "Statement":
      return t("Statement")
    case "Statement Period":
      return t("Statement Period")
    case "Synced Record":
      return t("Synced Record")
    case "Team":
      return t("Team")
    case "User":
      return t("User")
    default:
      return recordType
  }
}

export const setHtmlLanguage = (languageCode: string) => {
  document.getElementsByTagName("html")[0].setAttribute("lang", languageCode)
}

// types ----------------------------------------------------------------------------

export type monthFullType = keyof typeof monthFull
