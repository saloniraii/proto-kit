/**
 * Mock data for Sidebar component
 */

export const mockSalesforceItems = [
  { id: 'sf-leads', name: 'Leads', icon: 'sf-lead' as const },
  { id: 'sf-accounts', name: 'Accounts', icon: 'sf-account' as const },
  { id: 'sf-opportunities', name: 'Opportunities', icon: 'sf-opportunity' as const },
];

export const mockChannels = [
  { id: 'general', name: 'general', isBold: true },
  { id: 'sales', name: 'sales' },
  { id: 'deals-won', name: 'deals-won' },
  { id: 'product-feedback', name: 'product-feedback', isMuted: true },
  { id: 'random', name: 'random' },
];

export const mockDirectMessages = [
  { id: 'dm-alex', name: 'Alex Kim', isBold: true, badge: 2 },
  { id: 'dm-sarah', name: 'Sarah Chen' },
  { id: 'dm-marcus', name: 'Marcus Johnson' },
  { id: 'dm-priya', name: 'Priya Patel' },
];

export const mockApps = [
  { id: 'slackbot', name: 'Slackbot', avatarSrc: 'images/avatar-apps/Slackbot.png' },
  { id: 'autonomous-ae', name: 'Autonomous AE', avatarSrc: 'images/avatar-apps/Agentforce Lagoon.png' },
  { id: 'polly', name: 'Polly' },
  { id: 'jelly', name: 'Jelly' },
];
