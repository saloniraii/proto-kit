import { compact } from "lodash"
import qs from "qs"
import { ChangesetType } from "scenes/in_app/designer/features/changeset_management/types"
import { AcceptedFileTypes } from "scenes/in_app/manual_importer/wizard/types"
import { ReportType } from "scenes/in_app/reporting/reports/types"
import { RecordView } from "scenes/in_app/statements/record_details/RecordDetails"
import { SystemActivityLogExportParams } from "scenes/in_app/system_activity_log/components/SystemActivityLogHeader"
import { FormattedOption } from "scenes/in_app/users/index/MassUserManagementTable/filter/types"
import { CurrentUser } from "shared/queries.generated"
import { Connector, Deal, Mapping, TicketStatus } from "types"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import { SpiffFunctionKey } from "utilities/formula/types"
import { canViewStatementPeriods } from "utilities/policies"
import { getEdgeNodes } from "utilities/queryUtilities"
import { snakeCamelCase } from "utilities/stringUtilities"

// Designer routes
export * from "@app/designer/routes"

export function adjustmentDetailsPath(id: ID) {
  return `/adjustments/${id}`
}

export function adjustmentHistoryPath(id: ID) {
  return `/adjustments/${id}/history`
}

export function adjustmentObligationDetailsPath(id: ID) {
  return `/adjustment_obligations/${id}`
}

export function analyticReportPath(id: ID) {
  return `/analytic_reports/${id}`
}

export function approvalsPath(statementPeriodId?: ID) {
  return statementPeriodId ? `/approvals/${statementPeriodId}` : "/approvals"
}

export function approvalDefaultsPath() {
  return "/settings/approvals/defaults"
}

export function approvalRoutesPath() {
  return "/settings/approvals/routes"
}

export function commentablePath(id: ID) {
  return `/comments/${id}`
}

export function commentRedirectPath(id: ID) {
  return `/redirect/comments/${id}`
}

export function documentSignatureRequestBulkNewPath(templateId: ID) {
  return `/document_templates/${templateId}/approval_requests/bulk_new`
}

export function documentTemplatePreDraftsEditPath(id: ID) {
  return `/document_template_pre_drafts/edit/${id}`
}

export function documentTemplatePreDraftsNewPath() {
  return "/document_template_pre_drafts/new"
}

export function documentTemplatesEditPath(id: ID) {
  return `/document_templates/edit/${id}`
}

export function documentTemplatesPath() {
  return "/documents"
}

export function documentsSignaturePath(sentDocumentId?: ID) {
  if (!sentDocumentId) return documentSignatureRequestsPath()

  return `/documents/approval_requests/${sentDocumentId}`
}

export function documentsNewPath() {
  return "/documents/new"
}

export function documentsEditPath(id: ID) {
  return `/documents/edit/${id}`
}

export function documentsPreviewPath(id: ID, userId?: ID) {
  return `/documents/preview/${id}/${userId || ""}`
}

export function documentMergeFieldsPath() {
  return "/documents/merge_fields"
}

export function emptyStatementPeriodsPath() {
  return `/statement_periods/empty`
}

export const contractMergeFieldsDownloadPath = () => {
  return contractMergeFieldsUploadPath()
}

export function contractMergeFieldsUploadPath() {
  return "/api/v1/merge_fields"
}

export function documentSignatureRequestsPath() {
  return "/documents/approval_requests"
}

export function documentSignatureRequestSignPath(id: ID) {
  return `/documents/signature_request_sign/${id}`
}

// same link as contractTemplateUploadsPath => this will stay the same until the BE changes
export function documentTemplateUploadsPath() {
  return "/api/v1/contract_template_uploads"
}

export function primaryCommissionsPath(currentUser: Maybe<CurrentUser>) {
  return canViewStatementPeriods(currentUser)
    ? statementPeriodPath(currentUser?.company?.currentStatementPeriod?.id ?? "")
    : userStatementPeriodPath(
        currentUser?.company?.currentStatementPeriod?.id ?? "",
        currentUser?.id ?? "",
      )
}

export function connectorPath(id: ID) {
  return `/connectors/${id}`
}

export function connectorsPath() {
  return "/connectors"
}

export function customReportExport(id: ID) {
  return `/api/v1/custom_reports/${id}/export`
}

