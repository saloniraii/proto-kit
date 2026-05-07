export interface DiscoveryQuestion {
  id: string;
  prompt: string;
  classify: (text: string) => string;
  ack: Record<string, string>;
  isWebsite?: boolean;
}

export const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'role',
    prompt: "So first — **what's your role?** For example, *\"I'm a sales rep\"* or *\"I manage a team of SDRs\"* or *\"I handle customer support.\"* (1 of 5)",
    classify: (text: string) => {
      const t = text.toLowerCase();
      if (/manag|lead.*team|director.*sale|vp.*sale|head.*sale|run.*sale/i.test(t)) return 'sales_manager';
      if (/support|service|success|help.*desk|ticket/i.test(t)) return 'support_agent';
      if (/founder|ceo|exec|owner|run.*compan|c.?suite|president|coo|started/i.test(t)) return 'founder';
      if (/sale|close|deal|rep\b|bdr|sdr|account.*exec|\bae\b/i.test(t)) return 'sales_rep';
      return 'other';
    },
    ack: {
      sales_rep: "Sales rep — got it! I'll tailor everything for closing deals.",
      sales_manager: "Sales manager — I'll make sure you get pipeline visibility and team reporting.",
      support_agent: "Support — I'll prioritize case management for you.",
      founder: "Running the show — I'll give you a full picture across sales and support.",
      other: "Got it — I'll set up a well-rounded configuration.",
    },
  },
  {
    id: 'website',
    prompt: "**What's your company's website?** Drop the URL and I'll take a quick look to learn more about your business. (2 of 5)",
    classify: (text: string) => text.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase(),
    ack: {},
    isWebsite: true,
  },
  {
    id: 'team_size',
    prompt: "**How many people are on your sales team?** Just you, a handful, or a bigger operation? (3 of 5)",
    classify: (text: string) => {
      const t = text.toLowerCase();
      const num = parseInt((t.match(/\d+/) || ['0'])[0]);
      if (/just me|solo|only one|myself|alone/i.test(t) || num === 1) return 'solo';
      if (num && num <= 5) return 'small';
      if (num && num <= 20) return 'medium';
      if (num && num > 20) return 'large';
      if (/small|few|couple|handful|two|three|four|five/i.test(t)) return 'small';
      if (/big|large|huge|lot|hundred|fifty|thirty/i.test(t)) return 'large';
      if (/mid|medium|moderate|dozen|ten|twelve|fifteen/i.test(t)) return 'medium';
      return 'small';
    },
    ack: {
      solo: "Solo — I'll keep things streamlined and focused.",
      small: "Small team — collaboration features will come in handy.",
      medium: "Mid-size team — I'll include manager views and reporting fields.",
      large: "Large team — I'll set up territory and team assignment fields.",
    },
  },
  {
    id: 'priority',
    prompt: "**What's your biggest priority right now?** Finding new leads, closing deals, supporting existing customers — or all of it? (4 of 5)",
    classify: (text: string) => {
      const t = text.toLowerCase();
      if (/all|everything|bit of|combination|three/i.test(t)) return 'all';
      if (/lead|prospect|pipeline|top.*funnel|generat|new.*business/i.test(t)) return 'leads';
      if (/close|deal|revenue|quota|win|opportunit|convert/i.test(t)) return 'deals';
      if (/support|customer|retain|churn|service|case|renew|success/i.test(t)) return 'support';
      return 'all';
    },
    ack: {
      leads: "Lead tracking it is — I'll make Leads your home base.",
      deals: "Closing deals — I'll emphasize Opportunities and pipeline stages.",
      support: "Customer support — I'll prioritize Cases and account health.",
      all: "All of the above — the full CRM experience, coming right up.",
    },
  },
  {
    id: 'existing_data',
    prompt: "Last one — **do you have existing customer data** somewhere? Salesforce, another CRM, spreadsheets — or starting completely fresh? (5 of 5)",
    classify: (text: string) => {
      const t = text.toLowerCase();
      if (/salesforce|sfdc|sf\b/i.test(t)) return 'salesforce';
      if (/hubspot|zoho|pipedrive|dynamics|crm/i.test(t)) return 'other_crm';
      if (/spread|excel|csv|google.*sheet|sheet/i.test(t)) return 'spreadsheets';
      return 'fresh';
    },
    ack: {
      salesforce: "Salesforce — nice, we'll map your existing objects directly.",
      other_crm: "Got it — we can import from most CRMs via CSV or API.",
      spreadsheets: "Spreadsheets work great — easy to map columns to fields.",
      fresh: "Starting fresh — a clean slate! I'll set up sensible defaults.",
    },
  },
];

