import type { MessageBlock } from '../components/block-kit';

export const salesforceCrmHomeBlocks: MessageBlock[] = [
  { type: 'header', text: 'Welcome to Salesforce CRM' },
  {
    type: 'section',
    text: <>Your pipeline at a glance. You have <strong>12 open deals</strong> worth <strong>$2.4M</strong> with 3 closing this week.</>,
  },
  { type: 'divider' },
  { type: 'header', text: 'Recent Activity' },
  {
    type: 'section',
    text: <><strong>🎉 Deal Closed</strong> — Alex Kim closed Initech for $320,000</>,
    fields: [
      { label: 'Time', value: '2 hours ago' },
      { label: 'Stage', value: 'Closed Won' },
    ],
  },
  {
    type: 'section',
    text: <><strong>📝 New Lead</strong> — Carmen Vega (Acme Inc) added to pipeline</>,
    fields: [
      { label: 'Time', value: '4 hours ago' },
      { label: 'Source', value: 'Website Form' },
    ],
  },
  {
    type: 'section',
    text: <><strong>📅 Meeting Scheduled</strong> — Discovery call with Umbrella Ltd tomorrow at 2pm</>,
    fields: [
      { label: 'Time', value: 'Yesterday' },
      { label: 'Contact', value: 'Maria Santos' },
    ],
  },
  { type: 'divider' },
  { type: 'header', text: 'Quick Actions' },
  {
    type: 'actions',
    buttons: [
      { id: 'view-pipeline', label: 'View Pipeline', variant: 'primary' },
      { id: 'add-lead', label: 'Add Lead' },
      { id: 'settings', label: 'Settings' },
    ],
  },
  { type: 'divider' },
  {
    type: 'context',
    elements: ['Last synced 2 hours ago · Connected to Acme Inc org · v2.4.1'],
  },
];
