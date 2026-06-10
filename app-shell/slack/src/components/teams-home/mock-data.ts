export const TEAMS_CHANNELS = [
  { id: 'nw-sales', name: 'NW Sales Team', subtitle: 'Sales Account', time: '9:42 AM', unread: false },
  { id: 'northwind', name: 'Northwind Foods', subtitle: 'Team', time: '8:15 AM', unread: true },
  { id: 'marketing', name: 'Marketing Team', subtitle: 'Campaigns', time: 'Yesterday', unread: false },
  { id: 'acme', name: 'Acme Corp', subtitle: 'Salesforce Account', time: 'Yesterday', unread: false },
  { id: 'pinnacle', name: 'Pinnacle Industries', subtitle: 'Salesforce Account', time: 'Mon', unread: false },
  { id: 'engineering', name: 'Engineering', subtitle: 'Backend', time: 'Tue', unread: false },
] as const;

export const TEAMS_MESSAGES = [
  {
    id: 'm-1',
    author: 'Alex McKinney',
    avatar: 'AM',
    avatarTone: 'lavender',
    time: '9:05 AM',
    body: 'Just updated the Salesforce opportunity — moved it to the Prospecting stage. Looking like a solid Q2 close.',
    mine: false,
  },
  {
    id: 'm-2',
    author: 'Alex McKinney',
    avatar: 'AM',
    avatarTone: 'lavender',
    time: '9:05 AM',
    body: 'All key fields are filled in — $1.35 million, targeting end of month. Next step is proposal review + finance alignment.',
    mine: false,
  },
  {
    id: 'm-3',
    author: 'Brian Wright',
    avatar: 'BW',
    avatarTone: 'amber',
    time: '9:05 AM',
    body: 'Good progress. Are we still light on pipeline this quarter though?',
    mine: false,
  },
  {
    id: 'm-4',
    author: 'Ashley McCarthy',
    avatar: 'AM',
    avatarTone: 'pink',
    time: '9:05 AM',
    body: 'Yeah, we could use more coverage. Prospecting has been a bit slow this week.',
    mine: false,
  },
] as const;