export interface ObjectConfig {
  emoji: string;
  label: string;
  descTemplate: (answers: Record<string, string>) => string;
  standardFields: string[];
  customFieldPool: Record<string, string[]>;
}

export const OBJECT_CONFIGS: Record<string, ObjectConfig> = {
  leads: {
    emoji: '🎯',
    label: 'Leads',
    descTemplate: (a) => {
      if (a.priority === 'leads' || a.priority === 'all')
        return "Your #1 focus. I've configured Leads to capture everything you need to qualify and route new prospects.";
      return "Capture incoming prospects and qualify them before they become opportunities.";
    },
    standardFields: ['First Name', 'Last Name', 'Company', 'Title', 'Email', 'Phone', 'Lead Status', 'Lead Source', 'Industry', 'Annual Revenue', 'Rating'],
    customFieldPool: {
      _base: ['Buying Timeline', 'Budget Confirmed (Y/N)', 'Preferred Contact Method'],
      saas: ['Product Interest', 'Current Plan', 'Trial Start Date'],
      products: ['Units Interested', 'Catalog Category', 'Shipping Region'],
      services: ['Project Type', 'Engagement Budget', 'Referral Source'],
      technology: ['Tech Stack', 'Integration Needs'],
      financial: ['AUM Range', 'Compliance Status'],
      healthcare: ['Facility Type', 'HIPAA Required (Y/N)'],
      manufacturing: ['Order Volume', 'RFQ Received (Y/N)'],
      retail: ['Store Count', 'Online/Offline'],
      large: ['Territory', 'Assigned Team', 'Region'],
      medium: ['Team Assignment', 'Region'],
    },
  },
  contacts: {
    emoji: '👤',
    label: 'Contacts',
    descTemplate: () => "Your central address book. Every person tied to an account or opportunity lives here.",
    standardFields: ['First Name', 'Last Name', 'Account Name', 'Title', 'Email', 'Phone', 'Mailing Address', 'Department'],
    customFieldPool: {
      _base: ['Primary Decision Maker (Y/N)', 'Last Contacted Date', 'Communication Preference'],
      saas: ['Product Champion (Y/N)', 'NPS Score', 'Feature Requests'],
      products: ['Preferred Shipping Method', 'Order History Count'],
      services: ['Engagement Role', 'Billing Contact (Y/N)'],
      financial: ['Accredited Investor (Y/N)', 'Risk Profile'],
      healthcare: ['Clinical Role', 'Credentialing Status'],
      large: ['Relationship Owner', 'Executive Sponsor'],
    },
  },
  accounts: {
    emoji: '🏢',
    label: 'Accounts',
    descTemplate: (a) => {
      if (a.priority === 'support')
        return "Your customer base. I've added health and renewal tracking so you can stay ahead of churn.";
      return "Companies you sell to and support. The hub that ties contacts, opportunities, and cases together.";
    },
    standardFields: ['Account Name', 'Industry', 'Type', 'Annual Revenue', 'Employees', 'Phone', 'Website', 'Billing Address'],
    customFieldPool: {
      _base: ['Customer Health Score', 'Renewal Date', 'Strategic Account (Y/N)'],
      saas: ['MRR', 'Churn Risk', 'Subscription Tier', 'Contract Term'],
      products: ['Units Ordered (YTD)', 'Fulfillment Status', 'Warehouse Region'],
      services: ['Retainer Value', 'SOW Count', 'Project Stage'],
      financial: ['AUM', 'Compliance Tier', 'Regulatory Region'],
      healthcare: ['Bed Count', 'EMR System', 'Payer Mix'],
      manufacturing: ['Production Volume', 'Supply Chain Tier'],
      retail: ['Store Count', 'E-commerce Platform', 'AOV'],
      large: ['Territory', 'Account Team Size', 'Named Account (Y/N)'],
    },
  },
  deals: {
    emoji: '📈',
    label: 'Opportunities',
    descTemplate: (a) => {
      if (a.priority === 'deals' || a.priority === 'all')
        return "Your pipeline command center. Track every deal from qualification to close with the fields that matter most.";
      return "Track deals through your pipeline from first meeting to closed-won.";
    },
    standardFields: ['Opportunity Name', 'Account Name', 'Stage', 'Amount', 'Close Date', 'Type', 'Probability', 'Next Step', 'Lead Source'],
    customFieldPool: {
      _base: ['Competitor', 'Budget Approved (Y/N)', 'Decision Criteria', 'Champion Identified'],
      saas: ['ARR', 'Contract Length', 'Expansion Potential', 'Upsell From'],
      products: ['Units Ordered', 'Fulfillment Timeline', 'Margin %'],
      services: ['SOW Value', 'Billable Hours Est.', 'Resource Allocation'],
      financial: ['Product Type', 'Compliance Review Status'],
      healthcare: ['Procurement Cycle', 'Group Purchasing Org'],
      manufacturing: ['Production Run Size', 'Lead Time'],
      retail: ['Seasonal Campaign', 'Promo Code', 'Channel'],
      deals: ['Win Probability Override', 'Sales Methodology Stage'],
      leads: ['Lead Conversion Date', 'Original Lead Source'],
    },
  },
};

