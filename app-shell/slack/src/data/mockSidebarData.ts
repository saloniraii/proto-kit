/**
 * Mock data for Sidebar component
 */

export const mockStarredChannels = [
  { id: 'announcements', name: 'announcements', isBold: true },
  { id: 'helpdesk', name: 'helpdesk', isPrivate: false },
  { id: 'marketing', name: 'marketing' },
  { id: 'hiring', name: 'hiring', isPrivate: true },
];

export const mockChannels = [
  { id: 'project-acme', name: 'project-acme' },
  { id: 'sales', name: 'sales' },
  { id: 'support', name: 'support' },
  { id: 'user-feedback', name: 'user-feedback' },
];

export const mockDirectMessages = [
  {
    id: 'arcadio',
    name: 'Arcadio Buendia',
    avatar: '/pages/a-rice/slackcrm-hg/images/avatar-photo/Arcadio Buendia.png',
    status: 'online' as const,
    isBold: true,
  },
];

export const mockMultiPersonDMs = [
  {
    id: 'mpdm-1',
    names: 'Lee Hao, Lisa Dawson',
    participantCount: 3,
  },
];

export const mockApps = [
  { id: 'kaleidoscope', name: 'Kaleidoscope', isBold: true },
  { id: 'polly', name: 'Polly' },
  { id: 'jelly', name: 'Jelly' },
];
