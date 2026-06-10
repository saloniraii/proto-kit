/**
 * Mock user profile data
 */

export interface UserProfile {
  id: string;
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  timezone?: string;
  localTime?: string;
  avatarSrc: string;
  status?: 'online' | 'away' | 'offline';
  statusEmoji?: string;
  statusText?: string;
}

const avatarBase = 'images/avatar-photo';

export const mockUsers: Record<string, UserProfile> = {
  'carmen-vega': {
    id: 'carmen-vega',
    name: 'Carmen Vega',
    title: 'Senior Business Operations Manager',
    email: 'cvega@acmeinc.com',
    phone: '+1 (555) 123-4567',
    timezone: 'Pacific Time',
    localTime: '2:30 PM',
    avatarSrc: `${avatarBase}/Carmen Vega.png`,
    status: 'online',
  },
  'alex-kim': {
    id: 'alex-kim',
    name: 'Alex Kim',
    title: 'Sales Representative',
    email: 'akim@acmeinc.com',
    timezone: 'Pacific Time',
    localTime: '2:30 PM',
    avatarSrc: `${avatarBase}/Alex Kim.png`,
    status: 'online',
  },
  'sarah-chen': {
    id: 'sarah-chen',
    name: 'Sarah Chen',
    title: 'Product Manager',
    email: 'schen@acmeinc.com',
    timezone: 'Eastern Time',
    localTime: '5:30 PM',
    avatarSrc: `${avatarBase}/Sarah Chen.png`,
    status: 'away',
    statusEmoji: '🍕',
    statusText: 'Out for lunch',
  },
  'marcus-johnson': {
    id: 'marcus-johnson',
    name: 'Marcus Johnson',
    title: 'Engineering Lead',
    email: 'mjohnson@acmeinc.com',
    timezone: 'Central Time',
    localTime: '4:30 PM',
    avatarSrc: `${avatarBase}/Marcus Johnson.png`,
    status: 'online',
  },
  'zoe-maxwell': {
    id: 'zoe-maxwell',
    name: 'Zoe Maxwell',
    title: 'Marketing Director',
    email: 'zmaxwell@acmeinc.com',
    timezone: 'Pacific Time',
    localTime: '2:30 PM',
    avatarSrc: `${avatarBase}/Zoe Maxwell.png`,
    status: 'online',
    statusEmoji: '👍',
  },
  'lee-hao': {
    id: 'lee-hao',
    name: 'Lee Hao',
    title: 'Design Lead',
    email: 'lhao@acmeinc.com',
    timezone: 'Pacific Time',
    localTime: '2:30 PM',
    avatarSrc: `${avatarBase}/Lee Hao.png`,
    status: 'online',
  },
  'matt-brewer': {
    id: 'matt-brewer',
    name: 'Matt Brewer',
    title: 'Content Strategist',
    email: 'mbrewer@acmeinc.com',
    timezone: 'Mountain Time',
    localTime: '3:30 PM',
    avatarSrc: `${avatarBase}/Matt Brewer.png`,
    status: 'online',
  },
  'jordan-miller': {
    id: 'jordan-miller',
    name: 'Jordan Miller',
    title: 'VP, Revenue Operations',
    email: 'jmiller@nonprofitco.org',
    phone: '+1 (555) 246-1198',
    timezone: 'Pacific Time',
    localTime: '2:30 PM',
    avatarSrc: `${avatarBase}/0.png`,
    status: 'online',
  },
  'tanya-patel': {
    id: 'tanya-patel',
    name: 'Tanya Patel',
    title: 'Senior Account Executive',
    email: 'tpatel@acmeinc.com',
    phone: '+1 (555) 702-4413',
    timezone: 'Pacific Time',
    localTime: '2:30 PM',
    avatarSrc: `${avatarBase}/1.png`,
    status: 'online',
  },
};

// Helper to get user by name (for @mention lookups)
export function getUserByName(name: string): UserProfile | undefined {
  const normalized = name.toLowerCase().replace(/\s+/g, '-');
  return mockUsers[normalized];
}
