import moment from "moment"
import { enumTypes } from "enumerations/helpers"

const initialStartDate = moment().subtract(3, "months")
const initialEndDate = moment()

export const chartTypes = {
  BAR_CHART: "BAR_CHART",
  LINE_CHART: "LINE_CHART",
}

export const companyIdSetScopes = {
  WITHIN_COMPANY: "WITHIN_COMPANY",
}

export const roleTypes = {
  AE: "AE",
  AE_MANAGER: "AE_MANAGER",
  BROAD: "BROAD",
  CS: "CS",
  CS_MANAGER: "CS_MANAGER",
  EXECUTIVE: "EXECUTIVE",
  SETTER: "SETTER",
  SETTER_MANAGER: "SETTER_MANAGER",
  TECHNICAL: "TECHNICAL",
  TECHNICAL_MANAGER: "TECHNICAL_MANAGER",
  UNKNOWN: "UNKNOWN",
}

const reportInputs = {
  startDateInput: {
    name: "startDate",
    label: "Start Date",
    type: "DATE",
    initialValue: initialStartDate,
  },
  endDateInput: {
    name: "endDate",
    label: "End Date",
    type: "DATE",
    initialValue: initialEndDate,
  },
  roleTypeInput: {
    name: "roleType",
    label: "Plan Role",
    type: "SELECT",
    initialValue: roleTypes.AE,
  },
  companyIdSetScopeInput: {
    name: "companyIdSetScope",
    label: "Benchmark Against",
    type: "SELECT",
    initialValue: companyIdSetScopes.WITHIN_COMPANY,
  },
  userInput: {
    name: "userId",
    label: "User",
    type: "SELECT",
    initialValue: null,
  },
}

// UPDATE TYPES AND CONFIG BELOW WHEN ADDING NEW REPORTS

export const ids = {
  ACC_BY_PLAN: "acc_by_plan",
  ACC_BY_PLAN_OVER_TIME: "acc_by_plan_over_time",
  ACC_BY_PLAN_ROLE: "acc_by_plan_role",
  ACC_BY_PLAN_ROLE_OVER_TIME: "acc_by_plan_role_over_time",

  CRC_ACROSS_USERS: "crc_across_users",
  CRC_BY_USER: "crc_by_user",
  CRC_BY_USER_OVER_TIME: "crc_by_user_over_time",
}

// ----------------------------------------------------------------------------------

const roleTypeTypes = enumTypes(roleTypes)
roleTypeTypes.AE.label = "AE"
roleTypeTypes.AE_MANAGER.label = "AE Manager"
roleTypeTypes.CS.label = "CS"
roleTypeTypes.CS_MANAGER.label = "CS Manager"

const companyIdSetScopeTypes = enumTypes(companyIdSetScopes)

export const AnalyticReport = {
  chartTypes,
  companyIdSetScopes,
  companyIdSetScopeTypes,
  roleTypes: roleTypeTypes,
  reportInputs,
  ids,
}
