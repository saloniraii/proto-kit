/**
 * Hardcoded Tableau Next prototype demos — paste `tableau.next/{metric|viz|dashboard}/{slug}` to unfurl.
 * Expand Figma-aligned layouts in TableauUnfurlCard + TableauMetricStageView mock bodies.
 */

export type MetricDeltaTone = 'positive' | 'negative' | 'neutral'

export type TimeRangeOptionLabel =
  | 'Previous Year'
  | 'Year to Date'
  | 'Previous Quarter'
  | 'Previous Month'
  | 'Last 90 days'
  | 'Last 7 days'

export type MetricStageComparison = {
  label: string
  value: string
  tone?: MetricDeltaTone
}

export type MetricMock = {
  kind: 'metric'
  slug: string
  card: {
    title: string
    subtitle: string
    headline: string
    deltaLabel: string
    deltaTone: MetricDeltaTone
    insightLine: string
    defaultTimeRange: TimeRangeOptionLabel
    /** Which sparkline curve preset to use (matches TableauUnfurlCard TIME_RANGE_OPTIONS keys) */
    sparkTimeRangeForCurve: TimeRangeOptionLabel
  }
  stage: {
    valueLabel: string
    headlineValue: string
    comparisons: MetricStageComparison[]
    insights: string
    breakdownTitle: string
    breakdownRows: Array<{ name: string; frac: number }>
    sidebarFilters: Array<[string, string]>
    sidebarTitle: string
  }
}

export type VizMock = {
  kind: 'viz'
  slug: string
  card: {
    title: string
    subtitle: string
    teaser: string
  }
  stage: {
    subtitle: string
    chartTitle: string
    caption: string
    legendLabels: string[]
    /** Simple bar heights 0–1 for mock viz */
    bars: Array<{ label: string; h: number }>
  }
}

export type DashboardMock = {
  kind: 'dashboard'
  slug: string
  card: {
    title: string
    subtitle: string
    teaser: string
  }
  stage: {
    subtitle: string
    sheetTabs: string[]
    tiles: Array<{ title: string; value: string; hint: string }>
    caption: string
    sidebarFilters: Array<[string, string]>
  }
}

export type TableauMockDefinition = MetricMock | VizMock | DashboardMock

