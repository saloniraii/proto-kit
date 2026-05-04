export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaDirection: 'up' | 'down' | 'flat';
  subtitle: string;
}

export interface PipelineStage {
  id: string;
  label: string;
  count: number;
  value: string;
  color: string;
}

export interface DealRow {
  id: string;
  account: string;
  amount: string;
  stage: string;
  closeDate: string;
  accentColor: string;
}

export interface ActivityRow {
  id: string;
  icon: 'calendar' | 'sf-lead' | 'sf-account' | 'sf-opportunity';
  title: string;
  subtitle: string;
  timestamp: string;
  accent: string;
}

export const mockKpis: KpiMetric[] = [
  {
    id: 'quota',
    label: 'Quota attainment',
    value: '$482K',
    delta: '+12%',
    deltaDirection: 'up',
    subtitle: 'of $600K · Q2',
  },
  {
    id: 'pipeline',
    label: 'Open pipeline',
    value: '$1.84M',
    delta: '+8%',
    deltaDirection: 'up',
    subtitle: '23 open opportunities',
  },
  {
    id: 'win-rate',
    label: 'Win rate',
    value: '34%',
    delta: '-2%',
    deltaDirection: 'down',
    subtitle: 'trailing 90 days',
  },
  {
    id: 'avg-deal',
    label: 'Avg deal size',
    value: '$48K',
    delta: '+$3K',
    deltaDirection: 'up',
    subtitle: 'up from $45K',
  },
];

export const mockPipelineStages: PipelineStage[] = [
  { id: 'qualify', label: 'Qualify', count: 8, value: '$360K', color: 'var(--color-ocean-50)' },
  { id: 'discover', label: 'Discover', count: 6, value: '$520K', color: 'var(--color-lagoon-50)' },
  { id: 'propose', label: 'Propose', count: 5, value: '$540K', color: 'var(--color-sunflower-50)' },
  { id: 'negotiate', label: 'Negotiate', count: 3, value: '$280K', color: 'var(--color-paprika-50)' },
  { id: 'close', label: 'Close', count: 1, value: '$140K', color: 'var(--color-jade-50)' },
];

export const mockTopDeals: DealRow[] = [
  {
    id: 'deal-1',
    account: 'Acme Inc',
    amount: '$140,000',
    stage: 'Close',
    closeDate: 'May 12',
    accentColor: 'var(--color-jade-50)',
  },
  {
    id: 'deal-2',
    account: 'Globex',
    amount: '$92,000',
    stage: 'Negotiate',
    closeDate: 'May 18',
    accentColor: 'var(--color-paprika-50)',
  },
  {
    id: 'deal-3',
    account: 'Initech',
    amount: '$78,500',
    stage: 'Propose',
    closeDate: 'May 24',
    accentColor: 'var(--color-sunflower-50)',
  },
  {
    id: 'deal-4',
    account: 'Umbrella Co',
    amount: '$64,000',
    stage: 'Propose',
    closeDate: 'May 29',
    accentColor: 'var(--color-sunflower-50)',
  },
  {
    id: 'deal-5',
    account: 'Soylent',
    amount: '$52,000',
    stage: 'Discover',
    closeDate: 'Jun 3',
    accentColor: 'var(--color-lagoon-50)',
  },
];

export const mockRecentActivity: ActivityRow[] = [
  {
    id: 'act-1',
    icon: 'sf-opportunity',
    title: 'Acme Inc — Close stage',
    subtitle: 'Stage advanced by Carmen Vega',
    timestamp: '12 min ago',
    accent: 'var(--color-jade-50)',
  },
  {
    id: 'act-2',
    icon: 'calendar',
    title: 'Discovery call with Globex',
    subtitle: 'Tomorrow · 2:00 PM',
    timestamp: '1h ago',
    accent: 'var(--color-ocean-50)',
  },
  {
    id: 'act-3',
    icon: 'sf-lead',
    title: 'New lead: Priya Raman',
    subtitle: 'Initech · VP of Ops',
    timestamp: '3h ago',
    accent: 'var(--color-lagoon-50)',
  },
  {
    id: 'act-4',
    icon: 'sf-account',
    title: 'Umbrella Co updated',
    subtitle: 'Ownership transferred to you',
    timestamp: 'Yesterday',
    accent: 'var(--color-rose-50)',
  },
];