export function customReportPath(id: Maybe<ID>) {
  return `/reporting/custom_report/${id}`
}

export function customReportsLibraryPath(type: string = "reports") {
  return `/custom_reports/${type}`
}

export function dashboardPath(id: Maybe<ID>) {
  return `/reports/dashboard/${id}`
}

export function dashboardSettingsPath(id: ID) {
  return `/reports/dashboard/${id}/settings`
}

export function dashboardsPath() {
  return "/reports/dashboards"
}

export function managerLandingPage() {
  return "/reporting/manager_landing_page"
}

export function newDashboardPath() {
  return "/reports/dashboards/new"
}

export function editDashboardPath(id: ID) {
  return `/reports/dashboard/${id}/edit`
}

export function leaderDashboardPath(visualization?: string) {
  if (!visualization) {
    return `/reporting/leader_dashboard`
  }
  return `/reporting/leader_dashboard?visualization=${visualization}`
}

export function dealDataSourcePath(deal: Pick<Deal, "id" | "mappingId" | "connector">) {
  const {
    id,
    mappingId,
    connector: { id: connectorId },
  } = deal
  return dataSourcesPath(connectorId, "deals", mappingId, id)
}

export function dealExternalSourcePath(deal: Pick<Deal, "externalId" | "connector">) {
  const {
    externalId,
    connector: { instanceUrl },
  } = deal

  if (!instanceUrl || !externalId) return null

  return `${instanceUrl}/${externalId}`
}

export function erroredStatementsExportPath(statementPeriodId?: string | null) {
  const params = new URLSearchParams(window.location.search)
  const filterParam = params.get("filter")
  const byIsFrozen = params.get("hideFrozen") === "true" ? false : null

  const formattedExportParams = []
  statementPeriodId && formattedExportParams.push(["by_statement_period_ids[]", statementPeriodId])

  const filter = filterParam
    ? JSON.parse(filterParam)
    : ({ plan: [] } as { plan: FormattedOption[] })
  const planIds = filter.plan.map((planOption: FormattedOption) => planOption.id)
  planIds.forEach((planId: string) => {
    formattedExportParams.push(["by_plan_ids[]", planId])
  })
  byIsFrozen === false && formattedExportParams.push(["by_is_frozen", "false"])

  const paramString = new URLSearchParams(formattedExportParams).toString()
  return `/api/v1/errored_statements_export${paramString ? `?${paramString}` : ""}`
}

export function erroredStatementsPath(id?: Maybe<ID>) {
  const queryString = window.location.search.split("?")[1] || ""
  return `/errored_statements/${id || "all_periods"}${queryString && `?${queryString}`}`
}

export function expenseReportPath(id: Maybe<ID>) {
  return `/expense_report/${id}`
}

export function expenseReportsPath(view: "custom" | "exports" | "legacy" = "custom") {
  return `/expense_reports/${view}`
}

export function forgotPasswordPath() {
  return "/login/forgot_password"
}

export function forgotPasswordSubmittedPath() {
  return "/login/forgot_password/submitted"
}

export function resetPasswordPath(token: string, message?: string) {
  return `/login/reset_password/${token}/${message}`
}

export function systemActivityLogPath(view: "log" | "exports" = "log") {
  const isSOXExportsEnabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.SOX_SAL_EXPORTS"])
  if (isSOXExportsEnabled) {
    return `/system_activity/${view}`
  }
  if (view === "exports") {
    return "/system_activity_log/exports"
  }
  return "/system_activity_log"
}

export function systemActivityLogExportPath(exportParams: SystemActivityLogExportParams) {
  const { startDate, endDate, selectedUserIds } = exportParams

  const formattedExportParams = []

  selectedUserIds &&
    compact(selectedUserIds).forEach((userId) => {
      userId && formattedExportParams.push(["byUserId[]", userId])
    })
  startDate && formattedExportParams.push(["startDate", startDate])
  endDate && formattedExportParams.push(["endDate", endDate])

  const paramString = new URLSearchParams(formattedExportParams).toString()
  return `/api/v1/audit_export?${paramString}`
}

