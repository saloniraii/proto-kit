import type {
  SalesforceAccountCard,
  SalesforceContactCard,
  SalesforceLeadCard,
  SalesforceOpportunityCard,
  SalesforceOpportunityStage,
} from './chatTypes'

/* -------------------------------------------------------------------------- */
/* Sample data for the Salesforce → Sales tab listviews.                      */
/*                                                                            */
/* Names + status / stage values come from Figma 59451:73786                  */
/* (the four Sales listview mocks). Surrounding fields are realistic          */
/* fakes so each row can populate the existing right-rail detail panels       */
/* (`SalesforceLeadDetailPanel`, `SalesforceAccountDetailPanel`, etc.) when   */
/* the user clicks a row in the table.                                        */
/* -------------------------------------------------------------------------- */

/* --------------------------------- Leads ---------------------------------- */

export type SalesListLeadStatus = 'Open' | 'Contacted' | 'Qualified' | 'Unqualified'

export type SalesListLead = {
  id: string
  /** Display name shown in the first column. */
  name: string
  title: string
  accountEngagementScore: number
  accountEngagementGrade: string
  company: string
  phone: string
  email: string
  /** Sales-list-specific status set; richer than the unfurl card's status. */
  status: SalesListLeadStatus
  unreadByOwner: boolean
  /**
   * When true, the lead is part of a "newly added" batch surfaced by
   * the Simulate Sales alert demo. Drives the inline `NEW · Added <date>`
   * pill rendered next to the lead's name in the listview.
   */
  isNew?: boolean
  /** Pre-formatted "Added <date>" label shown alongside the New pill. */
  addedAt?: string
  /** Maps to the right-rail Lead detail panel payload on row click. */
  panel: SalesforceLeadCard
}

export const SAMPLE_LEADS: SalesListLead[] = [
  {
    id: 'L-50182',
    name: 'Claire Mathieu',
    title: 'CFO',
    accountEngagementScore: 540,
    accountEngagementGrade: 'B-',
    company: 'Unesis',
    phone: '(415) 360-0435',
    email: 'cmathieu@example.com',
    status: 'Contacted',
    unreadByOwner: true,
    panel: {
      id: 'L-50182',
      name: 'Claire Mathieu',
      firstName: 'Claire',
      lastName: 'Mathieu',
      salutation: 'Ms.',
      company: 'Unesis',
      title: 'CFO',
      status: 'Working',
      rating: 'Warm',
      source: 'Conference',
      email: 'cmathieu@example.com',
      phone: '(415) 360-0435',
      website: 'unesis.com',
      industry: 'Finance',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      ownerUrl: 'https://salesforce.com/user/geeta-joshi',
      employees: 850,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 9,
      accountEngagementScore: 540,
      accountEngagementGrade: 'B-',
      totalLeadScore: 86,
      city: 'San Francisco',
      stateProvince: 'CA',
      country: 'US',
      createdAt: 'Apr 14, 2026',
      url: 'https://salesforce.com/lead/L-50182',
    },
  },
  {
    id: 'L-50183',
    name: 'Doreen Acton',
    title: 'VP of Product Management',
    accountEngagementScore: 210,
    accountEngagementGrade: 'A',
    company: 'Inonda Consulting',
    phone: '(541) 933-4998',
    email: 'dacton@example.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-50183',
      name: 'Doreen Acton',
      firstName: 'Doreen',
      lastName: 'Acton',
      company: 'Inonda Consulting',
      title: 'VP of Product Management',
      status: 'New',
      rating: 'Hot',
      source: 'Web — Demo Request',
      email: 'dacton@example.com',
      phone: '(541) 933-4998',
      website: 'inonda.com',
      industry: 'Consulting',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 320,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 9,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 10,
      accountEngagementScore: 210,
      accountEngagementGrade: 'A',
      totalLeadScore: 92,
      city: 'Bend',
      stateProvince: 'OR',
      country: 'US',
      createdAt: 'May 1, 2026',
      url: 'https://salesforce.com/lead/L-50183',
    },
  },
  {
    id: 'L-50184',
    name: 'Maria Duarte',
    title: 'SVP Marketing',
    accountEngagementScore: 300,
    accountEngagementGrade: 'B+',
    company: 'Execuevo',
    phone: '(415) 360-0435',
    email: 'mduarte@example.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-50184',
      name: 'Maria Duarte',
      firstName: 'Maria',
      lastName: 'Duarte',
      company: 'Execuevo',
      title: 'SVP Marketing',
      status: 'New',
      rating: 'Warm',
      source: 'Partner Referral',
      email: 'mduarte@example.com',
      phone: '(415) 360-0435',
      website: 'execuevo.com',
      industry: 'Software',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 1200,
      decisionMaker: false,
      decisionMakerScore: 6,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '3-6 Months',
      decisionTimeframeScore: 7,
      accountEngagementScore: 300,
      accountEngagementGrade: 'B+',
      totalLeadScore: 78,
      city: 'San Francisco',
      stateProvince: 'CA',
      country: 'US',
      createdAt: 'Apr 21, 2026',
      url: 'https://salesforce.com/lead/L-50184',
    },
  },
  {
    id: 'L-50185',
    name: 'Rosenda Villegas',
    title: 'VP Consulting',
    accountEngagementScore: 105,
    accountEngagementGrade: 'C+',
    company: 'Tanix Corporation',
    phone: '(484) 989-7163',
    email: 'rvillegas@example.com',
    status: 'Qualified',
    unreadByOwner: true,
    panel: {
      id: 'L-50185',
      name: 'Rosenda Villegas',
      firstName: 'Rosenda',
      lastName: 'Villegas',
      company: 'Tanix Corporation',
      title: 'VP Consulting',
      status: 'Qualified',
      rating: 'Hot',
      source: 'LinkedIn — Outbound',
      email: 'rvillegas@example.com',
      phone: '(484) 989-7163',
      website: 'tanix.com',
      industry: 'Consulting',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 540,
      decisionMaker: true,
      decisionMakerScore: 8,
      hasBudget: false,
      hasBudgetScore: 4,
      decisionTimeframe: '6-12 Months',
      decisionTimeframeScore: 5,
      accountEngagementScore: 105,
      accountEngagementGrade: 'C+',
      totalLeadScore: 64,
      city: 'Allentown',
      stateProvince: 'PA',
      country: 'US',
      createdAt: 'Mar 18, 2026',
      url: 'https://salesforce.com/lead/L-50185',
    },
  },
  {
    id: 'L-50186',
    name: 'Sophia Diaz',
    title: 'VP Sales',
    accountEngagementScore: 195,
    accountEngagementGrade: 'A-',
    company: 'Demics International',
    phone: '(484) 989-7163',
    email: 'sdiaz@example.com',
    status: 'Contacted',
    unreadByOwner: true,
    panel: {
      id: 'L-50186',
      name: 'Sophia Diaz',
      firstName: 'Sophia',
      lastName: 'Diaz',
      company: 'Demics International',
      title: 'VP Sales',
      status: 'Working',
      rating: 'Hot',
      source: 'Trade Show',
      email: 'sdiaz@example.com',
      phone: '(484) 989-7163',
      website: 'demics.com',
      industry: 'Manufacturing',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 2100,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 8,
      accountEngagementScore: 195,
      accountEngagementGrade: 'A-',
      totalLeadScore: 88,
      city: 'Allentown',
      stateProvince: 'PA',
      country: 'US',
      createdAt: 'Apr 30, 2026',
      url: 'https://salesforce.com/lead/L-50186',
    },
  },
]

/* --------------------------------- Accounts ------------------------------- */

export type SalesListAccount = {
  id: string
  name: string
  billingState: string
  phone: string
  type: 'Customer' | 'Prospect' | 'Partner'
  panel: SalesforceAccountCard
}

export const SAMPLE_ACCOUNTS: SalesListAccount[] = [
  {
    id: 'A-30001',
    name: 'Acuvea Services',
    billingState: 'CA',
    phone: '(415) 360-0435',
    type: 'Customer',
    panel: {
      id: 'A-30001',
      name: 'Acuvea Services',
      type: 'Customer - Direct',
      industry: 'Healthcare',
      website: 'acuvea.com',
      phone: '(415) 360-0435',
      billingAddress: '180 Howard St, San Francisco, CA 94105',
      annualRevenue: '$72M',
      employees: '480',
      owner: 'Geeta Joshi',
      ownerUrl: 'https://salesforce.com/user/geeta-joshi',
      parentAccount: '—',
      createdAt: 'Jan 12, 2025',
      url: 'https://salesforce.com/account/A-30001',
    },
  },
  {
    id: 'A-30002',
    name: 'Elemensis Pharma',
    billingState: 'CA',
    phone: '(541) 933-4998',
    type: 'Customer',
    panel: {
      id: 'A-30002',
      name: 'Elemensis Pharma',
      type: 'Customer - Direct',
      industry: 'Pharma',
      website: 'elemensis.com',
      phone: '(541) 933-4998',
      billingAddress: '2200 Mission College Blvd, Santa Clara, CA 95054',
      annualRevenue: '$210M',
      employees: '1,400',
      owner: 'Amanda Sales',
      parentAccount: 'Elemensis Holdings',
      createdAt: 'Aug 4, 2024',
      url: 'https://salesforce.com/account/A-30002',
    },
  },
  {
    id: 'A-30003',
    name: 'Hawksdale',
    billingState: 'CA',
    phone: '(484) 989-7163',
    type: 'Customer',
    panel: {
      id: 'A-30003',
      name: 'Hawksdale',
      type: 'Customer - Channel',
      industry: 'Logistics',
      website: 'hawksdale.com',
      phone: '(484) 989-7163',
      billingAddress: '801 Market St, San Francisco, CA 94103',
      annualRevenue: '$94M',
      employees: '620',
      owner: 'David Sales',
      parentAccount: 'Hawksdale Group',
      createdAt: 'Mar 22, 2025',
      url: 'https://salesforce.com/account/A-30003',
    },
  },
  {
    id: 'A-30004',
    name: 'Omega, Inc.',
    billingState: 'CA',
    phone: '(808) 746-8468',
    type: 'Customer',
    panel: {
      id: 'A-30004',
      name: 'Omega, Inc.',
      type: 'Customer - Direct',
      industry: 'Biotechnology',
      website: 'omega-inc.com',
      phone: '(808) 746-8468',
      billingAddress: '1230 Kapiolani Blvd, Honolulu, HI 96814',
      annualRevenue: '$56M',
      employees: '410',
      owner: 'Geeta Joshi',
      ownerUrl: 'https://salesforce.com/user/geeta-joshi',
      parentAccount: 'Omega Corporation',
      createdAt: 'Sep 9, 2025',
      url: 'https://salesforce.com/account/A-30004',
    },
  },
  {
    id: 'A-30005',
    name: 'Sereneva Systems',
    billingState: 'CA',
    phone: '(484) 989-7163',
    type: 'Customer',
    panel: {
      id: 'A-30005',
      name: 'Sereneva Systems',
      type: 'Customer - Direct',
      industry: 'Technology',
      website: 'sereneva.com',
      phone: '(484) 989-7163',
      billingAddress: '500 Terry A Francois Blvd, San Francisco, CA 94158',
      annualRevenue: '$140M',
      employees: '950',
      owner: 'Geeta Joshi',
      ownerUrl: 'https://salesforce.com/user/geeta-joshi',
      parentAccount: '—',
      createdAt: 'Feb 1, 2025',
      url: 'https://salesforce.com/account/A-30005',
    },
  },
]