export const OBJECT_SAMPLE_RECORDS: Record<string, { name: string; fields: { label: string; value: string; isCustom?: boolean }[] }> = {
  leads: {
    name: 'Alex Rivera',
    fields: [
      { label: 'First Name', value: 'Alex' },
      { label: 'Last Name', value: 'Rivera' },
      { label: 'Company', value: 'Northwind Traders' },
      { label: 'Title', value: 'Head of Procurement' },
      { label: 'Email', value: 'a.rivera@northwind.com' },
      { label: 'Phone', value: '(206) 555-0142' },
      { label: 'Lead Status', value: 'New' },
      { label: 'Lead Source', value: 'Website' },
      { label: 'Buying Timeline', value: 'Q3 2026', isCustom: true },
      { label: 'Budget Confirmed', value: 'Yes', isCustom: true },
      { label: 'Product Interest', value: 'Enterprise Plan', isCustom: true },
      { label: 'Tech Stack', value: 'AWS, React, Postgres', isCustom: true },
    ],
  },
  contacts: {
    name: 'Sarah Chen',
    fields: [
      { label: 'First Name', value: 'Sarah' },
      { label: 'Last Name', value: 'Chen' },
      { label: 'Account Name', value: 'Northwind Traders' },
      { label: 'Title', value: 'VP of Operations' },
      { label: 'Email', value: 's.chen@northwind.com' },
      { label: 'Phone', value: '(206) 555-0198' },
      { label: 'Department', value: 'Operations' },
      { label: 'Primary Decision Maker', value: 'Yes', isCustom: true },
      { label: 'Last Contacted', value: 'May 2, 2026', isCustom: true },
      { label: 'Communication Preference', value: 'Email', isCustom: true },
      { label: 'Product Champion', value: 'Yes', isCustom: true },
    ],
  },
  accounts: {
    name: 'Northwind Traders',
    fields: [
      { label: 'Account Name', value: 'Northwind Traders' },
      { label: 'Industry', value: 'Retail' },
      { label: 'Type', value: 'Customer' },
      { label: 'Annual Revenue', value: '$12,000,000' },
      { label: 'Employees', value: '120' },
      { label: 'Website', value: 'northwind.com' },
      { label: 'Billing Address', value: 'Seattle, WA' },
      { label: 'Customer Health Score', value: '82 / 100', isCustom: true },
      { label: 'Renewal Date', value: 'Sep 15, 2026', isCustom: true },
      { label: 'MRR', value: '$4,200', isCustom: true },
      { label: 'Churn Risk', value: 'Low', isCustom: true },
    ],
  },
  deals: {
    name: 'Northwind Enterprise Upgrade',
    fields: [
      { label: 'Opportunity Name', value: 'Northwind Enterprise Upgrade' },
      { label: 'Account Name', value: 'Northwind Traders' },
      { label: 'Stage', value: 'Proposal' },
      { label: 'Amount', value: '$48,000' },
      { label: 'Close Date', value: 'Jun 15, 2026' },
      { label: 'Probability', value: '65%' },
      { label: 'Next Step', value: 'Send revised SOW' },
      { label: 'Competitor', value: 'HubSpot', isCustom: true },
      { label: 'Budget Approved', value: 'Yes', isCustom: true },
      { label: 'Champion Identified', value: 'Sarah Chen', isCustom: true },
      { label: 'ARR', value: '$48,000', isCustom: true },
      { label: 'Contract Length', value: '12 months', isCustom: true },
    ],
  },
};

