// Pill prompts for each step of the campaign brief
export const GOAL_PILLS = [
  { id: 'sign-ups', label: 'Drive sign-ups' },
  { id: 're-engage', label: 'Re-engage lapsed users' },
  { id: 'announce', label: 'Announce product update' },
  { id: 'event', label: 'Promote event' },
];

export const AUDIENCE_PILLS = {
  behavioral: [
    { id: 'engaged-30', label: 'Engaged last 30 days' },
    { id: 'lapsed-90', label: 'Lapsed 90+ days' },
    { id: 'opened-last', label: 'Opened last campaign' },
    { id: 'never-purchased', label: 'Never purchased' },
  ],
  objectBased: [
    { id: 'all-leads', label: 'All leads' },
    { id: 'all-contacts', label: 'All contacts' },
    { id: 'top-opportunities', label: 'Top opportunities' },
    { id: 'top-accounts', label: 'Top accounts' },
  ],
  existingLists: [
    { id: 'existing-lists', label: 'Select from existing lists' },
  ],
};

export const THRESHOLD_PILLS = [
  { id: '10k', label: 'Over $10K' },
  { id: '50k', label: 'Over $50K' },
  { id: '100k', label: 'Over $100K' },
];

export const EXISTING_LISTS = [
  { id: 'list-1', name: 'Q1 Webinar Attendees', size: 142 },
  { id: 'list-2', name: 'Enterprise Pilot Group', size: 28 },
  { id: 'list-3', name: 'Product Beta Testers', size: 67 },
  { id: 'list-4', name: 'VIP Accounts - Renewal', size: 34 },
  { id: 'list-5', name: 'Tradeshow Leads - May 2026', size: 203 },
];

export const MESSAGE_PILLS = [
  { id: 'limited-time', label: 'Limited-time offer' },
  { id: 'new-feature', label: 'New feature announcement' },
  { id: 'success-story', label: 'Customer success story' },
  { id: 'educational', label: 'Educational content' },
];

export const CTA_PILLS = [
  { id: 'sign-up', label: 'Sign up now' },
  { id: 'book-demo', label: 'Book a demo' },
  { id: 'learn-more', label: 'Learn more' },
  { id: 'free-trial', label: 'Start free trial' },
];

export const KPI_PILLS = [
  { id: 'open-rate', label: 'Open rate' },
  { id: 'ctr', label: 'Click-through rate' },
  { id: 'conversion', label: 'Conversion rate' },
  { id: 'revenue', label: 'Revenue attributed' },
];

export const GUARDRAIL_PILLS = [
  { id: 'professional', label: 'Professional tone' },
  { id: 'casual', label: 'Casual & friendly' },
  { id: 'no-discount', label: 'No discount language' },
  { id: 'gdpr', label: 'GDPR compliant' },
  { id: 'skip', label: 'Skip' },
];

export const LAYOUT_OPTIONS = [
  { id: 'minimal', name: 'Minimal', description: 'Clean text-only layout, single column' },
  { id: 'hero', name: 'Hero Image', description: 'Large header image with text below' },
  { id: 'two-column', name: 'Two-Column', description: 'Sidebar with main content area' },
];

// Sample contact for audience preview
export interface SampleContact {
  name: string;
  email: string;
  company: string;
}

// Audience result interface
export interface AudienceResult {
  name: string;
  criteria: string;
  estimatedSize: number;
  sampleContacts: SampleContact[];
}

// Default sample contacts pool (shown in audience preview)
const SAMPLE_CONTACTS: SampleContact[] = [
  { name: 'Priya Nair', email: 'priya@acmecorp.com', company: 'Acme Corp' },
  { name: 'James Okafor', email: 'james@techstart.io', company: 'TechStart' },
  { name: 'Sofia Mendez', email: 'sofia@greenleaf.co', company: 'GreenLeaf' },
  { name: 'Derek Chen', email: 'derek@bluewave.ai', company: 'BlueWave AI' },
  { name: 'Aisha Williams', email: 'aisha@novalabs.com', company: 'Nova Labs' },
];

// Mock audience results keyed by pill ID or audience description patterns
export const AUDIENCE_RESULTS: Record<string, AudienceResult> = {
  'engaged-30': {
    name: 'Engaged Last 30 Days',
    criteria: 'Contacts who opened or clicked any email in the last 30 days',
    estimatedSize: 2340,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'lapsed-90': {
    name: 'Lapsed 90+ Days',
    criteria: 'Contacts with no email engagement in the past 90 days',
    estimatedSize: 1180,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'opened-last': {
    name: 'Opened Last Campaign',
    criteria: 'Contacts who opened your most recent email campaign',
    estimatedSize: 892,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'never-purchased': {
    name: 'Never Purchased',
    criteria: 'Leads and contacts with no closed-won opportunity',
    estimatedSize: 3420,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'all-leads': {
    name: 'All Leads',
    criteria: 'Every lead record in your CRM',
    estimatedSize: 4891,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'all-contacts': {
    name: 'All Contacts',
    criteria: 'Every contact record in your CRM',
    estimatedSize: 2156,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'top-opportunities-10k': {
    name: 'Top Opportunities (>$10K)',
    criteria: 'Contacts associated with open opportunities over $10,000',
    estimatedSize: 312,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'top-opportunities-50k': {
    name: 'Top Opportunities (>$50K)',
    criteria: 'Contacts associated with open opportunities over $50,000',
    estimatedSize: 87,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'top-opportunities-100k': {
    name: 'Top Opportunities (>$100K)',
    criteria: 'Contacts associated with open opportunities over $100,000',
    estimatedSize: 23,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'top-accounts-10k': {
    name: 'Top Accounts (>$10K ARR)',
    criteria: 'Contacts at accounts with annual revenue over $10,000',
    estimatedSize: 445,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'top-accounts-50k': {
    name: 'Top Accounts (>$50K ARR)',
    criteria: 'Contacts at accounts with annual revenue over $50,000',
    estimatedSize: 198,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'top-accounts-100k': {
    name: 'Top Accounts (>$100K ARR)',
    criteria: 'Contacts at accounts with annual revenue over $100,000',
    estimatedSize: 64,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'list-1': {
    name: 'Q1 Webinar Attendees',
    criteria: 'Contacts who attended any Q1 2026 webinar',
    estimatedSize: 142,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'list-2': {
    name: 'Enterprise Pilot Group',
    criteria: 'Hand-selected enterprise contacts for pilot programs',
    estimatedSize: 28,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'list-3': {
    name: 'Product Beta Testers',
    criteria: 'Users enrolled in the current product beta',
    estimatedSize: 67,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'list-4': {
    name: 'VIP Accounts - Renewal',
    criteria: 'Key contacts at accounts with upcoming renewal dates',
    estimatedSize: 34,
    sampleContacts: SAMPLE_CONTACTS,
  },
  'list-5': {
    name: 'Tradeshow Leads - May 2026',
    criteria: 'Leads captured at May 2026 tradeshow events',
    estimatedSize: 203,
    sampleContacts: SAMPLE_CONTACTS,
  },
};

// Default for free-text audience descriptions
export const DEFAULT_AUDIENCE_RESULT: AudienceResult = {
  name: 'Custom Audience',
  criteria: 'Audience built from your description',
  estimatedSize: 850,
  sampleContacts: SAMPLE_CONTACTS,
};