/* --------------------------------- Contacts ------------------------------- */

export type SalesListContactOwner = {
  alias: string
  initials: string
  /** Avatar background tint — picks from a Teams-friendly palette. */
  tone: 'violet' | 'rose' | 'emerald' | 'amber' | 'sky'
  /** When true the alias renders as "geeta.joshi_(you)" with the brand pill. */
  isCurrentUser?: boolean
}

export type SalesListContact = {
  id: string
  name: string
  accountName: string
  title: string
  phone: string
  email: string
  owner: SalesListContactOwner
  panel: SalesforceContactCard
}

const ALEXA: SalesListContactOwner = { alias: 'Alexa Sales', initials: 'AS', tone: 'rose' }
const AMANDA: SalesListContactOwner = { alias: 'Amanda Sales', initials: 'AS', tone: 'amber' }
const DAVID: SalesListContactOwner = { alias: 'David Sales', initials: 'DS', tone: 'sky' }
const JEREMY: SalesListContactOwner = { alias: 'Jeremy Sales', initials: 'JS', tone: 'emerald' }
const GEETA: SalesListContactOwner = {
  alias: 'geeta.joshi_(you)',
  initials: 'GJ',
  tone: 'violet',
  isCurrentUser: true,
}

export const SAMPLE_CONTACTS: SalesListContact[] = [
  {
    id: 'C-90001',
    name: 'Alana Stanbury',
    accountName: 'Datanet, Inc.',
    title: 'VP of Operations',
    phone: '(503) 403-4843',
    email: 'alana.stanbury@example.com',
    owner: ALEXA,
    panel: {
      id: 'C-90001',
      name: 'Alana Stanbury',
      title: 'VP of Operations',
      account: 'Datanet, Inc.',
      accountUrl: 'https://salesforce.com/account/A-90100',
      email: 'alana.stanbury@example.com',
      phone: '(503) 403-4843',
      mobile: '(503) 403-1212',
      mailingAddress: '1500 SW 5th Ave, Portland, OR 97201',
      reportsTo: 'Marcus Stanbury (CEO)',
      owner: 'Alexa Sales',
      department: 'Operations',
      createdAt: 'Feb 14, 2025',
      url: 'https://salesforce.com/contact/C-90001',
    },
  },
  {
    id: 'C-90002',
    name: 'Alex Morgan',
    accountName: 'Datanet, Inc.',
    title: 'Chief Information Officer',
    phone: '(202) 555-8642',
    email: 'malex@example.com',
    owner: ALEXA,
    panel: {
      id: 'C-90002',
      name: 'Alex Morgan',
      title: 'Chief Information Officer',
      account: 'Datanet, Inc.',
      accountUrl: 'https://salesforce.com/account/A-90100',
      email: 'malex@example.com',
      phone: '(202) 555-8642',
      mobile: '(202) 555-7400',
      mailingAddress: '1100 Pennsylvania Ave NW, Washington, DC 20004',
      reportsTo: 'Marcus Stanbury (CEO)',
      owner: 'Alexa Sales',
      department: 'IT',
      createdAt: 'Feb 21, 2025',
      url: 'https://salesforce.com/contact/C-90002',
    },
  },
  {
    id: 'C-90003',
    name: 'Alex Wieczorek',
    accountName: 'Acme Enterprises',
    title: 'CMO',
    phone: '(404) 439-4197',
    email: 'alex.wieczorek@example.com',
    owner: AMANDA,
    panel: {
      id: 'C-90003',
      name: 'Alex Wieczorek',
      title: 'CMO',
      account: 'Acme Enterprises',
      accountUrl: 'https://salesforce.com/account/A-90200',
      email: 'alex.wieczorek@example.com',
      phone: '(404) 439-4197',
      mobile: '(404) 439-9000',
      mailingAddress: '1280 Peachtree St NE, Atlanta, GA 30309',
      reportsTo: 'Diane Powell (CEO)',
      owner: 'Amanda Sales',
      department: 'Marketing',
      createdAt: 'Mar 12, 2025',
      url: 'https://salesforce.com/contact/C-90003',
    },
  },
  {
    id: 'C-90004',
    name: 'Ambessa Mossawa',
    accountName: 'Hertel Consulting',
    title: 'CMO',
    phone: '(404) 439-4197',
    email: 'ambessa.mossawa@example.com',
    owner: DAVID,
    panel: {
      id: 'C-90004',
      name: 'Ambessa Mossawa',
      title: 'CMO',
      account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300',
      email: 'ambessa.mossawa@example.com',
      phone: '(404) 439-4197',
      mobile: '(404) 439-1212',
      mailingAddress: '500 W Madison St, Chicago, IL 60661',
      reportsTo: 'Henrik Hertel (Founder)',
      owner: 'David Sales',
      department: 'Marketing',
      createdAt: 'Apr 5, 2025',
      url: 'https://salesforce.com/contact/C-90004',
    },
  },
  {
    id: 'C-90005',
    name: 'Andrea Moretti',
    accountName: 'Hertel Consulting',
    title: 'Director of Finance',
    phone: '(503) 403-4843',
    email: 'andrea.moretti@example.com',
    owner: DAVID,
    panel: {
      id: 'C-90005',
      name: 'Andrea Moretti',
      title: 'Director of Finance',
      account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300',
      email: 'andrea.moretti@example.com',
      phone: '(503) 403-4843',
      mobile: '(503) 403-9911',
      mailingAddress: '500 W Madison St, Chicago, IL 60661',
      reportsTo: 'Henrik Hertel (Founder)',
      owner: 'David Sales',
      department: 'Finance',
      createdAt: 'May 9, 2025',
      url: 'https://salesforce.com/contact/C-90005',
    },
  },
  {
    id: 'C-90006',
    name: 'Andrew Iverson',
    accountName: 'Hawksdale Group',
    title: 'CFO',
    phone: '(484) 989-7163',
    email: 'aiverson@example.com',
    owner: DAVID,
    panel: {
      id: 'C-90006',
      name: 'Andrew Iverson',
      title: 'CFO',
      account: 'Hawksdale Group',
      accountUrl: 'https://salesforce.com/account/A-30003',
      email: 'aiverson@example.com',
      phone: '(484) 989-7163',
      mobile: '(484) 989-1212',
      mailingAddress: '801 Market St, San Francisco, CA 94103',
      reportsTo: 'Reagan Hawksdale (CEO)',
      owner: 'David Sales',
      department: 'Finance',
      createdAt: 'Jun 1, 2025',
      url: 'https://salesforce.com/contact/C-90006',
    },
  },
  {
    id: 'C-90007',
    name: 'Ann Alston',
    accountName: 'Qmotion, Inc.',
    title: 'VP of Engineering',
    phone: '(312) 288-3632',
    email: 'ann.alston@example.com',
    owner: JEREMY,
    panel: {
      id: 'C-90007',
      name: 'Ann Alston',
      title: 'VP of Engineering',
      account: 'Qmotion, Inc.',
      accountUrl: 'https://salesforce.com/account/A-90400',
      email: 'ann.alston@example.com',
      phone: '(312) 288-3632',
      mobile: '(312) 288-9090',
      mailingAddress: '233 S Wacker Dr, Chicago, IL 60606',
      reportsTo: 'Tom Quigley (CTO)',
      owner: 'Jeremy Sales',
      department: 'Engineering',
      createdAt: 'Jul 18, 2025',
      url: 'https://salesforce.com/contact/C-90007',
    },
  },
  {
    id: 'C-90008',
    name: 'Anna Carvalho',
    accountName: 'Acme Enterprises',
    title: 'CEO',
    phone: '(346) 330-8603',
    email: 'anna.carvalho@example.com',
    owner: AMANDA,
    panel: {
      id: 'C-90008',
      name: 'Anna Carvalho',
      title: 'CEO',
      account: 'Acme Enterprises',
      accountUrl: 'https://salesforce.com/account/A-90200',
      email: 'anna.carvalho@example.com',
      phone: '(346) 330-8603',
      mobile: '(346) 330-8609',
      mailingAddress: 'Av. Diagonal 640, 08017 Barcelona, Spain',
      reportsTo: '—',
      owner: 'Amanda Sales',
      department: 'Executive',
      createdAt: 'Aug 22, 2025',
      url: 'https://salesforce.com/contact/C-90008',
    },
  },
  {
    id: 'C-90009',
    name: 'Anna Chen',
    accountName: 'Sereneva Systems',
    title: 'VP of Operations',
    phone: '(808) 746-8468',
    email: 'achen@example.com',
    owner: GEETA,
    panel: {
      id: 'C-90009',
      name: 'Anna Chen',
      title: 'VP of Operations',
      account: 'Sereneva Systems',
      accountUrl: 'https://salesforce.com/account/A-30005',
      email: 'achen@example.com',
      phone: '(808) 746-8468',
      mobile: '(808) 746-1212',
      mailingAddress: '1230 Kapiolani Blvd, Honolulu, HI 96814',
      reportsTo: 'Lina Park (COO)',
      owner: 'Geeta Joshi',
      department: 'Operations',
      createdAt: 'Sep 30, 2025',
      url: 'https://salesforce.com/contact/C-90009',
    },
  },
  {
    id: 'C-90010',
    name: 'Astrid Henriksen',
    accountName: 'Primewalk International',
    title: 'VP of Finance',
    phone: '(312) 288-3632',
    email: 'astrid.henriksen@example.com',
    owner: ALEXA,
    panel: {
      id: 'C-90010',
      name: 'Astrid Henriksen',
      title: 'VP of Finance',
      account: 'Primewalk International',
      accountUrl: 'https://salesforce.com/account/A-90500',
      email: 'astrid.henriksen@example.com',
      phone: '(312) 288-3632',
      mobile: '(312) 288-7700',
      mailingAddress: '8 W Monroe St, Chicago, IL 60603',
      reportsTo: 'Henrik Solberg (CEO)',
      owner: 'Alexa Sales',
      department: 'Finance',
      createdAt: 'Oct 14, 2025',
      url: 'https://salesforce.com/contact/C-90010',
    },
  },
]