export interface FakeMeeting {
  time: string;
  title: string;
  attendees: { name: string; color: string }[];
  meta: string;
  contact: { name: string; company: string; title: string; email: string };
  account: { name: string; industry: string; employees: string; location: string };
  prep: {
    objective: string;
    attendeeDetails: { name: string; title: string; relationship: string }[];
    sfData: { opportunity: string; stage: string; value: string; nextStep: string; lastActivity: string };
    talkingPoints: string[];
  };
}

export const FAKE_MEETINGS: FakeMeeting[] = [
  {
    time: '10:00 AM',
    title: 'Discovery Call — Northwind Traders',
    attendees: [{ name: 'Sarah Chen', color: 'var(--color-ocean-60)' }, { name: 'Mark Liu', color: 'var(--color-aubergine-60)' }],
    meta: 'Google Meet · 30 min',
    contact: { name: 'Sarah Chen', company: 'Northwind Traders', title: 'VP of Operations', email: 's.chen@northwind.com' },
    account: { name: 'Northwind Traders', industry: 'Retail', employees: '120', location: 'Seattle, WA' },
    prep: {
      objective: 'Understand their logistics pain points and qualify for enterprise plan.',
      attendeeDetails: [
        { name: 'Sarah Chen', title: 'VP of Operations', relationship: 'Met at RetailConf 2025. Engaged with our blog content 4x this month.' },
        { name: 'Mark Liu', title: 'Supply Chain Director', relationship: "New contact — added via Sarah's intro. LinkedIn shows 12 yrs in retail ops." },
      ],
      sfData: { opportunity: 'Northwind Traders — Enterprise', stage: 'Discovery', value: '$48,000', nextStep: 'Qualify budget & timeline', lastActivity: 'Outbound email sequence (opened 3/5)' },
      talkingPoints: [
        'Ask about their current order fulfillment workflow and seasonal spikes',
        'Reference their recent warehouse expansion (press release, March 2026)',
        'Probe on decision timeline — Q3 budget cycle mentioned in last email',
      ],
    },
  },
  {
    time: '11:30 AM',
    title: 'Pricing Review — Contoso Ltd',
    attendees: [{ name: 'James Park', color: 'var(--color-jade-60)' }, { name: 'Priya Nair', color: 'var(--color-sunflower-60)' }],
    meta: 'Zoom · 45 min',
    contact: { name: 'James Park', company: 'Contoso Ltd', title: 'Head of Procurement', email: 'j.park@contoso.com' },
    account: { name: 'Contoso Ltd', industry: 'Manufacturing', employees: '450', location: 'Chicago, IL' },
    prep: {
      objective: 'Present revised pricing proposal and get verbal commitment.',
      attendeeDetails: [
        { name: 'James Park', title: 'Head of Procurement', relationship: 'Champion. 3 calls in last 30 days. Pushed for budget approval internally.' },
        { name: 'Priya Nair', title: 'CFO', relationship: 'Economic buyer. Joined last call for 10 min. Asked about multi-year discounts.' },
      ],
      sfData: { opportunity: 'Contoso Ltd — Platform License', stage: 'Negotiation', value: '$125,000', nextStep: 'Send revised proposal', lastActivity: 'Proposal v2 sent (opened, 4 min read time)' },
      talkingPoints: [
        'Lead with 3-year pricing option — Priya hinted at multi-year preference',
        "Address competitor comparison (they're ~15% cheaper but no API)",
        'Confirm implementation timeline — James wants live by Q4',
      ],
    },
  },
  {
    time: '2:00 PM',
    title: 'Quarterly Business Review — Fabrikam Inc',
    attendees: [{ name: 'Diana Ross', color: 'var(--color-rose-60)' }, { name: 'Tom Nguyen', color: 'var(--color-lagoon-60)' }, { name: 'Alex Kim', color: 'var(--color-jade-60)' }],
    meta: 'Google Meet · 60 min',
    contact: { name: 'Diana Ross', company: 'Fabrikam Inc', title: 'CTO', email: 'd.ross@fabrikam.io' },
    account: { name: 'Fabrikam Inc', industry: 'Technology', employees: '85', location: 'Austin, TX' },
    prep: {
      objective: 'Review Q1 results, identify expansion opportunities, renew contract.',
      attendeeDetails: [
        { name: 'Diana Ross', title: 'CTO', relationship: 'Executive sponsor since initial deal. Strong advocate — referred 2 other accounts.' },
        { name: 'Tom Nguyen', title: 'Engineering Manager', relationship: 'Day-to-day user. Filed 3 feature requests this quarter (2 shipped).' },
        { name: 'Alex Kim', title: 'Product Lead', relationship: 'New stakeholder. Recently promoted — taking over vendor decisions from Diana.' },
      ],
      sfData: { opportunity: 'Fabrikam Inc — Renewal + Expansion', stage: 'Proposal', value: '$72,000', nextStep: 'Present expansion options', lastActivity: 'QBR deck shared (viewed by Diana)' },
      talkingPoints: [
        'Celebrate wins: 40% reduction in deploy time since adopting platform',
        "Introduce new Teams integration — matches Tom's feature request #2",
        "Pitch 5-seat expansion to cover Alex's product team",
      ],
    },
  },
];