export function ticketExportPath({
  statuses,
  userIds,
}: {
  statuses?: Maybe<TicketStatus>[]
  userIds?: ID[]
} = {}) {
  const params = new URLSearchParams()
  compact(statuses).forEach((status) => params.append("statuses[]", status.toLowerCase()))
  userIds?.forEach((id) => params.append("userIds[]", id))
  return `/api/v1/ticket_export?${params.toString()}`
}

export function conversionRateExportPath(exportParams: { [key: string]: string[] } = {}) {
  return Object.keys(exportParams).reduce((path, key, index) => {
    if (!exportParams[key].length) return path
    const mappedFilterPath = exportParams[key]
      .map((type: string) => new URLSearchParams({ [`${key}[]`]: type.toLowerCase() }).toString())
      .join("&") // Connects each key in filter
    return `${path + mappedFilterPath}${index && exportParams[index + 1] ? "&" : ""}` // Connecting Each filter path
  }, "/api/v1/conversion_rate_export?")
}

export function interactiveFunctionPath(functionName: SpiffFunctionKey) {
  return `/spiff_interactive/${functionName}`
}

export function homePath() {
  return "/"
}

export function jobsStatusLogPath() {
  return "/jobs_status_log"
}

export function loginPath() {
  return "/login"
}

export function samlLoginPath() {
  return "/login/sso"
}

export function objectDataSourcePath(connectorId: ID, type: string, mappingId: ID, id: ID) {
  return dataSourcesPath(connectorId, type, mappingId, id)
}

export function objectExternalSourcePath(instanceUrl?: Maybe<string>, externalId?: Maybe<ID>) {
  if (!instanceUrl || !externalId) return null

  return `${instanceUrl}/${externalId}`
}

export function tracePath({
  path = [],
  payoutRuleId,
  statementId,
}: {
  path?: string[]
  payoutRuleId: ID
  statementId: ID
}) {
  const escapedPath = encodeURI(JSON.stringify(path))

  return `/traces/${statementId}/${payoutRuleId}?path=${escapedPath}`
}

export function overwritesPath() {
  return "/overwrites"
}

export function manualImportPath() {
  return "/api/v1/manual_imports"
}

export function manualImportWizardPath(
  connectorId: ID,
  manualImportid: ID,
  fileType: AcceptedFileTypes,
) {
  return `/syncable_records/${connectorId}/${`manual_import_wizard/${fileType}`}/${manualImportid}`
}

export function manualImportedTablesPath(connectorId?: ID) {
  return `/data_sources/${connectorId}/imported_tables`
}

export function manualImportedTablesExportsPath(connectorId?: ID) {
  return `/data_sources/${connectorId}/imported_tables/exports`
}

export function planRulesPath(id: ID) {
  return `/plans/${id}/rules`
}

export function planAssignedUsersPath(id: ID) {
  return `/plans/${id}/assigned_users`
}

export function planAssignedUsersExportPath(id: ID) {
  const queryParams = {
    plan_id: id,
  }

  const formattedQueryParams = qs.stringify(queryParams)

  return `/api/v1/plan_assignment_export?${formattedQueryParams}`
}

export function planCustomFieldsPath(id: ID) {
  return `/plans/${id}/custom_fields`
}

export function planUsersEditPath(id: ID) {
  return `/plans/${id}/users/edit`
}

export function plansPath() {
  return "/plans/table"
}

export function recordDetailsPath(
  obligationId: ID,
  recordType: string,
  recordId: ID,
  view: RecordView,
) {
  return `/obligations/${obligationId}/${recordType}/${recordId}/${view}`
}

export const reportingConfigPath = () => "/reporting/config"

export function reportsPath(reportType: ReportType = "custom") {
  return `/reporting/reports/${reportType}`
}

export function statementPath({
  statementPeriodId,
  statementId,
}: {
  statementId: Maybe<ID>
  statementPeriodId: ID
}) {
  return `/statement_periods/${statementPeriodId}/statements/${statementId ?? "missing"}`
}

export function statementExportPath(statementId: ID) {
  return `/api/v1/statements/${statementId}/export`
}

export function statementPeriodExportPath(statementPeriodId: ID) {
  return `/api/v1/statement_periods/${statementPeriodId}/export`
}

export function documentExportPath() {
  return `/api/v1/documents_export`
}

export function statementPeriodNavigationPath({
  statementPeriodId,
  statementId,
}: {
  statementId?: ID
  statementPeriodId: ID
}) {
  if (statementId) {
    return `/statement_periods/${statementPeriodId}/statements/${statementId}`
  }

  return `/statement_periods/${statementPeriodId}`
}