/* --------------------------------- Opportunities -------------------------- */

export type SalesListOpportunity = {
  id: string
  /** Opportunity name (truncated in the table). */
  name: string
  accountName: string
  /**
   * Canonical Salesforce Opportunity stage. Kept in sync with
   * {@link SalesforceOpportunityStage} from `chatTypes.ts` so the
   * listview rows and the right-rail detail panel can share one
   * stage vocabulary (and one stage-pill color palette).
   */
  stage: SalesforceOpportunityStage
  forecastJudgement: 'IN' | 'OUT' | 'COMMIT'
  closeDate: string
  amount: string
  /** AI-driven Opportunity Score (0–100). */
  score: number
  panel: SalesforceOpportunityCard
}

/**
 * Curated set of opportunity IDs that "close this week" — drives
 * the `closing-this-week` scope of the Opportunities listview, the
 * Activity bell close-date alert card in the Accenture-only "Julie
 * Sweet's Sweet Day" walkthrough, and the "Opportunities Closing
 * This Week" entry in the Lists tab's Recently Viewed rollup.
 *
 * Kept as a hand-tagged Set rather than derived from `closeDate +
 * today()` because the prototype runs on a frozen-time chrono
 * (LAST_PROTO_UPDATE) and we want the same set of rows to surface
 * regardless of when the build is opened.  Membership is the
 * authority: the actual close dates on the matching opps were
 * bumped into a tight Jun 17–21 cluster so the column sorts +
 * date filter clauses still read believably.
 *
 * Reused across variants (productdesign / demo / accenture) — only
 * the Activity bell card + recently-viewed entry are walkthrough-
 * gated; the scope option itself is available on every variant's
 * Opportunities listview so the date-cluster reads as plausible
 * pipeline data even outside the guided demo.
 */
export const CLOSING_THIS_WEEK_OPP_IDS: ReadonlySet<string> = new Set([
  'O-70001', // Acme Enterprises - Q4 Expansion        (Jun 19)
  'O-70003', // Auracast Communications - Platform Exp (Jun 17)
  'O-70004', // Hertel Consulting - Pilot              (Jun 20)
  'O-70006', // Hertel Consulting - Migration          (Jun 21)
])

export const SAMPLE_OPPORTUNITIES: SalesListOpportunity[] = [
  {
    id: 'O-70001',
    name: 'Acme Enterprises - Q4 Expansion',
    accountName: 'Acme Enterprises',
    stage: 'Negotiation',
    forecastJudgement: 'IN',
    /*
     * Close date bumped to "this week" relative to the prototype's
     * frozen reference date (the LAST_PROTO_UPDATE chrono anchor).
     * Drives the Activity bell close-date alert in the Accenture-
     * only "Julie Sweet's Sweet Day" walkthrough — the bell card
     * surfaces THIS opp as the "closing this week" candidate, and
     * the close-this-week scope in the Opportunities listview
     * pivots off the same `CLOSING_THIS_WEEK_OPP_IDS` set.
     */
    closeDate: 'Jun 19, 2026',
    amount: '$72,000.00',
    score: 53,
    panel: {
      id: 'O-70001',
      name: 'Acme Enterprises - Q4 Expansion',
      account: 'Acme Enterprises',
      accountUrl: 'https://salesforce.com/account/A-90200',
      stage: 'Negotiation',
      amount: '$72,000.00',
      closeDate: 'Jun 19, 2026',
      type: 'Existing Business',
      probability: '70%',
      forecastCategory: 'Commit',
      /*
       * Owner = Julie Sweet so the Accenture "Julie Sweet's
       * Sweet Day" walkthrough reads as the active seller's
       * own deal on every surface — the channel-side
       * inline-expanded card, the Opportunity right-rail
       * panel, the See more modal, and the Owner pill chip
       * in the Opportunity record details all surface "JS
       * Julie Sweet" instead of the stub "Amanda Sales"
       * persona we use for non-walkthrough demos.
       */
      owner: 'Julie Sweet',
      source: 'Customer Marketing',
      nextStep: 'Send legal redlines to procurement.',
      createdAt: 'Aug 1, 2025',
      url: 'https://salesforce.com/opportunity/O-70001',
    },
  },
  {
    id: 'O-70002',
    name: 'Auracast Communications - Renewal',
    accountName: 'Auracast Communications',
    stage: 'Closed Won',
    forecastJudgement: 'IN',
    closeDate: 'Jul 22, 2026',
    amount: '$41,000.00',
    score: 75,
    panel: {
      id: 'O-70002',
      name: 'Auracast Communications - Renewal',
      account: 'Auracast Communications',
      accountUrl: 'https://salesforce.com/account/A-90600',
      stage: 'Closed Won',
      amount: '$41,000.00',
      closeDate: 'Jul 22, 2026',
      type: 'Renewal',
      probability: '100%',
      forecastCategory: 'Closed',
      owner: 'David Sales',
      source: 'Renewal Auto',
      nextStep: 'Kickoff scheduled — handoff to CS.',
      createdAt: 'May 19, 2026',
      url: 'https://salesforce.com/opportunity/O-70002',
    },
  },
  {
    id: 'O-70003',
    name: 'Auracast Communications - Platform Expansion',
    accountName: 'Auracast Communications',
    stage: 'Negotiation',
    forecastJudgement: 'IN',
    closeDate: 'Jun 17, 2026',
    amount: '$395,500.00',
    score: 68,
    panel: {
      id: 'O-70003',
      name: 'Auracast Communications - Platform Expansion',
      account: 'Auracast Communications',
      accountUrl: 'https://salesforce.com/account/A-90600',
      stage: 'Negotiation',
      amount: '$395,500.00',
      closeDate: 'Jun 17, 2026',
      type: 'Existing Business',
      probability: '70%',
      forecastCategory: 'Best Case',
      owner: 'David Sales',
      source: 'Field Marketing',
      nextStep: 'Schedule executive review with CFO.',
      createdAt: 'Mar 4, 2026',
      url: 'https://salesforce.com/opportunity/O-70003',
    },
  },
  {
    id: 'O-70004',
    name: 'Hertel Consulting - Pilot',
    accountName: 'Hertel Consulting',
    stage: 'Value Proposition',
    forecastJudgement: 'IN',
    /*
     * Close date bumped to "this week" — see the comment on the
     * Acme Q4 Expansion opp (O-70001) above for the rationale.
     * Sibling member of `CLOSING_THIS_WEEK_OPP_IDS`.
     */
    closeDate: 'Jun 20, 2026',
    amount: '$35,000.00',
    score: 65,
    panel: {
      id: 'O-70004',
      name: 'Hertel Consulting - Pilot',
      account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300',
      stage: 'Proposal',
      amount: '$35,000.00',
      closeDate: 'Jun 20, 2026',
      type: 'New Business',
      probability: '50%',
      forecastCategory: 'Pipeline',
      owner: 'David Sales',
      source: 'Web — Demo Request',
      nextStep: 'Send security questionnaire response.',
      createdAt: 'Feb 18, 2026',
      url: 'https://salesforce.com/opportunity/O-70004',
    },
  },
  {
    id: 'O-70005',
    name: 'Hertel Consulting - Renewal',
    accountName: 'Hertel Consulting',
    stage: 'Closed Won',
    forecastJudgement: 'IN',
    closeDate: 'Apr 22, 2026',
    amount: '$61,500.00',
    score: 66,
    panel: {
      id: 'O-70005',
      name: 'Hertel Consulting - Renewal',
      account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300',
      stage: 'Closed Won',
      amount: '$61,500.00',
      closeDate: 'Apr 22, 2026',
      type: 'Renewal',
      probability: '100%',
      forecastCategory: 'Closed',
      owner: 'David Sales',
      source: 'Renewal Auto',
      nextStep: 'Send PO + kickoff invite.',
      createdAt: 'Feb 14, 2026',
      url: 'https://salesforce.com/opportunity/O-70005',
    },
  },
  {
    id: 'O-70006',
    name: 'Hertel Consulting - Migration',
    accountName: 'Hertel Consulting',
    stage: 'Negotiation',
    forecastJudgement: 'IN',
    /*
     * Close date bumped to "this week" — see comment on the Acme
     * Q4 Expansion opp (O-70001) above for the rationale. Sibling
     * member of `CLOSING_THIS_WEEK_OPP_IDS`.
     */
    closeDate: 'Jun 21, 2026',
    amount: '$246,000.00',
    score: 73,
    panel: {
      id: 'O-70006',
      name: 'Hertel Consulting - Migration',
      account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300',
      stage: 'Negotiation',
      amount: '$246,000.00',
      closeDate: 'Jun 21, 2026',
      type: 'Existing Business',
      probability: '70%',
      forecastCategory: 'Best Case',
      owner: 'David Sales',
      source: 'Field Marketing',
      nextStep: 'Lock SOW for the migration phase.',
      createdAt: 'Mar 30, 2026',
      url: 'https://salesforce.com/opportunity/O-70006',
    },
  },
  {
    id: 'O-70007',
    name: 'NTO Store 201 - Enterprise Plan',
    accountName: 'NTO Store 201',
    stage: 'Closed Won',
    forecastJudgement: 'IN',
    closeDate: 'Apr 17, 2026',
    amount: '$155,500.00',
    score: 78,
    panel: {
      id: 'O-70007',
      name: 'NTO Store 201 - Enterprise Plan',
      account: 'NTO Store 201',
      accountUrl: 'https://salesforce.com/account/A-90700',
      stage: 'Closed Won',
      amount: '$155,500.00',
      closeDate: 'Apr 17, 2026',
      type: 'New Business',
      probability: '100%',
      forecastCategory: 'Closed',
      owner: 'Geeta Joshi',
      source: 'Trade Show',
      nextStep: 'Provisioning + billing onboarding.',
      createdAt: 'Jan 6, 2026',
      url: 'https://salesforce.com/opportunity/O-70007',
    },
  },
  {
    id: 'O-70008',
    name: 'Omega Corporation - Pilot',
    accountName: 'Omega Corporation',
    stage: 'Closed Won',
    forecastJudgement: 'IN',
    closeDate: 'Aug 18, 2026',
    amount: '$50,000.00',
    score: 72,
    panel: {
      id: 'O-70008',
      name: 'Omega Corporation - Pilot',
      account: 'Omega Corporation',
      accountUrl: 'https://salesforce.com/account/A-30004',
      stage: 'Closed Won',
      amount: '$50,000.00',
      closeDate: 'Aug 18, 2026',
      type: 'New Business',
      probability: '100%',
      forecastCategory: 'Closed',
      owner: 'Geeta Joshi',
      source: 'Web — Demo Request',
      nextStep: 'Schedule QBR for end of quarter.',
      createdAt: 'Apr 4, 2026',
      url: 'https://salesforce.com/opportunity/O-70008',
    },
  },
  {
    id: 'O-70009',
    name: 'Omega Corporation - Platform Refresh',
    accountName: 'Omega Corporation',
    stage: 'Negotiation',
    forecastJudgement: 'IN',
    closeDate: 'May 24, 2026',
    amount: '$378,250.00',
    score: 76,
    panel: {
      id: 'O-70009',
      name: 'Omega Corporation - Platform Refresh',
      account: 'Omega Corporation',
      accountUrl: 'https://salesforce.com/account/A-30004',
      stage: 'Negotiation',
      amount: '$378,250.00',
      closeDate: 'May 24, 2026',
      type: 'Existing Business',
      probability: '70%',
      forecastCategory: 'Best Case',
      owner: 'Geeta Joshi',
      source: 'Customer Marketing',
      nextStep: 'Get exec sponsor on board for renewal.',
      createdAt: 'Feb 28, 2026',
      url: 'https://salesforce.com/opportunity/O-70009',
    },
  },
]

