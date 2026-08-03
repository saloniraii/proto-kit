import { GroupToApprove } from "types"

export const approvalPermissionLabels = {
  [GroupToApprove.Owner]: "Rep",
  [GroupToApprove.OwnerTeamManager]: "Team Lead",
  [GroupToApprove.Finance]: "Finance",
  [GroupToApprove.CompanyAdmin]: "Admin",
  [GroupToApprove.CustomUser]: "User",
}

export const approvalStatusLabels = {
  APPROVED: "Approved",
  BLOCKED: "Blocked",
  PENDING: "Pending",
  AUTO: "Auto",
  SENT: "Sent",
  SKIPPED: "Skipped",
}

// Ordered for column sorting
export const completionStatuses = {
  NOT_SENT: "NOT_SENT",
  IN_PROGRESS: "IN_PROGRESS",
  INCOMPLETE: "INCOMPLETE",
  AWAITING_APPROVAL: "AWAITING_APPROVAL",
  AWAITING_REP_APPROVAL: "AWAITING_REP_APPROVAL",
  AWAITING_TEAM_LEAD_APPROVAL: "AWAITING_TEAM_LEAD_APPROVAL",
  AWAITING_FINANCE_APPROVAL: "AWAITING_FINANCE_APPROVAL",
  AWAITING_COMPANY_ADMIN_APPROVAL: "AWAITING_COMPANY_ADMIN_APPROVAL",
  AWAITING_CUSTOM_APPROVAL: "AWAITING_CUSTOM_APPROVAL",
  COMPLETED: "COMPLETED",
} as const

// Ordered for column sorting
export const completionStatusLabels = {
  NOT_SENT: "Not Sent",
  INCOMPLETE: "Incomplete",
  IN_PROGRESS: "In Progress",
  AWAITING_APPROVAL: "Waiting on Approval",
  AWAITING_REP_APPROVAL: "Waiting on Rep",
  AWAITING_TEAM_LEAD_APPROVAL: "Waiting on Team Lead",
  AWAITING_FINANCE_APPROVAL: "Waiting on Finance",
  AWAITING_COMPANY_ADMIN_APPROVAL: "Waiting on Admin",
  AWAITING_CUSTOM_APPROVAL: "Waiting on User",
  COMPLETED: "Completed",
}