export interface FakeCallSummary {
  id: string;
  title: string;
  date: string;
  summary: string;
  nextSteps: string[];
  proposedUpdates: {
    objectType: string;
    recordName: string;
    changes: Record<string, { old: string; new: string }>;
  }[];
}

export const FAKE_CALL_SUMMARIES: FakeCallSummary[] = [
  {
    id: 'call_northwind',
    title: 'Check-in — Northwind Traders',
    date: 'Yesterday',
    summary: "Sarah confirmed they're evaluating 3 vendors. Budget approved for Q3. Main concern is integration timeline with their existing ERP.",
    nextSteps: [
      'Send integration architecture doc by Friday',
      'Schedule technical deep-dive with their engineering lead',
      'Follow up on Q3 budget allocation timeline',
    ],
    proposedUpdates: [
      {
        objectType: 'leads',
        recordName: 'Sarah Chen — Northwind Traders',
        changes: {
          'Lead Status': { old: 'Contacted', new: 'Qualified' },
          'Budget Confirmed (Y/N)': { old: 'N', new: 'Y' },
          'Buying Timeline': { old: '—', new: 'Q3 2026' },
          'Next Step': { old: 'Schedule discovery call', new: 'Send integration architecture doc' },
          'Rating': { old: 'Warm', new: 'Hot' },
        },
      },
      {
        objectType: 'accounts',
        recordName: 'Northwind Traders',
        changes: {
          'Customer Health Score': { old: '—', new: '78' },
          'Annual Revenue': { old: '$8M', new: '$12M (confirmed)' },
        },
      },
    ],
  },
  {
    id: 'call_contoso',
    title: 'Demo Follow-up — Contoso Ltd',
    date: '2 days ago',
    summary: 'James liked the workflow automation demo. Wants to loop in their CFO for pricing discussion. Mentioned a competitor is also in the running.',
    nextSteps: [
      'Prepare ROI comparison for CFO meeting',
      'Send case study from similar manufacturing client',
      'Book 30-min CFO intro call next week',
    ],
    proposedUpdates: [
      {
        objectType: 'deals',
        recordName: 'Contoso Ltd — Platform License',
        changes: {
          'Stage': { old: 'Proposal', new: 'Negotiation' },
          'Probability': { old: '50%', new: '75%' },
          'Competitor': { old: '—', new: 'Acme Corp' },
          'Next Step': { old: 'Send proposal', new: 'Prepare ROI comparison' },
          'Champion Identified': { old: '—', new: 'James Park' },
        },
      },
      {
        objectType: 'contacts',
        recordName: 'James Park',
        changes: {
          'Last Contacted Date': { old: 'Apr 28, 2026', new: 'May 3, 2026' },
          'Primary Decision Maker (Y/N)': { old: '—', new: 'Y' },
        },
      },
    ],
  },
];