/** Sum of all in-pipeline Opportunity amounts — shown in the toolbar. */
export const OPPORTUNITY_TOTAL_AMOUNT_USD = SAMPLE_OPPORTUNITIES.reduce(
  (sum, o) => sum + Number(o.amount.replace(/[^\d.]/g, '')),
  0,
)

/* -------------------------------------------------------------------------- */
/* Synthetic padding                                                          */
/*                                                                            */
/* The curated arrays above carry the demo-critical rows (Omega upgrade,      */
/* Acme rollup, etc.) with full panel data the right-rail detail panels       */
/* consume on row click.  The Jun 15, 2026 design feedback bumped the         */
/* Sales-tab listview target counts to 18 / 32 / 78 leads/accounts/contacts   */
/* so reps can see pagination behave realistically.  Authoring another        */
/* 100+ richly-panelled records by hand would balloon the file without        */
/* adding signal — synthetic rows below pad each curated array up to its      */
/* target count using a deterministic PRNG so the visible names + counts      */
/* stay stable across reloads.  Each synthetic row carries the minimum        */
/* panel fields (`id`, `name`, `url` + a handful of optional values) so       */
/* clicking a row still opens the right-rail panel cleanly even though the    */
/* row didn't originate from a curated entry.                                 */
/* -------------------------------------------------------------------------- */

/* Tiny deterministic PRNG — duplicated near the bottom of the file for the
   long-tail object generator (see `mulberry32` below).  Padding runs at
   module load BEFORE the long-tail generator is referenced, so we declare
   the same shape twice locally to avoid a forward-reference cycle that
   would make the bundler reorder things.  Same algorithm; same outputs. */
function _padHashSeed(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0
  }
  return Math.abs(hash) || 1
}
function _padRng(seed: number): () => number {
  let t = seed
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
function _pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)]
}

const _FIRST_NAMES = [
  'Aaron', 'Alana', 'Alicia', 'Anita', 'Brandon', 'Brenda', 'Caleb', 'Camila',
  'Daniel', 'Danica', 'Diego', 'Elena', 'Eric', 'Fatima', 'Gavin', 'Hannah',
  'Hiro', 'Imani', 'Isaac', 'Jamal', 'Jenna', 'Kaito', 'Kara', 'Liam', 'Linh',
  'Mason', 'Maya', 'Nadia', 'Nikhil', 'Owen', 'Pia', 'Quinn', 'Rohan', 'Sasha',
  'Tariq', 'Una', 'Victor', 'Wren', 'Ximena', 'Yara', 'Zane',
] as const
const _LAST_NAMES = [
  'Adams', 'Bell', 'Carter', 'Davis', 'Evans', 'Fox', 'Grant', 'Hayes', 'Ito',
  'Jensen', 'Kapoor', 'Lim', 'Moreno', 'Nguyen', 'Okafor', 'Patel', 'Quinn',
  'Reyes', 'Singh', 'Tanaka', 'Underwood', 'Vargas', 'Walsh', 'Xiong',
  'Yamashita', 'Zhang', 'Aboud', 'Brennan', 'Calderon', 'Drummond',
] as const
const _TITLES = [
  'VP of Operations', 'Chief Marketing Officer', 'Director of Engineering',
  'Head of Sales', 'CFO', 'Procurement Lead', 'Sr. Product Manager',
  'Director of Customer Success', 'IT Director', 'VP of Finance', 'COO',
  'Head of People', 'Director of Revenue Ops', 'VP of Marketing',
  'Chief Information Officer', 'Sr. Director of Product', 'CEO',
] as const
const _COMPANIES = [
  'Northwind Foods', 'Helix Labs', 'Brightline Analytics', 'Crestmoor Health',
  'Wellspring Capital', 'Modulen Materials', 'PrimePeak Software',
  'Civicore Insurance', 'Sentinel Logistics', 'Aurora Power',
  'Maplecourt Hospitality', 'Trifecta Sports', 'Solstice Robotics',
  'Halycon Energy', 'Vantage Outdoor', 'Bellwether Media',
  'Caliber Aerospace', 'Riverstone Bank', 'Quartzline Manufacturing',
  'Tidewater Real Estate', 'Pulsar Telecom', 'Onyx Pharmaceuticals',
  'Atlas Foundry', 'Cascade Apparel', 'Junction Logistics',
  'Mosaic Education', 'Skyline Construction', 'Nimbus Cloud', 'Vector Auto',
  'Verdant Agriculture',
] as const
const _STATES = [
  'CA', 'TX', 'NY', 'WA', 'IL', 'MA', 'FL', 'CO', 'GA', 'OR', 'PA', 'NC',
  'VA', 'MN', 'MI', 'OH', 'AZ', 'WI',
] as const
const _LEAD_STATUSES: readonly SalesListLeadStatus[] = [
  'Open', 'Contacted', 'Qualified', 'Unqualified',
]
const _LEAD_GRADES = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C'] as const
const _ACCOUNT_TYPES: readonly SalesListAccount['type'][] = [
  'Customer', 'Prospect', 'Partner',
]
const _CONTACT_OWNERS: readonly SalesListContactOwner[] = [
  ALEXA, AMANDA, DAVID, JEREMY, GEETA,
]

/**
 * Build a 7-digit area-code formatted phone number from the rng.
 * Keeps the deterministic look-and-feel of the curated rows
 * (`(415) 555-0182` style) without ever colliding with a real
 * dialable number — we wedge `555` into the exchange.
 */
function _phone(rng: () => number): string {
  const area = 200 + Math.floor(rng() * 700)
  const line = 1000 + Math.floor(rng() * 9000)
  return `(${area}) 555-${String(line).padStart(4, '0')}`
}

/**
 * Email derived from a name token — sluggified + dropped to lower
 * case with `@example.com` suffix.  Used directly as the Lead /
 * Contact email field so the listview email cells render cleanly.
 */
function _email(firstName: string, lastName: string): string {
  const slug = `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z.]/g, '')
  return `${slug}@example.com`
}

/**
 * Format a deterministic "Mmm d, YYYY" date string anchored to the
 * trailing ~180 days so synthetic createdAt + similar timestamps
 * read like real recent dates.
 */
function _recentDate(rng: () => number): string {
  const daysAgo = Math.floor(rng() * 180)
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/* -------- Lead generator + push --------------------------------------- */

const LEADS_TARGET_COUNT = 18
{
  const baseCount = SAMPLE_LEADS.length
  for (let i = baseCount; i < LEADS_TARGET_COUNT; i += 1) {
    const rng = _padRng(_padHashSeed(`lead-${i}`))
    const firstName = _pick(_FIRST_NAMES, rng)
    const lastName = _pick(_LAST_NAMES, rng)
    const name = `${firstName} ${lastName}`
    const company = _pick(_COMPANIES, rng)
    const title = _pick(_TITLES, rng)
    const phone = _phone(rng)
    const email = _email(firstName, lastName)
    const status = _pick(_LEAD_STATUSES, rng)
    const grade = _pick(_LEAD_GRADES, rng)
    const score = 100 + Math.floor(rng() * 700)
    const id = `L-PAD-${String(i).padStart(3, '0')}`
    SAMPLE_LEADS.push({
      id,
      name,
      title,
      accountEngagementScore: score,
      accountEngagementGrade: grade,
      company,
      phone,
      email,
      status,
      unreadByOwner: rng() > 0.55,
      panel: {
        id,
        name,
        firstName,
        lastName,
        company,
        title,
        status: 'New',
        rating: rng() > 0.5 ? 'Warm' : 'Cold',
        email,
        phone,
        industry: 'Software',
        owner: 'Geeta Joshi',
        ownerIsCurrentUser: true,
        employees: 200 + Math.floor(rng() * 2000),
        accountEngagementScore: score,
        accountEngagementGrade: grade,
        stateProvince: _pick(_STATES, rng),
        country: 'US',
        createdAt: _recentDate(rng),
        url: `https://salesforce.com/lead/${id}`,
      },
    })
  }
}

/* -------- Account generator + push ------------------------------------ */

