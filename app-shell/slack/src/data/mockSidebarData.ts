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
];

export const mockDirectMessages = [
  { id: 'dm-faisal', name: 'Faisal Hasan', isBold: true, badge: 2 },
  { id: 'dm-lisa', name: 'Lisa Dawson' },
];

export const mockApps = [
  {
    id: 'agent-compliance',
    name: 'IT Compliance Agent',
    icon: 'verified-filled' as const,
    isBold: true,
    badge: 1,
  },
  { id: 'salesforce-crm', name: 'Salesforce CRM' },
];