export function statementPeriodPath(id: ID) {
  return `/statement_periods/${id}`
}

export function summaryReportsPath(type: string = "graphs") {
  return `/reports/summaries/${type}`
}

export function summaryReportPath(id: Maybe<ID>) {
  return `/reports/summary/${id}`
}

export function newSummaryReportPath() {
  return "/reports/summary/new"
}

export function roleManagementPath() {
  return "/role_management"
}

export function roleManagementDetailsPath(id: ID) {
  return `/role_management/${id}`
}

export function roleManagementDuplicateRole(id: ID) {
  return `/role_management/${id}/duplicate`
}

export function roleManagementCreateFromRole(id: ID, roleName: string) {
  return `/role_management/${id}/${roleName}/duplicate`
}

export function roleManagementEditPath(id: ID) {
  return `/role_management/${id}/edit`
}

export function roleManagementSettingsEditPath(id: ID) {
  return `/role_management/${id}/edit/settings`
}

export function roleManagementCreatePath() {
  return "/role_management/create"
}

export function getFirstDataSourcesPath(connectors: Connector[]) {
  const connectorsWithMappings = connectors.map((connector) => {
    const mappings = getEdgeNodes(connector, ["mappings"])
      .filter((mapping) => !mapping?.skipSync)
      .sort((mappingA, mappingB) =>
        mappingA?.label?.toLowerCase()! < mappingB?.label?.toLowerCase()! ? -1 : 1,
      ) as Mapping[]
    return { ...connector, mappings }
  })
  return connectorsWithMappings.reduce((acc, connector) => {
    if (acc) return acc
    if (!connector.mappings?.length) {
      return acc
    }
    const connectorId = connector.id
    const { id, resourceName } = connector.mappings[0]

    if (!id || !resourceName) {
      return acc
    }

    return dataSourcesPath(connectorId, resourceName, id)
  }, "")
}

export function dataSourcesPath(connectorId?: ID, recordType?: string, mappingId?: ID, id?: ID) {
  const snakedRecordType = recordType ? snakeCamelCase(recordType) : null
  if (id) return `/data_sources/${connectorId}/${snakedRecordType}/${mappingId}/${id}`
  if (mappingId) return `/data_sources/${connectorId}/${snakedRecordType}/${mappingId}`
  if (snakedRecordType) return `/data_sources/${connectorId}/${snakedRecordType}`
  return `/data_sources/${connectorId}`
}

export function teamAutomationPath(id: ID) {
  return `/teams/${id}/automation`
}

export function teamAutomationEditPath(id: ID, type: string) {
  return `/teams/${id}/edit/automation/${type}`
}

export function teamMembersPath(id: ID) {
  return `/teams/${id}/members`
}

export function teamMembersEditPath(id: ID) {
  return `/teams/${id}/edit/members`
}

export function teamManagersEditPath(id: ID) {
  return `/teams/${id}/edit/managers`
}

export function teamManagerEditPath(teamId: ID, teamManagerId: ID) {
  return `/teams/${teamId}/edit/managers/${teamManagerId}`
}

export function teamSubteamsPath(id: ID) {
  return `/teams/${id}/subteams`
}

export function teamCustomFieldsPath(id: ID) {
  return `/teams/${id}/custom_fields`
}

export function teamSubteamsEditPath(id: ID) {
  return `/teams/${id}/edit/subteams`
}

export function teamsPath() {
  return "/teams"
}

export function ticketsPath(params?: { assigned?: Maybe<ID[]>; mentions?: Maybe<ID[]> }) {
  if (params?.assigned) {
    return `/tickets?assigned=${encodeURIComponent(JSON.stringify(params.assigned))}`
  }

  if (params?.mentions) {
    return `/tickets?mentions=${encodeURIComponent(JSON.stringify(params.mentions))}`
  }

  return `/tickets`
}

export type NewTicketPathParameters = {
  obligationId?: ID
  recordId?: ID
  statementId?: ID
}

export function ticketsNewPath(params: NewTicketPathParameters) {
  const query = qs.stringify(params)
  return `/tickets/new?${query}`
}

