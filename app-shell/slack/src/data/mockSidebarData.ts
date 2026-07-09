/**
 * Mock data for Sidebar component
 */

export const mockStarredChannels = [
  { id: 'general', name: 'general', isBold: true },
  { id: 'marketing', name: 'marketing' },
];

export const mockChannels = [
  { id: 'sales-ops', name: 'sales-ops' },
  { id: 'leads', name: 'leads', isBold: true },
];

export const mockDirectMessages = [
  {
    id: 'priya',
    name: 'Priya Nair',
    status: 'online' as const,
    isBold: false,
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
  // TEMPORARY entry point for the Marketing Message builder (final placement TBD).
  { id: 'marketing', name: 'Create Marketing Message' },
  { id: 'polly', name: 'Polly' },
  { id: 'jelly', name: 'Jelly' },
];