export interface WebsiteResearch {
  company: string;
  domain: string;
  description: string;
  industry: string;
  biz: string;
}

// TODO: Replace with live CORS proxy fetch in the future
export function mockWebsiteResearch(domain: string): WebsiteResearch {
  const name = domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1);
  return {
    company: name,
    domain,
    description: `${name} is a technology company building modern business tools for growing teams.`,
    industry: 'technology',
    biz: 'saas',
  };
}

export interface ActionStep {
  id: string;
  num: number;
  icon: string;
  title: string;
  desc: string;
  buttons: { label: string; style: 'primary' | 'secondary' | 'ghost'; action: string }[];
  doneText: string;
}

export const ACTION_STEPS: ActionStep[] = [
  {
    id: 'connect_calendar_email',
    num: 1,
    icon: '📅',
    title: 'Connect Calendar & Email',
    desc: 'Link your Google or Microsoft account so Slack CRM can automatically log meetings, surface relevant email threads, and keep your contacts up to date.',
    buttons: [
      { label: 'Connect Google', style: 'primary', action: 'connect_google' },
      { label: 'Connect Microsoft', style: 'secondary', action: 'connect_microsoft' },
      { label: 'Skip for now', style: 'ghost', action: 'skip' },
    ],
    doneText: 'Calendar & email connected — 3 contacts and 3 accounts synced.',
  },
  {
    id: 'meeting_transcription',
    num: 2,
    icon: '🎙️',
    title: 'Connect Meeting Transcription',
    desc: "Your meetings will be automatically transcribed and linked to contacts and opportunities. Connect to start capturing call summaries and next steps.",
    buttons: [
      { label: 'Connect', style: 'primary', action: 'connect' },
      { label: 'Skip for now', style: 'ghost', action: 'skip' },
    ],
    doneText: 'Meeting transcription connected — call summaries will appear in Today.',
  },
  {
    id: 'add_teammates',
    num: 3,
    icon: '👥',
    title: 'Invite Your Teammates',
    desc: "CRM works best as a team. Invite colleagues to collaborate on leads and opportunities.",
    buttons: [
      { label: 'Invite Teammates', style: 'primary', action: 'invite' },
      { label: "I'll do this later", style: 'ghost', action: 'skip' },
    ],
    doneText: 'Invites sent to 3 teammates!',
  },
];

export function getCustomFields(objectKey: string, answers: Record<string, string>): string[] {
  const config = OBJECT_CONFIGS[objectKey];
  if (!config) return [];
  const pool = config.customFieldPool;
  let fields = [...(pool._base || [])];
  if (answers.business_type && pool[answers.business_type]) fields.push(...pool[answers.business_type]);
  if (answers.industry && pool[answers.industry]) fields.push(...pool[answers.industry]);
  if (answers.team_size && pool[answers.team_size]) fields.push(...pool[answers.team_size]);
  if (answers.priority && pool[answers.priority]) fields.push(...pool[answers.priority]);
  return [...new Set(fields)].slice(0, 5);
}
