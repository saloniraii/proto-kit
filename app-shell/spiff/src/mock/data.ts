// Fake data for the proto-kit spiff app-shell.
// No backend, no GraphQL, no Redux. Components import from here directly.

export type MockUser = {
  id: string
  firstName: string
  lastName: string
  email: string
  role: "admin" | "manager" | "rep"
  avatarInitials: string
  avatarColor: string
}

export type MockCompany = {
  id: string
  name: string
  currency: string
  isSandbox: boolean
}

export type MockNavItem = {
  key: string
  label: string
  path: string
  hasDropdown?: boolean
}

export type MockCommissionRow = {
  representative: string
  commission: number
  adjustment: number
  financeStatus: "pending" | "approved" | "paid"
}

export type MockIntegration = {
  name: string
  iconKey: "salesforce" | "netsuite" | "hubspot" | "workday"
  lastSyncedAt: string
  status: "healthy" | "degraded" | "down"
}

export const currentUser: MockUser = {
  id: "u-1",
  firstName: "Spiffy",
  lastName: "McSpiff",
  email: "spiffy@capshare.example",
  role: "admin",
  avatarInitials: "SM",
  avatarColor: "#7280a8",
}

export const currentCompany: MockCompany = {
  id: "c-1",
  name: "Capshare, Inc.",
  currency: "USD",
  isSandbox: false,
}

export const availableCompanies: MockCompany[] = [
  currentCompany,
  { id: "c-2", name: "Acme Corp", currency: "USD", isSandbox: false },
  { id: "c-3", name: "Globex Sandbox", currency: "USD", isSandbox: true },
]

export const activeNavKey = "commissions"

export const topNav: MockNavItem[] = [
  { key: "commissions", label: "Commissions", path: "/commissions" },
  { key: "teams", label: "Teams", path: "/teams" },
  { key: "plans", label: "Plans", path: "/plans" },
  { key: "quotas", label: "Quotas", path: "/quotas" },
  { key: "documents", label: "Documents", path: "/documents" },
  { key: "data_sources", label: "Data Sources", path: "/data_sources" },
  { key: "reporting", label: "Reporting", path: "/reporting", hasDropdown: true },
  { key: "admin", label: "Admin", path: "/admin", hasDropdown: true },
]

export const marginalPayoutSample = {
  amountToAllocate: "45000",
  initialValue: "0",
  defaultTable: "AcceleratorsTable" as const,
}

export const notificationsCount = 1

export const commissionPeriod = "JAN 2018"

export const commissionsSummary = {
  totalCommissions: 0,
  totalCommissionsDelta: -100.0,
  repsWithStatements: 0,
  statementsTotal: 0,
  statementsFrozen: 0,
  statementsNeedAttention: 0,
}

export const primaryIntegration: MockIntegration = {
  name: "Salesforce",
  iconKey: "salesforce",
  lastSyncedAt: "24 Jul 2026 - 11:19 AM PDT",
  status: "healthy",
}

export const commissionRows: MockCommissionRow[] = []

export type MockTeam = {
  id: string
  name: string
  managers: string[]
  members: string[]
}

export const teams: MockTeam[] = [
  {
    id: "t-1",
    name: "Capshare Closers",
    managers: ["Billy Rogers", "Jordan Ellis"],
    members: ["Billy Rogers", "Anthon Grigg"],
  },
  { id: "t-2", name: "Capshare SCIM", managers: [], members: [] },
  { id: "t-3", name: "I'm Automated", managers: [], members: [] },
  {
    id: "t-4",
    name: "Law Firm Closers",
    managers: [],
    members: ["Trevor 'Sales Is What I Do' McCloser", "Jeron Paul"],
  },
  {
    id: "t-5",
    name: "Law Firm Closers Child",
    managers: [],
    members: ["Cam Kidman"],
  },
  {
    id: "t-6",
    name: "Law Firm Closers Grandchild",
    managers: [],
    members: ["Michelle Koopmans"],
  },
]

export type MockPlan = {
  id: string
  name: string
  activeUsers: number | null
}

export const plans: MockPlan[] = [
  { id: "p-1", name: "Custom Commission Plan", activeUsers: null },
  { id: "p-2", name: "Enterprise Closer", activeUsers: null },
  { id: "p-3", name: "Individual Closer", activeUsers: null },
  { id: "p-4", name: "Ordered Plan", activeUsers: 1 },
  { id: "p-5", name: "Setter", activeUsers: 2 },
  { id: "p-6", name: "Setter Commissioned on Deals", activeUsers: null },
  { id: "p-7", name: "Standard Commission Plan", activeUsers: 4 },
  { id: "p-8", name: "VP of Sales", activeUsers: 2 },
]

export type MockQuota = {
  id: string
  name: string
  cadence: "Monthly" | "Weekly" | "Quarterly" | "Yearly"
  lastEdited: string
  numberOfReps: number
  description: string
}

export const quotas: MockQuota[] = [
  { id: "q-1", name: "ManualMRR", cadence: "Monthly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 0, description: "" },
  { id: "q-2", name: "ManualRevenueWeekly", cadence: "Weekly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 1, description: "" },
  { id: "q-3", name: "OpportunityQuantity", cadence: "Monthly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 0, description: "" },
  { id: "q-4", name: "OpportunityRevenue", cadence: "Monthly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 1, description: "" },
  { id: "q-5", name: "OpportunityRevenueMonthly", cadence: "Monthly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 2, description: "" },
  { id: "q-6", name: "SpiffAutomate", cadence: "Monthly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 0, description: "" },
  { id: "q-7", name: "SpiffStandard", cadence: "Monthly", lastEdited: "07/24/2026 11:19 AM", numberOfReps: 0, description: "" },
]

export type MockDocumentTemplate = {
  id: string
  index: number
  name: string
  completed: number
  awaiting: number
  createdAt: string
  status: "Draft" | "Published"
  updatedBy: string
  updatedAt: string
}

export const documentTemplates: MockDocumentTemplate[] = [
  {
    id: "dt-1",
    index: 1,
    name: "Draft Document Template",
    completed: 0,
    awaiting: 0,
    createdAt: "24 Jul. 2026",
    status: "Draft",
    updatedBy: "Jeron Paul",
    updatedAt: "24 Jul 2026, 11:19 AM",
  },
  {
    id: "dt-2",
    index: 2,
    name: "Published Document Template",
    completed: 1,
    awaiting: 1,
    createdAt: "24 Jul. 2026",
    status: "Published",
    updatedBy: "Jeron Paul",
    updatedAt: "24 Jul 2026, 11:19 AM",
  },
]