const ACCOUNTS_TARGET_COUNT = 32
{
  const baseCount = SAMPLE_ACCOUNTS.length
  for (let i = baseCount; i < ACCOUNTS_TARGET_COUNT; i += 1) {
    const rng = _padRng(_padHashSeed(`account-${i}`))
    const company = _pick(_COMPANIES, rng)
    const state = _pick(_STATES, rng)
    const phone = _phone(rng)
    const type = _pick(_ACCOUNT_TYPES, rng)
    const id = `A-PAD-${String(i).padStart(3, '0')}`
    /*
      Two side-effects of the sequential `_padRng` calls above:
      (1) every synthetic account derives its full payload from
      the same seeded stream, so a given index always renders
      with the same company / state / type; (2) the seed prefix
      (`account-`) means leads, accounts, and contacts never
      collide on the same seeds even when they fall back to the
      same banks.
    */
    SAMPLE_ACCOUNTS.push({
      id,
      name: company,
      billingState: state,
      phone,
      type,
      panel: {
        id,
        name: company,
        type:
          type === 'Customer'
            ? 'Customer - Direct'
            : type === 'Prospect'
              ? 'Prospect'
              : 'Partner',
        industry: 'Technology',
        website: `${company.toLowerCase().replace(/[^a-z]/g, '')}.com`,
        phone,
        billingAddress: `${100 + Math.floor(rng() * 900)} Market St, ${state}`,
        annualRevenue: `$${10 + Math.floor(rng() * 290)}M`,
        employees: `${(100 + Math.floor(rng() * 4000)).toLocaleString('en-US')}`,
        owner: 'Geeta Joshi',
        ownerUrl: 'https://salesforce.com/user/geeta-joshi',
        parentAccount: '—',
        createdAt: _recentDate(rng),
        url: `https://salesforce.com/account/${id}`,
      },
    })
  }
}

/* -------- Contact generator + push ------------------------------------ */

const CONTACTS_TARGET_COUNT = 78
{
  const baseCount = SAMPLE_CONTACTS.length
  /*
    Pull account names from the (now padded) SAMPLE_ACCOUNTS list
    so every synthetic contact's `accountName` references a real
    account row — keeps the demo internally consistent even though
    we don't navigate from contact → account in the prototype.
  */
  const accountNames = SAMPLE_ACCOUNTS.map((a) => a.name)
  for (let i = baseCount; i < CONTACTS_TARGET_COUNT; i += 1) {
    const rng = _padRng(_padHashSeed(`contact-${i}`))
    const firstName = _pick(_FIRST_NAMES, rng)
    const lastName = _pick(_LAST_NAMES, rng)
    const name = `${firstName} ${lastName}`
    const accountName = _pick(accountNames, rng)
    const title = _pick(_TITLES, rng)
    const phone = _phone(rng)
    const email = _email(firstName, lastName)
    const owner = _pick(_CONTACT_OWNERS, rng)
    const id = `C-PAD-${String(i).padStart(3, '0')}`
    SAMPLE_CONTACTS.push({
      id,
      name,
      accountName,
      title,
      phone,
      email,
      owner,
      panel: {
        id,
        name,
        title,
        account: accountName,
        email,
        phone,
        mobile: _phone(rng),
        mailingAddress: `${100 + Math.floor(rng() * 900)} Mission St, ${_pick(_STATES, rng)}`,
        owner: owner.alias,
        department: _pick(['Operations', 'IT', 'Sales', 'Marketing', 'Finance', 'HR'], rng),
        createdAt: _recentDate(rng),
        url: `https://salesforce.com/contact/${id}`,
      },
    })
  }
}

/* -------------------------------------------------------------------------- */
/* Demo "new leads" batch (Simulate alert → Sales)                            */
/* -------------------------------------------------------------------------- */

/**
 * Static template for the 5 leads injected at the top of the My Leads
 * listview when the user simulates a Sales alert. Kept separate from
 * {@link SAMPLE_LEADS} so the demo batch always renders with the same
 * personas (and so the `id` collision with the static set is avoided
 * by using a different prefix).
 */
const NEW_LEADS_TEMPLATE: Omit<SalesListLead, 'isNew' | 'addedAt'>[] = [
  {
    id: 'L-NEW-1',
    name: 'Priya Ramanathan',
    title: 'Director of Revenue Operations',
    accountEngagementScore: 410,
    accountEngagementGrade: 'A',
    company: 'Northstar Robotics',
    phone: '(415) 555-0182',
    email: 'priya@northstarrobotics.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-NEW-1',
      name: 'Priya Ramanathan',
      firstName: 'Priya',
      lastName: 'Ramanathan',
      company: 'Northstar Robotics',
      title: 'Director of Revenue Operations',
      status: 'New',
      rating: 'Hot',
      source: 'Inbound — Web Form',
      email: 'priya@northstarrobotics.com',
      phone: '(415) 555-0182',
      website: 'northstarrobotics.com',
      industry: 'Robotics',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 480,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 9,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 9,
      accountEngagementScore: 410,
      accountEngagementGrade: 'A',
      totalLeadScore: 91,
      city: 'San Francisco',
      stateProvince: 'CA',
      country: 'US',
      url: 'https://salesforce.com/lead/L-NEW-1',
    },
  },
  {
    id: 'L-NEW-2',
    name: 'Marcus Bell',
    title: 'VP of Customer Experience',
    accountEngagementScore: 285,
    accountEngagementGrade: 'A-',
    company: 'Halcyon Health',
    phone: '(617) 555-0290',
    email: 'mbell@halcyonhealth.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-NEW-2',
      name: 'Marcus Bell',
      firstName: 'Marcus',
      lastName: 'Bell',
      company: 'Halcyon Health',
      title: 'VP of Customer Experience',
      status: 'New',
      rating: 'Warm',
      source: 'Partner Referral',
      email: 'mbell@halcyonhealth.com',
      phone: '(617) 555-0290',
      website: 'halcyonhealth.com',
      industry: 'Healthcare',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 1200,
      decisionMaker: true,
      decisionMakerScore: 8,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '3-6 Months',
      decisionTimeframeScore: 7,
      accountEngagementScore: 285,
      accountEngagementGrade: 'A-',
      totalLeadScore: 84,
      city: 'Boston',
      stateProvince: 'MA',
      country: 'US',
      url: 'https://salesforce.com/lead/L-NEW-2',
    },
  },
  {
    id: 'L-NEW-3',
    name: 'Sofia Alvarez',
    title: 'Head of Sales Enablement',
    accountEngagementScore: 360,
    accountEngagementGrade: 'A',
    company: 'Cobalt Logistics',
    phone: '(312) 555-0411',
    email: 'salvarez@cobaltlogistics.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-NEW-3',
      name: 'Sofia Alvarez',
      firstName: 'Sofia',
      lastName: 'Alvarez',
      company: 'Cobalt Logistics',
      title: 'Head of Sales Enablement',
      status: 'New',
      rating: 'Hot',
      source: 'Trade Show',
      email: 'salvarez@cobaltlogistics.com',
      phone: '(312) 555-0411',
      website: 'cobaltlogistics.com',
      industry: 'Logistics',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 2100,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 9,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 8,
      accountEngagementScore: 360,
      accountEngagementGrade: 'A',
      totalLeadScore: 88,
      city: 'Chicago',
      stateProvince: 'IL',
      country: 'US',
      url: 'https://salesforce.com/lead/L-NEW-3',
    },
  },
  {
    id: 'L-NEW-4',
    name: 'Ethan Cho',
    title: 'CTO',
    accountEngagementScore: 195,
    accountEngagementGrade: 'B+',
    company: 'Lumen Studios',
    phone: '(206) 555-0773',
    email: 'echo@lumenstudios.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-NEW-4',
      name: 'Ethan Cho',
      firstName: 'Ethan',
      lastName: 'Cho',
      company: 'Lumen Studios',
      title: 'CTO',
      status: 'New',
      rating: 'Warm',
      source: 'LinkedIn — Outbound',
      email: 'echo@lumenstudios.com',
      phone: '(206) 555-0773',
      website: 'lumenstudios.com',
      industry: 'Media',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 240,
      decisionMaker: true,
      decisionMakerScore: 8,
      hasBudget: false,
      hasBudgetScore: 5,
      decisionTimeframe: '3-6 Months',
      decisionTimeframeScore: 6,
      accountEngagementScore: 195,
      accountEngagementGrade: 'B+',
      totalLeadScore: 76,
      city: 'Seattle',
      stateProvince: 'WA',
      country: 'US',
      url: 'https://salesforce.com/lead/L-NEW-4',
    },
  },
  {
    id: 'L-NEW-5',
    name: 'Reagan O’Connell',
    title: 'CFO',
    accountEngagementScore: 240,
    accountEngagementGrade: 'A-',
    company: 'Marble Hospitality Group',
    phone: '(212) 555-0962',
    email: 'reagan@marblehospitality.com',
    status: 'Open',
    unreadByOwner: true,
    panel: {
      id: 'L-NEW-5',
      name: 'Reagan O’Connell',
      firstName: 'Reagan',
      lastName: 'O’Connell',
      company: 'Marble Hospitality Group',
      title: 'CFO',
      status: 'New',
      rating: 'Hot',
      source: 'Customer Marketing',
      email: 'reagan@marblehospitality.com',
      phone: '(212) 555-0962',
      website: 'marblehospitality.com',
      industry: 'Hospitality',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 3600,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 9,
      accountEngagementScore: 240,
      accountEngagementGrade: 'A-',
      totalLeadScore: 89,
      city: 'New York',
      stateProvince: 'NY',
      country: 'US',
      url: 'https://salesforce.com/lead/L-NEW-5',
    },
  },
]