export const TABLEAU_PROTOTYPE_MOCKS: Record<string, TableauMockDefinition> = {
  /* —— Metrics (4) —— */
  'north-star-arr': {
    kind: 'metric',
    slug: 'north-star-arr',
    card: {
      title: 'Net New ARR',
      subtitle: 'Quarter to Date · Global',
      headline: '$4.2M',
      deltaLabel: '+18.4% vs prior quarter',
      deltaTone: 'positive',
      insightLine: 'Enterprise expansion drove most of the lift vs last quarter.',
      defaultTimeRange: 'Year to Date',
      sparkTimeRangeForCurve: 'Year to Date',
    },
    stage: {
      valueLabel: 'Value',
      headlineValue: '$4.2M',
      comparisons: [
        { label: 'vs prior quarter to date', value: '+18.4%', tone: 'positive' },
        { label: 'vs same quarter last year', value: '+9.1%', tone: 'positive' },
      ],
      insights:
        'Growth concentrated in Manufacturing and Technology; SMB segment softened slightly. Pulse suggests monitoring churn in cohort B.',
      breakdownTitle: 'Contribution by segment',
      breakdownRows: [
        { name: 'Enterprise', frac: 0.52 },
        { name: 'Growth', frac: 0.31 },
        { name: 'SMB', frac: 0.17 },
      ],
      sidebarTitle: 'Pulse filters',
      sidebarFilters: [
        ['Segment', 'All'],
        ['Region', 'Global'],
        ['Scenario', 'Actual'],
      ],
    },
  },

  'pipeline-health': {
    kind: 'metric',
    slug: 'pipeline-health',
    card: {
      title: 'Weighted Pipeline Coverage',
      subtitle: 'Rolling 90 days · Sales',
      headline: '3.1×',
      deltaLabel: '−0.2× vs goal (3.3×)',
      deltaTone: 'negative',
      insightLine: 'Coverage dipped as late-stage deals closed without sufficient backfill.',
      defaultTimeRange: 'Last 90 days',
      sparkTimeRangeForCurve: 'Last 90 days',
    },
    stage: {
      valueLabel: 'Coverage ratio',
      headlineValue: '3.1×',
      comparisons: [
        { label: 'vs quarterly goal', value: '−0.2×', tone: 'negative' },
        { label: 'vs prior 90 days', value: '+0.1×', tone: 'positive' },
      ],
      insights:
        'New pipeline creation slowed in weeks 10–11; marketing-sourced pipeline partially offset outbound weakness.',
      breakdownTitle: 'Coverage by stage',
      breakdownRows: [
        { name: 'Qualified', frac: 0.38 },
        { name: 'Proposal', frac: 0.34 },
        { name: 'Negotiation', frac: 0.28 },
      ],
      sidebarTitle: 'Pulse filters',
      sidebarFilters: [
        ['Territory', 'NAMER'],
        ['Team', 'Enterprise Core'],
        ['Forecast category', 'Best case + Commit'],
      ],
    },
  },

  'customer-churn-risk': {
    kind: 'metric',
    slug: 'customer-churn-risk',
    card: {
      title: 'Accounts at churn risk',
      subtitle: 'Last 30 days · Customer Success',
      headline: '127',
      deltaLabel: '+14 accounts vs prior month',
      deltaTone: 'negative',
      insightLine: 'Renewal concentration in Healthcare linked to slower adoption milestones.',
      defaultTimeRange: 'Previous Month',
      sparkTimeRangeForCurve: 'Previous Month',
    },
    stage: {
      valueLabel: 'At-risk accounts',
      headlineValue: '127',
      comparisons: [
        { label: 'vs prior month', value: '+14', tone: 'negative' },
        { label: 'vs goal threshold', value: '+32', tone: 'negative' },
      ],
      insights:
        'Risk signals correlate with stalled onboarding after day 45; prioritized outreach list updated in Pulse.',
      breakdownTitle: 'Risk concentration',
      breakdownRows: [
        { name: 'Healthcare', frac: 0.41 },
        { name: 'Retail', frac: 0.29 },
        { name: 'Other', frac: 0.3 },
      ],
      sidebarTitle: 'Pulse filters',
      sidebarFilters: [
        ['Pulse score', '> 70'],
        ['Subscription', 'Annual'],
        ['Owner', 'CS Central'],
      ],
    },
  },

  'expansion-arr': {
    kind: 'metric',
    slug: 'expansion-arr',
    card: {
      title: 'Expansion ARR velocity',
      subtitle: 'Trailing 12 months · AMER',
      headline: '$812K',
      deltaLabel: '+6.2% vs trailing year',
      deltaTone: 'positive',
      insightLine: 'Upsell motion strongest where usage seats exceeded contracted by 15%+.',
      defaultTimeRange: 'Previous Year',
      sparkTimeRangeForCurve: 'Previous Year',
    },
    stage: {
      valueLabel: 'Expansion ARR',
      headlineValue: '$812K',
      comparisons: [
        { label: 'vs prior TTM', value: '+6.2%', tone: 'positive' },
        { label: 'vs regional target', value: '+2.8%', tone: 'positive' },
      ],
      insights:
        'Attach-rate for Analytics add-on doubled in Financial Services; consider highlighting in next QBR cadence.',
      breakdownTitle: 'Expansion by motion',
      breakdownRows: [
        { name: 'Upsell', frac: 0.54 },
        { name: 'Cross-sell', frac: 0.31 },
        { name: 'Usage uplift', frac: 0.15 },
      ],
      sidebarTitle: 'Pulse filters',
      sidebarFilters: [
        ['Industry', 'Financial Services'],
        ['Motion', 'All'],
        ['Region', 'AMER'],
      ],
    },
  },

  /* —— Vizzes (2) —— */
  'regional-performance': {
    kind: 'viz',
    slug: 'regional-performance',
    card: {
      title: 'Regional revenue performance',
      subtitle: 'Visualization · FY buckets',
      teaser: 'YoY comparison by geo — drill by region in full view.',
    },
    stage: {
      subtitle: 'Workbook · Sales Compass',
      chartTitle: 'Revenue by region (YoY %)',
      caption:
        'Prototype interaction: hover bars highlights segment; filters are cosmetic only. Align with Tableau Pulse detail layout.',
      legendLabels: ['AMER', 'EMEA', 'APAC', 'LATAM'],
      bars: [
        { label: 'AMER', h: 0.92 },
        { label: 'EMEA', h: 0.71 },
        { label: 'APAC', h: 0.64 },
        { label: 'LATAM', h: 0.48 },
      ],
    },
  },

  'support-tickets-trend': {
    kind: 'viz',
    slug: 'support-tickets-trend',
    card: {
      title: 'Support backlog trend',
      subtitle: 'Visualization · Ops',
      teaser: 'Weekly backlog vs SLA target — spikes annotated for launch windows.',
    },
    stage: {
      subtitle: 'Workbook · Customer Ops',
      chartTitle: 'Open tickets (weekly)',
      caption:
        'Synthetic trend for UX review: peak aligns with patch release cadence — use Explore in Tableau for production data.',
      legendLabels: ['Backlog', 'SLA threshold'],
      bars: [
        { label: 'W1', h: 0.45 },
        { label: 'W2', h: 0.62 },
        { label: 'W3', h: 0.55 },
        { label: 'W4', h: 0.78 },
        { label: 'W5', h: 0.52 },
        { label: 'W6', h: 0.41 },
      ],
    },
  },

  /* —— Dashboards (2) —— */
  'sales-overview': {
    kind: 'dashboard',
    slug: 'sales-overview',
    card: {
      title: 'Sales Overview',
      subtitle: 'Executive dashboard · FY25',
      teaser: 'Pipeline, win rate, and attainment — staged layout for Teams unfurl demo.',
    },
    stage: {
      subtitle: 'Dashboard · FY25 Operating Review',
      sheetTabs: ['Summary', 'Pipe gen', 'Rep view'],
      tiles: [
        { title: 'Quarter attainment', value: '94%', hint: 'vs 100% goal' },
        { title: 'Weighted pipe', value: '$48M', hint: '+6% QoQ' },
        { title: 'Avg deal size', value: '$172K', hint: 'Enterprise only' },
        { title: 'Win rate', value: '31%', hint: 'Last 90 days' },
      ],
      caption:
        'Tiles are representative composition for stakeholder walkthrough — filters sync only in mock UI.',
      sidebarFilters: [
        ['Fiscal year', 'FY25'],
        ['Territory', 'Worldwide'],
        ['Segment', 'All'],
      ],
    },
  },

  'marketing-attribution': {
    kind: 'dashboard',
    slug: 'marketing-attribution',
    card: {
      title: 'Marketing attribution overview',
      subtitle: 'Demand gen · Hybrid model',
      teaser: 'Channel mix + influenced pipeline snapshot.',
    },
    stage: {
      subtitle: 'Dashboard · Attribution lab',
      sheetTabs: ['Overview', 'Channels', 'Campaigns'],
      tiles: [
        { title: 'Inbound share', value: '42%', hint: 'vs outbound' },
        { title: 'MQL → SQL', value: '37%', hint: 'Last quarter' },
        { title: 'Pipeline influenced', value: '$22M', hint: 'Marketing touch' },
        { title: 'CAC estimate', value: '$9.4K', hint: 'Blended' },
      ],
      caption:
        'Mock dashboard grid for Teams × Tableau narrative; replace tiles with embedded sheets when wired to Cloud.',
      sidebarFilters: [
        ['Model', 'Hybrid MTA'],
        ['Region', 'NA + EU'],
        ['Period', 'QTD'],
      ],
    },
  },
}

export function getPrototypeTableauMock(slug: string): TableauMockDefinition | undefined {
  return TABLEAU_PROTOTYPE_MOCKS[slug]
}

/** Paste these in chat (with https://). */
export const TABLEAU_PROTOTYPE_INVOCATION_URLS = [
  'https://tableau.next/metric/north-star-arr',
  'https://tableau.next/metric/pipeline-health',
  'https://tableau.next/metric/customer-churn-risk',
  'https://tableau.next/metric/expansion-arr',
  'https://tableau.next/viz/regional-performance',
  'https://tableau.next/viz/support-tickets-trend',
  'https://tableau.next/dashboard/sales-overview',
  'https://tableau.next/dashboard/marketing-attribution',
] as const