export function ticketsDetailsPath(ticketId: ID) {
  return `/tickets/${ticketId}`
}

export function userStatementPeriodPath(statementPeriodId: ID, userId: ID) {
  return `/statement_periods/${statementPeriodId}/users/${userId}/statements`
}

export function usersPath() {
  return "/users"
}

export function userTeamAssignmentsPath() {
  return "/users/team_assignments"
}

export function userPlanAssignmentsPath() {
  return "/users/plan_assignments"
}

export function userQuotaAssignmentsPath(quotaId?: ID) {
  return `/users/quotas${quotaId ? `/${quotaId}` : ""}`
}

export function userProfilePath(userId?: ID) {
  return `/users/profile${userId ? `/${userId}` : ""}`
}

export function quotaTablesIndexPath(datePeriodQueryString?: string) {
  return `/quotas${datePeriodQueryString ? `?${datePeriodQueryString}` : ""}`
}

export function quotaTablePath(id?: ID) {
  if (!id) return quotaTablesIndexPath()

  return `/quotas/${id}`
}

export function quotaEditMembersPath(id: ID) {
  return `/quotas/${id}/edit/members`
}

export function newQuotaTypePath() {
  return "/quotas/new"
}

export function editQuotaTypePath(id: ID) {
  return `/quotas/${id}/edit`
}

export function settingsApiAccessManagementPath() {
  return "/settings/api-access-management"
}

export function settingsDataCloudSyncPath() {
  return "/settings/reporting/data_cloud_sync"
}

export function settingsBasePath() {
  return "/settings"
}

export function settingsArtificialIntelligencePath() {
  return "/settings/artificial-intelligence"
}

export function settingsClosingAndAdjustmentsPath() {
  return "/settings/closing-and-adjustments"
}

export function settingsCompanyPath() {
  return "/settings/company"
}

export function settingsCustomFieldsPath(type: string) {
  return `/settings/custom_fields/${type}`
}

export function settingsLeaderDashboardPath() {
  return "/settings/reporting/leader_dashboard"
}

export function settingsPlansPath(type: string) {
  return `/settings/plans/${type}`
}

export function settingsSecurityPath() {
  return "/settings/security"
}

export function settingsStatementPeriodsPath() {
  return "/settings/statement_periods"
}

export function settingsWebhookSettingsPath() {
  return "/settings/webhooks"
}

export function settingsSandboxesPath() {
  return "/settings/sandboxes"
}

export function settingsChangesets(type: ChangesetType, id?: ID) {
  if (id) return `/settings/changesets/${type}/${id}`
  return `/settings/changesets/${type}`
}

export function samlUploadPath() {
  return "/api/v1/saml_config_upload"
}

export function editCustomFieldPath(type: string, id: ID) {
  return `/settings/custom_fields/${type}/${id}`
}

export function newCustomFieldPath(type: string) {
  return `/settings/custom_fields/${type}/new`
}

export function analyticBasePath() {
  return "/analytics"
}

export function translationsPath(locale?: string) {
  return locale ? `/translations/${locale}` : "/translations"
}

export function userSettingsNotificationsPath() {
  return "/user_settings/notifications"
}

export function uploadRecordsPath(connectorId?: ID) {
  return `/data_sources/${connectorId}/imported_tables/?upload_records=true`
}

export function webhookMappingPath(connectorId: ID, mappingId: ID) {
  return `/webhooks/${connectorId}/${mappingId}`
}

export function webhookMappingNewPath(connectorId: ID) {
  return `/webhooks/${connectorId}/new`
}

export function salesforceHelpPath() {
  return "https://help.salesforce.com/s/articleView?id=sales.spiff.htm&type=5"
}

export function salesforceHelpTroubleshootConnectorPath() {
  return "https://help.salesforce.com/s/articleView?id=sales.spiff_connector_salesforce_troubleshoot.htm&type=5"
}

export function syncedObjectsAndFieldsPath(connectorId: ID) {
  return `/synced_objects_and_fields/${connectorId}`
}

export function syncedObjectsAndFieldsMappingPath(connectorId: ID, mappingId: ID) {
  return `/synced_objects_and_fields/${connectorId}/${mappingId}`
}

export function changesetModalPath(changesetId: ID, direction: "inbound" | "outbound") {
  return `/settings/changesets/${direction}/${changesetId}`
}