/** Format a created-today date the way Salesforce displays it ("May 8, 2026"). */
function formatAddedDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Build a fresh batch of 5 demo Leads stamped with today's date and
 * `isNew: true` so the listview can mark them with the `NEW · Added …`
 * pill. Each call returns a new array (the `panel.createdAt` field is
 * threaded through so the right-rail detail panel also reflects
 * today's date).
 */
export function createDemoNewLeadsBatch(now: Date = new Date()): SalesListLead[] {
  const addedAt = formatAddedDate(now)
  return NEW_LEADS_TEMPLATE.map((tpl) => ({
    ...tpl,
    isNew: true,
    addedAt,
    panel: {
      ...tpl.panel,
      createdAt: addedAt,
    },
  }))
}

/* -------------------------------------------------------------------------- */
/* Demo dataset — 25 "Open" Opportunities surfaced by the Agentforce ·       */
/* "Pull all of my open opportunities" demo flow. Excludes Closed Won /      */
/* Closed Lost so every row qualifies as an open pipeline deal.              */
/* -------------------------------------------------------------------------- */

export const DEMO_OPEN_OPPORTUNITIES: SalesListOpportunity[] = [
  {
    id: 'OD-1001', name: 'Omega, Inc — Upgrade', accountName: 'Omega, Inc.',
    stage: 'Prospecting', forecastJudgement: 'COMMIT', closeDate: 'Nov 12, 2026',
    amount: '$1,350,000.00', score: 81,
    panel: {
      id: 'OD-1001', name: 'Omega, Inc — Upgrade', account: 'Omega, Inc.',
      accountUrl: 'https://salesforce.com/account/A-30004', stage: 'Prospecting',
      amount: '$1,350,000.00', closeDate: 'Nov 12, 2026',
      type: 'Existing Business — Expansion', probability: '40%',
      forecastCategory: 'Commit', owner: 'Alex McKinney',
      source: 'Customer Marketing', nextStep: 'Confirm budget with CFO.',
      createdAt: 'Apr 14, 2026', url: 'https://salesforce.com/opportunity/OD-1001',
    },
  },
  {
    id: 'OD-1002', name: 'Assurity - New Business', accountName: 'Assurity',
    stage: 'Needs Analysis', forecastJudgement: 'IN', closeDate: 'Sep 22, 2026',
    amount: '$210,000.00', score: 64,
    panel: {
      id: 'OD-1002', name: 'Assurity - New Business', account: 'Assurity',
      accountUrl: 'https://salesforce.com/account/A-ASSURITY', stage: 'Needs Analysis',
      amount: '$210,000.00', closeDate: 'Sep 22, 2026', type: 'New Business',
      probability: '30%', forecastCategory: 'Pipeline', owner: 'Amanda Sales',
      source: 'Customer Marketing', nextStep: 'Discovery call with security team.',
      createdAt: 'May 1, 2026', url: 'https://salesforce.com/opportunity/OD-1002',
    },
  },
  {
    id: 'OD-1003', name: 'Auracast Communications — Platform Expansion', accountName: 'Auracast Communications',
    stage: 'Negotiation', forecastJudgement: 'IN', closeDate: 'Jun 17, 2026',
    amount: '$395,500.00', score: 72,
    panel: {
      id: 'OD-1003', name: 'Auracast Communications — Platform Expansion', account: 'Auracast Communications',
      accountUrl: 'https://salesforce.com/account/A-90600', stage: 'Negotiation',
      amount: '$395,500.00', closeDate: 'Jun 17, 2026', type: 'Existing Business',
      probability: '70%', forecastCategory: 'Best Case', owner: 'David Sales',
      source: 'Field Marketing', nextStep: 'Schedule executive review with CFO.',
      createdAt: 'Mar 4, 2026', url: 'https://salesforce.com/opportunity/OD-1003',
    },
  },
  {
    id: 'OD-1004', name: 'Hertel Consulting — Pilot', accountName: 'Hertel Consulting',
    stage: 'Value Proposition', forecastJudgement: 'IN', closeDate: 'Jun 7, 2026',
    amount: '$35,000.00', score: 65,
    panel: {
      id: 'OD-1004', name: 'Hertel Consulting — Pilot', account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300', stage: 'Proposal',
      amount: '$35,000.00', closeDate: 'Jun 7, 2026', type: 'New Business',
      probability: '50%', forecastCategory: 'Pipeline', owner: 'David Sales',
      source: 'Web — Demo Request', nextStep: 'Send security questionnaire response.',
      createdAt: 'Feb 18, 2026', url: 'https://salesforce.com/opportunity/OD-1004',
    },
  },
  {
    id: 'OD-1005', name: 'Hertel Consulting — Migration', accountName: 'Hertel Consulting',
    stage: 'Negotiation', forecastJudgement: 'IN', closeDate: 'Jun 28, 2026',
    amount: '$246,000.00', score: 73,
    panel: {
      id: 'OD-1005', name: 'Hertel Consulting — Migration', account: 'Hertel Consulting',
      accountUrl: 'https://salesforce.com/account/A-90300', stage: 'Negotiation',
      amount: '$246,000.00', closeDate: 'Jun 28, 2026', type: 'Existing Business',
      probability: '70%', forecastCategory: 'Best Case', owner: 'David Sales',
      source: 'Field Marketing', nextStep: 'Lock SOW for the migration phase.',
      createdAt: 'Mar 30, 2026', url: 'https://salesforce.com/opportunity/OD-1005',
    },
  },
  {
    id: 'OD-1006', name: 'Omega Corporation — Platform Refresh', accountName: 'Omega Corporation',
    stage: 'Negotiation', forecastJudgement: 'IN', closeDate: 'May 24, 2026',
    amount: '$378,250.00', score: 76,
    panel: {
      id: 'OD-1006', name: 'Omega Corporation — Platform Refresh', account: 'Omega Corporation',
      accountUrl: 'https://salesforce.com/account/A-30004', stage: 'Negotiation',
      amount: '$378,250.00', closeDate: 'May 24, 2026', type: 'Existing Business',
      probability: '70%', forecastCategory: 'Best Case', owner: 'Geeta Joshi',
      source: 'Customer Marketing', nextStep: 'Get exec sponsor on board for renewal.',
      createdAt: 'Feb 28, 2026', url: 'https://salesforce.com/opportunity/OD-1006',
    },
  },
  {
    id: 'OD-1007', name: 'Northstar Robotics — Pilot Program', accountName: 'Northstar Robotics',
    stage: 'Qualification', forecastJudgement: 'IN', closeDate: 'Sep 4, 2026',
    amount: '$120,000.00', score: 58,
    panel: {
      id: 'OD-1007', name: 'Northstar Robotics — Pilot Program', account: 'Northstar Robotics',
      accountUrl: 'https://salesforce.com/account/A-NSR-001', stage: 'Qualification',
      amount: '$120,000.00', closeDate: 'Sep 4, 2026', type: 'New Business',
      probability: '30%', forecastCategory: 'Pipeline', owner: 'Geeta Joshi',
      source: 'Inbound — Web Form', nextStep: 'Schedule technical deep-dive.',
      createdAt: 'Apr 5, 2026', url: 'https://salesforce.com/opportunity/OD-1007',
    },
  },
  {
    id: 'OD-1008', name: 'Halcyon Health — EMR Integration', accountName: 'Halcyon Health',
    stage: 'Needs Analysis', forecastJudgement: 'IN', closeDate: 'Oct 18, 2026',
    amount: '$485,000.00', score: 69,
    panel: {
      id: 'OD-1008', name: 'Halcyon Health — EMR Integration', account: 'Halcyon Health',
      accountUrl: 'https://salesforce.com/account/A-HH-002', stage: 'Needs Analysis',
      amount: '$485,000.00', closeDate: 'Oct 18, 2026', type: 'New Business',
      probability: '40%', forecastCategory: 'Best Case', owner: 'Amanda Sales',
      source: 'Partner Referral', nextStep: 'Map workflows with clinical lead.',
      createdAt: 'Apr 12, 2026', url: 'https://salesforce.com/opportunity/OD-1008',
    },
  },
  {
    id: 'OD-1009', name: 'Cobalt Logistics — Fleet Rollout', accountName: 'Cobalt Logistics',
    stage: 'Proposal', forecastJudgement: 'IN', closeDate: 'Jul 31, 2026',
    amount: '$1,025,000.00', score: 79,
    panel: {
      id: 'OD-1009', name: 'Cobalt Logistics — Fleet Rollout', account: 'Cobalt Logistics',
      accountUrl: 'https://salesforce.com/account/A-CL-003', stage: 'Proposal',
      amount: '$1,025,000.00', closeDate: 'Jul 31, 2026', type: 'New Business',
      probability: '60%', forecastCategory: 'Commit', owner: 'David Sales',
      source: 'Trade Show', nextStep: 'Submit final proposal package.',
      createdAt: 'Mar 22, 2026', url: 'https://salesforce.com/opportunity/OD-1009',
    },
  },
  {
    id: 'OD-1010', name: 'Lumen Studios — Creative Suite', accountName: 'Lumen Studios',
    stage: 'Prospecting', forecastJudgement: 'OUT', closeDate: 'Nov 28, 2026',
    amount: '$72,500.00', score: 42,
    panel: {
      id: 'OD-1010', name: 'Lumen Studios — Creative Suite', account: 'Lumen Studios',
      accountUrl: 'https://salesforce.com/account/A-LS-004', stage: 'Prospecting',
      amount: '$72,500.00', closeDate: 'Nov 28, 2026', type: 'New Business',
      probability: '20%', forecastCategory: 'Pipeline', owner: 'Geeta Joshi',
      source: 'LinkedIn — Outbound', nextStep: 'Send case study.',
      createdAt: 'Apr 28, 2026', url: 'https://salesforce.com/opportunity/OD-1010',
    },
  },
  {
    id: 'OD-1011', name: 'Marble Hospitality — Property Suite', accountName: 'Marble Hospitality Group',
    stage: 'Negotiation', forecastJudgement: 'IN', closeDate: 'Jul 14, 2026',
    amount: '$612,000.00', score: 74,
    panel: {
      id: 'OD-1011', name: 'Marble Hospitality — Property Suite', account: 'Marble Hospitality Group',
      accountUrl: 'https://salesforce.com/account/A-MH-005', stage: 'Negotiation',
      amount: '$612,000.00', closeDate: 'Jul 14, 2026', type: 'New Business',
      probability: '70%', forecastCategory: 'Commit', owner: 'Geeta Joshi',
      source: 'Customer Marketing', nextStep: 'Negotiate multi-year discount.',
      createdAt: 'Mar 8, 2026', url: 'https://salesforce.com/opportunity/OD-1011',
    },
  },
  {
    id: 'OD-1012', name: 'Acuvea Services — Wellness Module', accountName: 'Acuvea Services',
    stage: 'Qualification', forecastJudgement: 'IN', closeDate: 'Sep 22, 2026',
    amount: '$185,000.00', score: 61,
    panel: {
      id: 'OD-1012', name: 'Acuvea Services — Wellness Module', account: 'Acuvea Services',
      accountUrl: 'https://salesforce.com/account/A-30001', stage: 'Qualification',
      amount: '$185,000.00', closeDate: 'Sep 22, 2026', type: 'Existing Business',
      probability: '30%', forecastCategory: 'Pipeline', owner: 'Geeta Joshi',
      source: 'Existing Customer', nextStep: 'Demo to operations team.',
      createdAt: 'Apr 18, 2026', url: 'https://salesforce.com/opportunity/OD-1012',
    },
  },
  {
    id: 'OD-1013', name: 'Elemensis Pharma — Compliance Add-on', accountName: 'Elemensis Pharma',
    stage: 'Proposal', forecastJudgement: 'IN', closeDate: 'Aug 9, 2026',
    amount: '$340,000.00', score: 70,
    panel: {
      id: 'OD-1013', name: 'Elemensis Pharma — Compliance Add-on', account: 'Elemensis Pharma',
      accountUrl: 'https://salesforce.com/account/A-30002', stage: 'Proposal',
      amount: '$340,000.00', closeDate: 'Aug 9, 2026', type: 'Existing Business',
      probability: '50%', forecastCategory: 'Best Case', owner: 'Amanda Sales',
      source: 'Existing Customer', nextStep: 'Finalize statement of work.',
      createdAt: 'Mar 14, 2026', url: 'https://salesforce.com/opportunity/OD-1013',
    },
  },
  {
    id: 'OD-1014', name: 'Hawksdale — Carrier Onboarding', accountName: 'Hawksdale',
    stage: 'Needs Analysis', forecastJudgement: 'IN', closeDate: 'Sep 30, 2026',
    amount: '$268,500.00', score: 66,
    panel: {
      id: 'OD-1014', name: 'Hawksdale — Carrier Onboarding', account: 'Hawksdale',
      accountUrl: 'https://salesforce.com/account/A-30003', stage: 'Needs Analysis',
      amount: '$268,500.00', closeDate: 'Sep 30, 2026', type: 'New Business',
      probability: '40%', forecastCategory: 'Best Case', owner: 'David Sales',
      source: 'Trade Show', nextStep: 'Map integration touchpoints.',
      createdAt: 'Mar 26, 2026', url: 'https://salesforce.com/opportunity/OD-1014',
    },
  },
  {
    id: 'OD-1015', name: 'Sereneva Systems — Platform Renewal', accountName: 'Sereneva Systems',
    stage: 'Negotiation', forecastJudgement: 'COMMIT', closeDate: 'Jun 30, 2026',
    amount: '$925,000.00', score: 82,
    panel: {
      id: 'OD-1015', name: 'Sereneva Systems — Platform Renewal', account: 'Sereneva Systems',
      accountUrl: 'https://salesforce.com/account/A-30005', stage: 'Negotiation',
      amount: '$925,000.00', closeDate: 'Jun 30, 2026', type: 'Renewal',
      probability: '80%', forecastCategory: 'Commit', owner: 'Geeta Joshi',
      source: 'Existing Customer', nextStep: 'Counter-sign final terms.',
      createdAt: 'Feb 12, 2026', url: 'https://salesforce.com/opportunity/OD-1015',
    },
  },
  {
    id: 'OD-1016', name: 'Datanet, Inc. — Analytics Tier', accountName: 'Datanet, Inc.',
    stage: 'Prospecting', forecastJudgement: 'IN', closeDate: 'Oct 24, 2026',
    amount: '$148,000.00', score: 55,
    panel: {
      id: 'OD-1016', name: 'Datanet, Inc. — Analytics Tier', account: 'Datanet, Inc.',
      accountUrl: 'https://salesforce.com/account/A-90100', stage: 'Prospecting',
      amount: '$148,000.00', closeDate: 'Oct 24, 2026', type: 'New Business',
      probability: '20%', forecastCategory: 'Pipeline', owner: 'Alexa Sales',
      source: 'Web — Demo Request', nextStep: 'Schedule discovery.',
      createdAt: 'Apr 22, 2026', url: 'https://salesforce.com/opportunity/OD-1016',
    },
  },
  {
    id: 'OD-1017', name: 'Qmotion, Inc. — Edge Sensor Pack', accountName: 'Qmotion, Inc.',
    stage: 'Qualification', forecastJudgement: 'IN', closeDate: 'Sep 12, 2026',
    amount: '$92,000.00', score: 57,
    panel: {
      id: 'OD-1017', name: 'Qmotion, Inc. — Edge Sensor Pack', account: 'Qmotion, Inc.',
      accountUrl: 'https://salesforce.com/account/A-90400', stage: 'Qualification',
      amount: '$92,000.00', closeDate: 'Sep 12, 2026', type: 'New Business',
      probability: '30%', forecastCategory: 'Pipeline', owner: 'Jeremy Sales',
      source: 'Conference', nextStep: 'Send pricing sheet.',
      createdAt: 'Apr 9, 2026', url: 'https://salesforce.com/opportunity/OD-1017',
    },
  },
  {
    id: 'OD-1018', name: 'Primewalk International — Localization', accountName: 'Primewalk International',
    stage: 'Proposal', forecastJudgement: 'IN', closeDate: 'Aug 1, 2026',
    amount: '$214,500.00', score: 63,
    panel: {
      id: 'OD-1018', name: 'Primewalk International — Localization', account: 'Primewalk International',
      accountUrl: 'https://salesforce.com/account/A-90500', stage: 'Proposal',
      amount: '$214,500.00', closeDate: 'Aug 1, 2026', type: 'New Business',
      probability: '50%', forecastCategory: 'Best Case', owner: 'Alexa Sales',
      source: 'Partner Referral', nextStep: 'Walk through pricing in EUR.',
      createdAt: 'Mar 16, 2026', url: 'https://salesforce.com/opportunity/OD-1018',
    },
  },
  {
    id: 'OD-1019', name: 'Unesis — Treasury Cloud', accountName: 'Unesis',
    stage: 'Negotiation', forecastJudgement: 'COMMIT', closeDate: 'Jul 8, 2026',
    amount: '$556,000.00', score: 77,
    panel: {
      id: 'OD-1019', name: 'Unesis — Treasury Cloud', account: 'Unesis',
      stage: 'Negotiation', amount: '$556,000.00', closeDate: 'Jul 8, 2026',
      type: 'New Business', probability: '75%', forecastCategory: 'Commit',
      owner: 'Geeta Joshi', source: 'Conference',
      nextStep: 'Align with treasury operations team.',
      createdAt: 'Mar 2, 2026', url: 'https://salesforce.com/opportunity/OD-1019',
    },
  },
  {
    id: 'OD-1020', name: 'Execuevo — Marketing Cloud Upgrade', accountName: 'Execuevo',
    stage: 'Qualification', forecastJudgement: 'IN', closeDate: 'Sep 18, 2026',
    amount: '$167,000.00', score: 60,
    panel: {
      id: 'OD-1020', name: 'Execuevo — Marketing Cloud Upgrade', account: 'Execuevo',
      stage: 'Qualification', amount: '$167,000.00', closeDate: 'Sep 18, 2026',
      type: 'Existing Business', probability: '30%', forecastCategory: 'Pipeline',
      owner: 'Amanda Sales', source: 'Existing Customer',
      nextStep: 'Confirm sponsor and timing.',
      createdAt: 'Apr 11, 2026', url: 'https://salesforce.com/opportunity/OD-1020',
    },
  },
  {
    id: 'OD-1021', name: 'Tanix Corporation — Service Tier', accountName: 'Tanix Corporation',
    stage: 'Prospecting', forecastJudgement: 'OUT', closeDate: 'Nov 6, 2026',
    amount: '$58,000.00', score: 41,
    panel: {
      id: 'OD-1021', name: 'Tanix Corporation — Service Tier', account: 'Tanix Corporation',
      stage: 'Prospecting', amount: '$58,000.00', closeDate: 'Nov 6, 2026',
      type: 'New Business', probability: '15%', forecastCategory: 'Pipeline',
      owner: 'David Sales', source: 'LinkedIn — Outbound',
      nextStep: 'Confirm budget.',
      createdAt: 'May 2, 2026', url: 'https://salesforce.com/opportunity/OD-1021',
    },
  },
  {
    id: 'OD-1022', name: 'Demics International — Pricing Engine', accountName: 'Demics International',
    stage: 'Needs Analysis', forecastJudgement: 'IN', closeDate: 'Oct 7, 2026',
    amount: '$298,000.00', score: 68,
    panel: {
      id: 'OD-1022', name: 'Demics International — Pricing Engine', account: 'Demics International',
      stage: 'Needs Analysis', amount: '$298,000.00', closeDate: 'Oct 7, 2026',
      type: 'New Business', probability: '40%', forecastCategory: 'Best Case',
      owner: 'Geeta Joshi', source: 'Trade Show',
      nextStep: 'Validate price model with CFO.',
      createdAt: 'Mar 28, 2026', url: 'https://salesforce.com/opportunity/OD-1022',
    },
  },
  {
    id: 'OD-1023', name: 'Inonda Consulting — Discovery Workshop', accountName: 'Inonda Consulting',
    stage: 'Qualification', forecastJudgement: 'IN', closeDate: 'Aug 14, 2026',
    amount: '$78,500.00', score: 52,
    panel: {
      id: 'OD-1023', name: 'Inonda Consulting — Discovery Workshop', account: 'Inonda Consulting',
      stage: 'Qualification', amount: '$78,500.00', closeDate: 'Aug 14, 2026',
      type: 'New Business', probability: '25%', forecastCategory: 'Pipeline',
      owner: 'Geeta Joshi', source: 'Web — Demo Request',
      nextStep: 'Send statement of work draft.',
      createdAt: 'Apr 25, 2026', url: 'https://salesforce.com/opportunity/OD-1023',
    },
  },
]
/*
  My Opportunities target = 23 (Jun 15, 2026 design feedback).
  Earlier iterations seeded 25 (OD-1001 → OD-1025); the trailing
  two BluePeak + Astro Radio rows were trimmed when the target
  count was pulled in.  Drop them from the literal rather than
  silencing via slice() so the array length matches the count
  surfaced in the listview header at zero runtime cost.
*/

/* -------------------------------------------------------------------------- */
/* New-record factory                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Build a `SalesListOpportunity` from the raw `Record<string, string>`
 * payload emitted by the `NewRecordModal` opportunity form.  Called by
 * the SalesforceAppStage save handler so a fresh New Opportunity can
 * be prepended to the Agentforce listview card without forcing every
 * host to re-implement the same string → display-format projection
 * (USD amount formatting, ISO date → `Mmm d, yyyy`, sensible panel
 * defaults).  All inputs are tolerant of empty / missing values so a
 * partial save still produces a renderable row.
 */
export function createNewOpportunityFromValues(
  values: Record<string, string>,
): SalesListOpportunity {
  const name = values['name']?.trim() || 'New Opportunity'
  const accountName = values['account']?.trim() || ''
  const stageInput = values['stage']?.trim()
  const stage: SalesforceOpportunityStage = (
    [
      'Prospecting',
      'Qualification',
      'Needs Analysis',
      'Value Proposition',
      'Proposal',
      'Negotiation',
      'Closed Won',
      'Closed Lost',
    ] as const
  ).includes(stageInput as SalesforceOpportunityStage)
    ? (stageInput as SalesforceOpportunityStage)
    : 'Prospecting'

  /* Modal date input is an ISO `yyyy-mm-dd`; the rest of the app
   * stores + renders dates as `Mmm d, yyyy`.  Run the conversion
   * here so the listview / panel never have to special-case. */
  const closeDate = (() => {
    const raw = values['closeDate']?.trim() || ''
    if (!raw) return ''
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
    if (!match) return raw
    const [, y, m, d] = match
    const date = new Date(Number(y), Number(m) - 1, Number(d))
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  })()

  /* Currency formatting — the modal collects a bare number string
   * (`<input type="number">`); the listview + panel render it as
   * USD with thousands separators + two decimals so it visually
   * aligns with the rest of the Amount column. */
  const amount = (() => {
    const raw = values['amount']?.trim() || ''
    if (!raw) return '$0.00'
    const numeric = Number(raw.replace(/[^0-9.-]/g, ''))
    if (!Number.isFinite(numeric)) return raw
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numeric)
  })()

  /* Stable, sortable id derived from epoch ms so newer demo
   * records always sort above legacy seed data when sorted by id. */
  const id = `OD-NEW-${Date.now()}`
  const createdAt = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return {
    id,
    name,
    accountName,
    stage,
    forecastJudgement: 'IN',
    closeDate,
    amount,
    score: 50,
    panel: {
      id,
      name,
      account: accountName,
      stage,
      amount,
      closeDate,
      type: 'New Business',
      probability: '30%',
      forecastCategory: 'Pipeline',
      owner: 'Geeta Joshi',
      source: 'Manual entry',
      nextStep: '',
      createdAt,
      url: `https://salesforce.com/opportunity/${id}`,
    },
  }
}

