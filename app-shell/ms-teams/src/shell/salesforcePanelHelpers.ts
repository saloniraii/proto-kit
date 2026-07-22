/**
 * Pure helpers shared by the Salesforce record detail panels
 * (Lead / Account / Contact / Opportunity). Kept in their own
 * module so the React component file (`SalesforceRecordDetailShell`)
 * can satisfy the `react-refresh/only-export-components` rule.
 */

import type { SalesforceAccountCard, SalesforceAccountPlanCard } from './chatTypes'

export function ownerInitials(name?: string): string {
  if (!name) return ''
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function ensureWebsiteHref(site: string): string {
  return /^https?:\/\//i.test(site) ? site : `https://${site}`
}

/**
 * Synthesize a full Account Plan from an Account record so every
 * Account surface (right-rail panel or task-module modal) can render
 * the Account Plan tab with plausible content — even when no
 * explicit plan was passed in (e.g. opening from the Sales tab
 * listview row, or from any Account unfurl that doesn't carry a
 * plan payload). The synthesized plan covers the full Account Plan
 * canvas the panel renders: highlight strip (Annual revenue /
 * Employees / Industry), Account Vision, Strategic Priorities,
 * Customer KPIs / Challenges, Industry Trends, and a SWOT 2x2 grid
 * — all parameterized by the Account's name and industry so the
 * copy reads sensibly across records.
 */
export function derivePlanFromAccount(account: SalesforceAccountCard): SalesforceAccountPlanCard {
  const accountName = account.name
  const industry = account.industry ?? 'their industry'
  return {
    id: `${account.id}-plan`,
    name: `${accountName} Account Plan`,
    account: accountName,
    accountUrl: account.url,
    status: 'In Progress',
    annualRevenue: account.annualRevenue,
    employees: account.employees,
    industry: account.industry,
    vision:
      `Become ${accountName}'s strategic platform of choice — replacing legacy point ` +
      `solutions with always-on visibility, so the team can act on signals in hours instead ` +
      `of weeks.`,
    strategicPriorities: [
      `Land a meaningful pilot inside ${accountName} this fiscal year`,
      'Standardize on a unified analytics + workflow layer across business units',
      'Reduce reliance on legacy spreadsheets and manual reporting',
    ],
    customerKpis: [
      'Time-to-first-insight under 30 days from kickoff',
      'Expand from 1 BU to 3+ within the first 12 months',
      'Lift end-user weekly active usage by 25% post-rollout',
    ],
    customerChallenges: [
      'Legacy systems lack real-time visibility into operational signals',
      'Cross-functional analytics owned by multiple vendors today',
    ],
    industryTrends: [
      `${industry} consolidating onto unified data platforms`,
      'AI-driven workflows becoming a competitive baseline',
    ],
    strengths: [
      `Established executive sponsorship inside ${accountName}`,
      'Existing infrastructure compatible with our connectors',
    ],
    weaknesses: [
      'Limited internal data engineering bandwidth',
      'Procurement gates on sub-$50K spend at multiple steps',
    ],
    opportunities: [
      `Expand into adjacent ${accountName} business units next FY`,
      'Reference customer for the broader segment cohort',
    ],
    threats: [
      'Incumbent BI vendor renewing with aggressive discounting',
      'Macro headwinds in the customer base',
    ],
    owner: account.owner,
    ownerUrl: account.ownerUrl,
    createdAt: account.createdAt,
    url: `${account.url}/account-plan`,
    accountRecord: account,
  }
}