/**
 * Build a `SalesListOpportunity` listview row from an
 * Agentforce-drafted `SalesforceOpportunityCard` preview.  Used by
 * the Accenture-only "Julie Sweet's Sweet Day" walkthrough's
 * Scene 4: the user clicks Confirm on the
 * `opportunity-pending-confirm` bubble, the host calls this
 * helper to convert the preview into the row shape, and prepends
 * it to the shared `extraNewOpportunities` source so it appears
 * at the top of every Opportunities listview (mirrors how
 * {@link createNewOpportunityFromValues} promotes records saved
 * via the NewRecordModal flow).
 *
 * The preview already carries display-formatted values (amount as
 * "$X,XXX.00", date as "Mmm d, yyyy") so this helper is mostly a
 * shape-mapping projection — no conversion required.  Fills in
 * sensible defaults for the row-only fields the listview shows
 * (forecastJudgement, score) and propagates the preview's id +
 * URL so a follow-up "click to drill in" reaches the same record
 * the panel was minted from.
 */
export function createSalesListOpportunityFromPreview(
  preview: SalesforceOpportunityCard,
): SalesListOpportunity {
  return {
    id: preview.id,
    name: preview.name,
    accountName: preview.account ?? '',
    stage: preview.stage ?? 'Prospecting',
    forecastJudgement: 'IN',
    closeDate: preview.closeDate ?? '',
    amount: preview.amount ?? '$0.00',
    score: 60,
    panel: { ...preview },
  }
}

/* -------------------------------------------------------------------------- */
/* Long-tail object catalog                                                   */
/*                                                                            */
/* Powers the "All List Views" dropdown in the Sales tab's object picker      */
/* (see SalesforceSalesStage > AllListViewsDropdown). Order + spelling are    */
/* intentionally lifted from the Salesforce default-org list-view switcher    */
/* (alphabetical), so the prototype reads as real to a Salesforce admin.      */
/* -------------------------------------------------------------------------- */

export type LongTailObject = {
  /** URL-safe slug used as React key, picker key, and stub-row seed. */
  id: string
  /** Singular label (e.g. "Apex Class") — used in stub row names. */
  label: string
  /** Plural label (e.g. "Apex Classes") — used in the picker + header title. */
  pluralLabel: string
}

export const LONG_TAIL_OBJECT_CATALOG: LongTailObject[] = [
  { id: 'account-balance-snapshots', label: 'Account Balance Snapshot', pluralLabel: 'Account Balance Snapshots' },
  { id: 'account-plan-objective-measures', label: 'Account Plan Objective Measure', pluralLabel: 'Account Plan Objective Measures' },
  { id: 'account-plan-objectives', label: 'Account Plan Objective', pluralLabel: 'Account Plan Objectives' },
  { id: 'annual-emissions-reduction-targets', label: 'Annual Emissions Reduction Target', pluralLabel: 'Annual Emissions Reduction Targets' },
  { id: 'apex-classes', label: 'Apex Class', pluralLabel: 'Apex Classes' },
  { id: 'apex-triggers', label: 'Apex Trigger', pluralLabel: 'Apex Triggers' },
  { id: 'applications', label: 'Application', pluralLabel: 'Applications' },
  { id: 'appointment-bundle-configs', label: 'Appointment Bundle Config', pluralLabel: 'Appointment Bundle Configs' },
  { id: 'appointment-bundle-policies', label: 'Appointment Bundle Policy', pluralLabel: 'Appointment Bundle Policies' },
  { id: 'appointment-dependencies', label: 'Appointment Dependency', pluralLabel: 'Appointment Dependencies' },
  { id: 'asset-action-sources', label: 'Asset Action Source', pluralLabel: 'Asset Action Sources' },
  { id: 'asset-actions', label: 'Asset Action', pluralLabel: 'Asset Actions' },
  { id: 'assets', label: 'Asset', pluralLabel: 'Assets' },
  { id: 'cadences', label: 'Cadence', pluralLabel: 'Cadences' },
  { id: 'calculated-insights', label: 'Calculated Insight', pluralLabel: 'Calculated Insights' },
  { id: 'calculation-matrix-rows', label: 'Calculation Matrix Row', pluralLabel: 'Calculation Matrix Rows' },
  { id: 'calculation-procedures', label: 'Calculation Procedure', pluralLabel: 'Calculation Procedures' },
  { id: 'calendars', label: 'Calendar', pluralLabel: 'Calendars' },
  { id: 'campaigns', label: 'Campaign', pluralLabel: 'Campaigns' },
  { id: 'cases', label: 'Case', pluralLabel: 'Cases' },
  { id: 'carbon-emissions-scope-allocations-1', label: 'Carbon Emissions Scope Allocation', pluralLabel: 'Carbon Emissions Scope Allocations (Direct)' },
  { id: 'carbon-emissions-scope-allocations-2', label: 'Carbon Emissions Scope Allocation', pluralLabel: 'Carbon Emissions Scope Allocations (Indirect)' },
  { id: 'data-transforms', label: 'Data Transform', pluralLabel: 'Data Transforms' },
  { id: 'datasets', label: 'Dataset', pluralLabel: 'Datasets' },
  { id: 'debit-note-allocations', label: 'Debit Note Allocation', pluralLabel: 'Debit Note Allocations (Invoices)' },
  { id: 'debit-note-lines', label: 'Debit Note Line', pluralLabel: 'Debit Note Lines' },
  { id: 'debit-notes', label: 'Debit Note', pluralLabel: 'Debit Notes' },
  { id: 'decision-matrices', label: 'Decision Matrix', pluralLabel: 'Decision Matrices' },
  { id: 'decision-table-csv-datas', label: 'Decision Table CSV data', pluralLabel: 'Decision Table CSV datas' },
  { id: 'derived-prices', label: 'Derived Price', pluralLabel: 'Derived Prices' },
  { id: 'einstein-discovery-models', label: 'Einstein Discovery Model', pluralLabel: 'Einstein Discovery Models' },
  { id: 'email-templates', label: 'Email Template', pluralLabel: 'Email Templates' },
  { id: 'events', label: 'Event', pluralLabel: 'Events' },
  { id: 'forecasting-quotas', label: 'Forecasting Quota', pluralLabel: 'Forecasting Quotas' },
  { id: 'list-emails', label: 'List Email', pluralLabel: 'List Emails' },
  { id: 'orders', label: 'Order', pluralLabel: 'Orders' },
  { id: 'price-books', label: 'Price Book', pluralLabel: 'Price Books' },
  { id: 'products', label: 'Product', pluralLabel: 'Products' },
  { id: 'quotes', label: 'Quote', pluralLabel: 'Quotes' },
  { id: 'reports', label: 'Report', pluralLabel: 'Reports' },
  { id: 'tasks', label: 'Task', pluralLabel: 'Tasks' },
]

/* -------------------------------------------------------------------------- */
/* Stub rows for long-tail listviews                                          */
/*                                                                            */
/* Each picked long-tail object renders 12 deterministic placeholder rows     */
/* (Name / Created Date / Owner). Determinism is achieved with a small        */
/* string-hashed PRNG seeded on `object.id` so the same object always         */
/* produces the same rows across renders (no `Math.random()` jitter between   */
/* mounts).                                                                   */
/* -------------------------------------------------------------------------- */

export type LongTailStubRow = {
  id: string
  name: string
  createdDate: string
  owner: string
}

const STUB_OWNERS = [
  'Alex McKinney',
  'Geeta Joshi',
  'Priya Patel',
  'Marcus Wang',
  'Sofia Hernandez',
  'Jordan Reyes',
] as const

/* Tiny deterministic PRNG so a given object always yields the same rows. */
function hashSeed(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0
  }
  return Math.abs(hash) || 1
}

function mulberry32(seed: number): () => number {
  let t = seed
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function generateStubRows(object: LongTailObject, count = 12): LongTailStubRow[] {
  const rng = mulberry32(hashSeed(object.id))
  const out: LongTailStubRow[] = []
  for (let i = 0; i < count; i += 1) {
    /* Day in the trailing ~120 days so dates look realistic and sortable. */
    const daysAgo = Math.floor(rng() * 120)
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)
    const createdDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    const owner = STUB_OWNERS[Math.floor(rng() * STUB_OWNERS.length)]
    out.push({
      id: `${object.id}-${i + 1}`,
      name: `${object.label} ${i + 1}`,
      createdDate,
      owner,
    })
  }
  return out
}

