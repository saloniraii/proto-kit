import { LightningElement, api, track } from 'lwc';
import { getAllOpportunities } from 'data/opportunities';
import { getAllAccounts } from 'data/accounts';
import { getAllLeads } from 'data/leads';
import { S2 } from 'ui/chartTheme';
import { hasFeature, hiddenVersions } from 'data/uxContext';

const COLUMNS = [
    {
        label: 'Opportunity Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Account', fieldName: 'accountName', sortable: true },
    { label: 'Stage', fieldName: 'stage', sortable: true },
    {
        label: 'Amount',
        fieldName: 'amount',
        type: 'currency',
        typeAttributes: { currencyCode: 'USD' },
        sortable: true,
    },
    {
        label: 'Probability',
        fieldName: 'probability',
        type: 'percent',
        typeAttributes: { step: '1', maximumFractionDigits: '0' },
        cellAttributes: { alignment: 'left' },
        sortable: true,
    },
    { label: 'Close Date', fieldName: 'closeDate', sortable: true, type: 'date-local' },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Edit', name: 'edit' },
                { label: 'Delete', name: 'delete' },
            ],
        },
    },
];

const LEAD_COLUMNS = [
    {
        label: 'Lead Name',
        fieldName: 'name',
        type: 'button',
        sortable: true,
        typeAttributes: { label: { fieldName: 'name' }, variant: 'base', name: 'view' },
    },
    { label: 'Title', fieldName: 'title', sortable: true },
    { label: 'Company', fieldName: 'company', sortable: true },
    { label: 'Email', fieldName: 'email', sortable: true },
    { label: 'Status', fieldName: 'status', sortable: true },
    { label: 'Rating', fieldName: 'rating', sortable: true },
    { label: 'Lead Source', fieldName: 'leadSource', sortable: true },
    { label: 'Owner', fieldName: 'owner', sortable: true },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'View', name: 'view' },
                { label: 'Edit', name: 'edit' },
                { label: 'Delete', name: 'delete' },
            ],
        },
    },
];

const LEAD_SEARCH_FIELDS = ['name', 'company', 'title', 'status', 'owner'];

const SEARCH_FIELDS = ['name', 'accountName', 'stage', 'owner'];
// Keep every id the global header can select in here, or the title falls
// back to Buyer Engagement and downstream surfaces (the Optimize tune
// modal, for one) name the wrong agent.
const AGENT_TITLES = {
    'all-agents': 'All Agents',
    'buyer-engagement-agent': 'Buyer Engagement Agent',
    'hunter-agent': 'Hunter Agent',
    'pipeline-management-agent': 'Pipeline Management Agent',
    'lead-nurturing-agent': 'Lead Nurturing Agent',
    'prospecting-agent': 'Autopilot AE',
    'deal-management-agent': 'Deal Management Agent'
};

const VISUAL_PICKER_OPTIONS = [
    { value: 'active', metric: '19.5k', label: 'Active Conversations' },
    { value: 'blocked', metric: '14.2k', label: 'Blocked' },
    { value: 'flagged', metric: '8.7k', label: 'Flagged' },
    { value: 'escalations', metric: '3.1k', label: 'Escalations' },
    { value: 'errors', metric: '1.2k', label: 'Errors' }
];

const HUNTER_VISUAL_PICKER_OPTIONS = [
    { value: 'qualified-prospects', metric: '12.8k', label: 'Qualified Prospects' },
    { value: 'disqualified-prospects', metric: '4.3k', label: 'Disqualified Prospects' },
    { value: 'flex-credits-used', metric: '6.2k', label: 'Flex Credits Used' }
];

const LEAD_NURTURING_VISUAL_PICKER_OPTIONS = [
    { value: 'records-assigned', metric: '800', label: 'Records Assigned', hasInfo: true },
    { value: 'active-outreach', metric: '1,000', label: 'Active Outreach', hasInfo: true },
    { value: 'completed-outreach', metric: '200', label: 'Completed Outreach', hasInfo: true },
    { value: 'incomplete-outreach', metric: '200', label: 'Incomplete Outreach', hasInfo: true }
];

// Analyze tab KPI tiles. Category totals from the Optimize tab clusters:
//   All Categories = 47+33+12+9+8+3+2+1+22+18+4 = 159 mentions across 11 clusters
//   Compliance & Safety      = 47 + 12 + 8   = 67  (3 clusters)
//   Knowledge & Grounding    = 33            = 33  (1 cluster)
//   Personalization & Copy   = 9 + 3 + 2 + 18 = 32  (4 clusters)
//   Brand Voice & Persona    = 22            = 22  (1 cluster)
//   Playbook & Process       = 1 + 4         = 5   (2 clusters)
// The values are the category label strings so the row filter that also
// keys off category names could reuse them; the __all__ sentinel means
// "no filter" and is intentionally not a real category label.
const ANALYZE_CATEGORY_VISUAL_PICKER_OPTIONS = [
    { value: '__all__',                  metric: '159', label: 'All Categories' },
    { value: 'Compliance & Safety',      metric: '67',  label: 'Compliance & Safety' },
    { value: 'Knowledge & Grounding',    metric: '33',  label: 'Knowledge & Grounding' },
    { value: 'Personalization & Copy',   metric: '32',  label: 'Personalization & Copy' },
    { value: 'Brand Voice & Persona',    metric: '22',  label: 'Brand Voice & Persona' },
    { value: 'Playbook & Process',       metric: '5',   label: 'Playbook & Process' }
];

// Sub-chips rendered under the visual picker for the Lead Nurturing agent.
// Two variants: 'filled' (solid brand fill) and 'outline'.
const LEAD_NURTURING_SUB_CHIPS = [
    { key: 'terminal', label: 'Terminal', value: '150', variant: 'filled' },
    { key: 'errors', label: 'Errors', value: '50', variant: 'outline' }
];

// -----------------------------------------------------------------------------
// Agent Engagement Trends by Channel: per-channel data
// Ported from the dvs-2026 "August" reports-metric-card SVG source; funnel/donut
// numbers and health-segment breakdowns match one-to-one so this LWC page and
// the reference page tell the same story. Colors also match the SVG source.
// -----------------------------------------------------------------------------
const ENGAGEMENT_CHANNEL_OPTIONS = [
    { label: 'Web', value: 'web' },
    { label: 'Email', value: 'email' },
    { label: 'Inbound Voice', value: 'inbound-voice' },
    { label: 'Outbound Voice', value: 'outbound-voice' },
    { label: 'SMS', value: 'sms' }
];

/**
 * Writing checks behind the Conversations Analysis card in the Overview
 * engagement row. `pass` is the share of that channel's conversations
 * that cleared the check; the card averages them into the score ring and
 * derives each row's rating from its own share, so nothing is authored
 * twice. Checks are channel-specific because what counts as a good
 * opener on a voice call is not what counts on SMS.
 */
const CHANNEL_DATA = {
    web: {
        label: 'Web',
        analysis: {
            title: 'Web Conversations Analysis',
            scored: 22100,
            criteria: [
                { key: 'opener', label: 'Opener', pass: 81, detail: 'The pounce opens on what the visitor was reading. Misses are on repeat visitors who get the first-time greeting.' },
                { key: 'personalization', label: 'Personalization', pass: 74, detail: 'Known visitors get named and routed. Anonymous sessions stay generic, which is most of the gap.' },
                { key: 'cta', label: 'Call to Action', pass: 88, detail: 'Almost every session ends on a booking link or a handoff.' },
                { key: 'tone', label: 'Tone', pass: 86, detail: 'Reads as helpful rather than salesy. Steady across the week.' },
                { key: 'clarity', label: 'Clarity', pass: 62, detail: 'Answers run long. Visitors abandon before the third paragraph lands.' }
            ]
        },
        kpis: [
            { key: 'sessions', label: 'Sessions Initiated', value: '22.1k', changePercent: '+7.9%', changeDirection: 'up', changeNote: 'vs last week' },
            { key: 'mbr', label: 'Meeting Booking Rate', value: '26.8%', changePercent: '+1.6%', changeDirection: 'up', changeNote: 'vs last week' }
        ],
        funnel: {
            title: 'Web Funnel',
            stages: [
                { key: 'session-started', label: 'Session Started', value: 22100, color: '#1b96ff' },
                { key: 'containment', label: 'Containment Rate', value: 9061, color: '#9050e9' },
                { key: 'meeting-booked', label: 'Meeting Booked', value: 1490, color: '#2e844a' }
            ]
        },
        health: {
            title: 'Web Health',
            segments: [
                { key: 'pounce', label: 'Pounce shown but not engaged rate', value: 4.7, color: '#1b96ff' },
                { key: 'abandon', label: 'Abandon mid-conversation rate', value: 2.9, color: '#9050e9' }
            ]
        }
    },
    email: {
        label: 'Email',
        analysis: {
            title: 'Email Conversations Analysis',
            scored: 18600,
            criteria: [
                { key: 'opener', label: 'Opener', pass: 64, detail: 'Two thirds open on a reference the reader recognises. The rest still lead with the product.' },
                { key: 'personalization', label: 'Personalization', pass: 88, detail: 'Nearly all cite something specific to the account: a role, a recent post, or a peer in the segment.' },
                { key: 'cta', label: 'Call to Action', pass: 86, detail: 'A single, dated ask in almost every message. The failures stack two asks in one paragraph.' },
                { key: 'tone', label: 'Tone', pass: 80, detail: 'Reads as a colleague rather than a vendor. Slips are usually over-familiar rather than stiff.' },
                { key: 'clarity', label: 'Clarity', pass: 42, detail: 'The weak point. Link-heavy messages bury the ask below three lines of context.' }
            ]
        },
        // Default KPI set (below 266.9.0). Renders as a horizontal
        // 4-tile row across the Overview engagement section when the
        // funnel + donut charts are hidden. Values match the 266.7.0
        // Overview image spec.
        kpis: [
            { key: 'sent', label: 'Total Emails Sent', value: '68.8k', changePercent: '+12%', changeDirection: 'up', changeNote: 'vs last month' },
            { key: 'replied', label: 'Emails Replied', value: '12.2k', changePercent: '+18%', changeDirection: 'up', changeNote: 'vs last month' },
            { key: 'reply', label: 'Reply Rate', value: '13.3%', changePercent: '+8%', changeDirection: 'up', changeNote: 'vs last month' },
            { key: 'no-response', label: 'Total No Response', value: '52.8k', changePercent: '-6%', changeDirection: 'down', changeNote: 'vs last month' }
        ],
        // Alternate KPI set used at 266.9.0+ when the funnel + donut
        // charts are visible again. Stacks vertically as 3 tiles beside
        // the charts, matching the pre-266.7.0 layout. Selected via
        // hasFeature('scc.overview.engagement-charts') in
        // `currentChannelKpis`. Values are the original pre-266.7.0
        // numbers, kept consistent with email.funnel figures.
        kpisWithCharts: [
            { key: 'sent', label: 'Total Emails Sent', value: '18.6k', changePercent: '+8.7%', changeDirection: 'up', changeNote: 'vs last week' },
            { key: 'reply', label: 'Reply Rate', value: '38.0%', changePercent: '+3.1%', changeDirection: 'up', changeNote: 'vs last week' },
            { key: 'mbr', label: 'Meeting Booking Rate', value: '24.0%', changePercent: '+1.8%', changeDirection: 'up', changeNote: 'vs last week' }
        ],
        funnel: {
            title: 'Email Funnel',
            stages: [
                { key: 'sent', label: 'Total Emails Sent', value: 18600, color: '#1b96ff' },
                { key: 'delivered', label: 'Delivered', value: 14200, color: '#3296ed' },
                { key: 'opened', label: 'Opened', value: 8900, color: '#9050e9' },
                { key: 'replied', label: 'Replied', value: 4700, color: '#f28b00' },
                { key: 'meeting-booked', label: 'Meeting Booked', value: 1120, color: '#2e844a' }
            ]
        },
        health: {
            title: 'Email Health',
            segments: [
                { key: 'bounce', label: 'Email bounce rate', value: 5.1, color: '#1b96ff' },
                { key: 'spam', label: 'Spam rate', value: 1.4, color: '#9050e9' },
                { key: 'optout', label: 'Opt-out rate', value: 2.2, color: '#f28b00' }
            ]
        }
    },
    'inbound-voice': {
        label: 'Inbound Voice',
        analysis: {
            title: 'Inbound Voice Conversations Analysis',
            scored: 14400,
            criteria: [
                { key: 'opener', label: 'Opener', pass: 92, detail: 'The greeting names the company and the agent within the first four seconds, on nearly every call.' },
                { key: 'personalization', label: 'Personalization', pass: 57, detail: 'Callers who match a known record get context. Unmatched numbers get the generic script.' },
                { key: 'cta', label: 'Call to Action', pass: 79, detail: 'Most calls close on a booked slot or a warm transfer. The rest end without a next step.' },
                { key: 'tone', label: 'Tone', pass: 84, detail: 'Pace and warmth hold up. Slips cluster in the first hour of the day.' },
                { key: 'clarity', label: 'Clarity', pass: 68, detail: 'Agents talk over the caller when confirming details, which is where most confusion starts.' }
            ]
        },
        kpis: [
            { key: 'received', label: 'Total Calls Received', value: '14.4k', changePercent: '+6.3%', changeDirection: 'up', changeNote: 'vs last week' },
            { key: 'mbr', label: 'Meeting Booking Rate', value: '21.0%', changePercent: '+1.1%', changeDirection: 'up', changeNote: 'vs last week' }
        ],
        funnel: {
            title: 'Inbound Voice Funnel',
            stages: [
                { key: 'received', label: 'Total Calls Received', value: 14400, color: '#1b96ff' },
                { key: 'engaged', label: 'Engaged', value: 7600, color: '#9050e9' },
                { key: 'meeting-booked', label: 'Meeting Booked', value: 820, color: '#2e844a' }
            ]
        },
        health: {
            title: 'Inbound Voice Health',
            // Colors mirror the Email channel health palette (see
            // email.health.segments): #1b96ff and #9050e9. Kept in sync
            // so the two health donuts read as a consistent chart set.
            segments: [
                { key: 'misdial', label: 'Sub 30 sec drop - Misdial', value: 6.4, color: '#1b96ff' },
                { key: 'instant-diseng', label: 'Sub 30 sec drop - Instant Disengagement', value: 3.2, color: '#9050e9' }
            ]
        }
    },
    'outbound-voice': {
        label: 'Outbound Voice',
        analysis: {
            title: 'Outbound Voice Conversations Analysis',
            scored: 16200,
            criteria: [
                { key: 'opener', label: 'Opener', pass: 48, detail: 'The weak point. Most calls open with the pitch instead of a reason the person should stay on the line.' },
                { key: 'personalization', label: 'Personalization', pass: 71, detail: 'Territory and role land correctly. Recent account activity rarely makes it into the opening minute.' },
                { key: 'cta', label: 'Call to Action', pass: 83, detail: 'When a call gets past the opener it almost always ends on a dated ask.' },
                { key: 'tone', label: 'Tone', pass: 77, detail: 'Steady, though a quarter push harder than the persona guidance allows.' },
                { key: 'clarity', label: 'Clarity', pass: 80, detail: 'Short calls, clear asks. Length was never the problem on this channel.' }
            ]
        },
        kpis: [
            { key: 'made', label: 'Total Calls Made', value: '16.2k', changePercent: '+5.4%', changeDirection: 'up', changeNote: 'vs last week' },
            { key: 'mbr', label: 'Meeting Booking Rate', value: '19.0%', changePercent: '+0.9%', changeDirection: 'up', changeNote: 'vs last week' }
        ],
        funnel: {
            title: 'Outbound Voice Funnel',
            stages: [
                { key: 'made', label: 'Calls Made', value: 16200, color: '#1b96ff' },
                { key: 'connected', label: 'Connected', value: 9800, color: '#3296ed' },
                { key: 'engaged', label: 'Engaged', value: 3600, color: '#9050e9' },
                { key: 'meeting-booked', label: 'Meeting Booked', value: 680, color: '#2e844a' }
            ]
        },
        health: {
            title: 'Outbound Voice Health',
            segments: [
                { key: 'voicemail', label: 'Voicemail', value: 21.8, color: '#1b96ff' },
                { key: 'sub-30-drop', label: 'Sub 30-second drop', value: 8.6, color: '#9050e9' }
            ]
        }
    },
    sms: {
        label: 'SMS',
        analysis: {
            title: 'SMS Conversations Analysis',
            scored: 12800,
            criteria: [
                { key: 'opener', label: 'Opener', pass: 87, detail: 'The character limit does the work here. Almost every message opens on the point.' },
                { key: 'personalization', label: 'Personalization', pass: 53, detail: 'Little room for it. Most messages get no further than the first name.' },
                { key: 'cta', label: 'Call to Action', pass: 94, detail: 'One link, one ask. The strongest check on any channel.' },
                { key: 'tone', label: 'Tone', pass: 72, detail: 'Brevity reads as curt in about a quarter of threads.' },
                { key: 'clarity', label: 'Clarity', pass: 91, detail: 'Short by construction, and it shows.' }
            ]
        },
        kpis: [
            { key: 'sent', label: 'Total SMS Sent', value: '12.8k', changePercent: '+9.6%', changeDirection: 'up', changeNote: 'vs last week' },
            { key: 'mbr', label: 'Meeting Booking Rate', value: '27.0%', changePercent: '+1.4%', changeDirection: 'up', changeNote: 'vs last week' }
        ],
        funnel: {
            title: 'SMS Funnel',
            stages: [
                { key: 'sent', label: 'Total SMS Messages', value: 12800, color: '#1b96ff' },
                { key: 'replied', label: 'Replied', value: 5100, color: '#9050e9' },
                { key: 'meeting-booked', label: 'Meeting Booked', value: 990, color: '#2e844a' }
            ]
        },
        health: {
            title: 'SMS Health',
            segments: [
                { key: 'carrier-rej', label: 'Undelivered - Carrier Rejection', value: 2.7, color: '#1b96ff' },
                { key: 'invalid-num', label: 'Undelivered - Invalid Number', value: 1.9, color: '#9050e9' },
                { key: 'optout', label: 'Opt-out', value: 1.2, color: '#f28b00' }
            ]
        }
    }
};

const DEFAULT_ENGAGEMENT_CHANNEL = 'email';

export default class SalesCommandCenter extends LightningElement {
  activeTab = 'monitor';
  currentAgentId = 'buyer-engagement-agent';
  selectedVisualPicker = 'blocked';
  // Independent visual-picker state for the Analyze tab. Defaults to the
  // "All Categories" sentinel: matches the user-facing "Selected" callout
  // on the first tile in the spec.
  selectedAnalyzeVisualPicker = '__all__';
  columns = COLUMNS;
  rows = [];
  leadColumns = LEAD_COLUMNS;
  leadRows = [];
  searchFields = SEARCH_FIELDS;
  leadSearchFields = LEAD_SEARCH_FIELDS;
  _searchTerm = '';
  _sortedBy;
  _sortedDirection = 'asc';
  _localRows = [];
  _localLeadRows = [];
  inlineOverlayOpen = false;
  inlineOverlayMode = '';
  inlineOverlayRecord = null;
  // Conversation panel: right-side card that opens from the Optimize tab
  // when the user clicks a row's Conversations badge. Reduces the outer
  // .slds-card via flex, matching the Monitor tab's inline-overlay pattern.
  // Analyze conversations side panel state: opens when the Analyze
  // clusters table dispatches `conversationsopen`.
  isAnalyzeConvPanelOpen = false;
  analyzeConvPayload = null;
  // Work2 tab: right-side ui-conversation-panel state. Opens when the
  // conversations list's Analyze button OR row/chevron is clicked.
  isWork2ConvPanelOpen = false;
  work2ConvPayload = null;
  overlayFilterStatusOptions = [
      { label: 'Any', value: '' },
      { label: 'Working Well', value: 'working-well' },
      { label: 'Needs Tuning', value: 'needs-tuning' },
      { label: 'Critical', value: 'critical' }
  ];

  // Applied filters shared with <ui-filter-panel> and the agent-view datatables.
  // Shape: { [facetId]: string[] }: same shape ui-filter-panel emits.
  @track appliedFilters = {};

  // Modular facet config for <ui-filter-panel>. Kept static here for the
  // buyer-engagement Monitor tab; if we add per-agent facets later, this
  // getter can branch on currentAgentId.
  filterFacets = [
      {
          id: 'status',
          label: 'Status',
          emptyLabel: 'All statuses',
          options: [
              { value: 'Active', label: 'Active' },
              { value: 'Blocked', label: 'Blocked' },
              { value: 'Flagged', label: 'Flagged' },
              { value: 'Escalated', label: 'Escalated' },
              { value: 'Error', label: 'Error' }
          ]
      },
      {
          id: 'channel',
          label: 'Channel',
          emptyLabel: 'All channels',
          options: [
              { value: 'Email', label: 'Email' },
              { value: 'Chat', label: 'Chat' }
          ]
      },
      {
          id: 'sentiment',
          label: 'Sentiment',
          emptyLabel: 'All sentiments',
          options: [
              { value: 'Excellent', label: 'Excellent' },
              { value: 'Good', label: 'Good' },
              { value: 'Bad', label: 'Bad' }
          ]
      },
      {
          id: 'qualification',
          label: 'Qualification',
          emptyLabel: 'All qualifications',
          options: [
              { value: 'Hot', label: 'Hot' },
              { value: 'Warm', label: 'Warm' },
              { value: 'Not Rated', label: 'Not Rated' }
          ]
      },
      {
          id: 'source',
          label: 'Source',
          emptyLabel: 'All sources',
          options: [
              { value: 'Web', label: 'Web' },
              { value: 'Referral', label: 'Referral' },
              { value: 'Event', label: 'Event' },
              { value: 'Webinar', label: 'Webinar' },
              { value: 'Partner', label: 'Partner' }
          ]
      },
      {
          id: 'assignedTo',
          label: 'Assigned To',
          emptyLabel: 'All agents',
          options: [
              { value: 'Buyer Engagement Agent', label: 'Buyer Engagement Agent' },
              { value: 'Hunter Agent', label: 'Hunter Agent' },
              { value: 'Pipeline Management Agent', label: 'Pipeline Management Agent' }
          ]
      }
  ];

  overviewChannel = 'email';
  overviewActivityDate = '7d';

  overviewChannelOptions = [
      { label: 'Email', value: 'email' },
      { label: 'Chat', value: 'chat' },
      { label: 'Phone', value: 'phone' },
      { label: 'All Channels', value: 'all' }
  ];

  overviewActivityDateOptions = [
      { label: 'All', value: 'all' },
      { label: 'Last 7 days', value: '7d' },
      { label: 'Last 30 days', value: '30d' },
      { label: 'Last 90 days', value: '90d' }
  ];

  // Volatile day-over-day sparkline: alternates up/down while trending net-up
  // to the current-day value shown on the card (345.8k). Daily deltas:
  // +35k, -20k, +40k, -14.2k.
  recordsAssignedKTrend = [305000, 340000, 320000, 360000, 345800];
  leadsEngagedTrend = [2, 3.5, 3, 2.8, 4, 3.5, 3.8, 4.5, 4.2, 5, 5.5, 6.5, 5.8, 6, 7, 8.5];
  leadsEngagedLabels = ['13 Jul', '14 Jul', '15 Jul', '16 Jul', '17 Jul'];

  meetingsBookedTrend = [3.0, 2.6, 2.8, 2.2, 2.5, 1.9, 2.1, 1.6, 1.8, 1.4, 1.6, 1.2];
  // Volatile day-over-day sparkline: alternates down/up while trending net-down
  // to the current-day value shown on the card (86.3k). Daily deltas:
  // -14k, +10k, -16k, +8.3k.
  meetingsBookedKTrend = [98000, 84000, 94000, 78000, 86300];
  meetingsBookedLabels = ['13 Jul', '14 Jul', '15 Jul', '16 Jul', '17 Jul'];

  // Same day-over-day shape as the two cards beside it, trending net-up to
  // the current-day value on the card (42.6k). Daily deltas:
  // +5k, -2.5k, +6.5k, -2.4k.
  webinarRegistrationsKTrend = [36000, 41000, 38500, 45000, 42600];
  webinarRegistrationsLabels = ['13 Jul', '14 Jul', '15 Jul', '16 Jul', '17 Jul'];

  // Raw record counts (not K-units). chart-metric-card's `chart-y-format="k"`
  // callback divides values by 1000 to render the axis label, so raw
  // numbers here yield a "200k" top tick (Chart.js rounds max 172000 up
  // to the next nice tick). Last point 152800 lines up with the card
  // value "152.8K" so the sparkline endpoint matches the callout.
  recordsAssignedTrend = [
      110000, 118000, 122000, 128000, 132000, 136000, 140000, 144000,
      149000, 152000, 156000, 160000, 165000, 168000, 172000, 152800
  ];
  recordsAssignedLabels = ['1 Apr', '3 Apr', '5 Apr', '7 Apr', '9 Apr', '11 Apr', '13 Apr', '15 Apr', '17 Apr', '19 Apr', '21 Apr', '23 Apr', '25 Apr', '27 Apr', '29 Apr', '30 Apr'];

  pipelineTrend = [4.8, 5.2, 5.6, 6.0, 6.3, 6.7, 7.0, 7.2];
  pipelineLabels = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'];

  avgDealSizeTrend = [76, 77, 75, 74, 74, 72, 73, 71.2];
  closedWonTrend = [1.3, 1.4, 1.4, 1.5, 1.6, 1.7, 1.7, 1.8];
  leadConversionTrend = [8.4, 9.1, 9.9, 10.5, 11.1, 11.6, 12.0, 12.4];
  monthlyTrendLabels = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'];

  // One improving cluster and one regressed cluster. A zero-valued neutral
  // segment stays in the legend so all three verdict states remain visible.
  fixVerdictSegments = [
      { key: 'improving', label: 'Improving', value: 1, color: '#0b827c' },
      { key: 'no-change', label: 'No change', value: 0, color: '#747474' },
      { key: 'regressed', label: 'Regressed', value: 1, color: '#b60554' }
  ];

  /** Recommendations card is parked. Flip to true to bring it back. */
  showAgenticCard = false;

  /** Flip to false to park the Overview card's own page header. */
  showOverviewPageHeader = true;

  /** Warroom hero is parked. Flip to true to bring it back. */
  showWarroomCard = false;

  overviewRecommendations = [
      {
          iconName: 'utility:sparkles',
          title: 'Low Sales Pipeline',
          body:
              "We've identified **100 leads** who could add **$80K** to the pipeline. To strengthen this quarter's pipeline and boost quota attainment, start immediate engagement.",
          ctaLabel: 'Assign Agent',
          ctaValue: 'assign-agent'
      },
      {
          iconName: 'utility:refresh',
          title: 'Stalled Deals Need Nudging',
          body:
              "**32 opportunities** worth **$1.2M** have had no activity for 14 days. Prioritize outreach to unlock end-of-quarter revenue.",
          ctaLabel: 'Review Deals',
          ctaValue: 'review-deals'
      },
      {
          iconName: 'utility:chat',
          title: 'Reply Rate Below Target',
          body:
              "Reply rate has dropped **2.4%** week-over-week. Try tuning your email templates for **8 accounts** flagged for personalization.",
          ctaLabel: 'Tune Templates',
          ctaValue: 'tune-templates'
      }
  ];

  overviewEngagementChannel = DEFAULT_ENGAGEMENT_CHANNEL;
  engagementChannelOptions = ENGAGEMENT_CHANNEL_OPTIONS;

  get isOverviewActive() {
    return this.activeTab === 'overview';
  }

  get isMonitorActive() {
    return this.activeTab === 'monitor';
  }

  get isAnalyzeActive() {
    return this.activeTab === 'analyze';
  }

  get isWorkmodeActive() {
    return this.activeTab === 'workmode';
  }

  get isWork2Active() {
    return this.activeTab === 'work2';
  }

  get overviewTabItemClass() {
    return `slds-tabs_default__item ${this.isOverviewActive ? 'slds-is-active' : ''}`;
  }

  get monitorTabItemClass() {
    return `slds-tabs_default__item ${this.isMonitorActive ? 'slds-is-active' : ''}`;
  }

  get analyzeTabItemClass() {
    return `slds-tabs_default__item ${this.isAnalyzeActive ? 'slds-is-active' : ''}`;
  }

  get workmodeTabItemClass() {
    return `slds-tabs_default__item ${this.isWorkmodeActive ? 'slds-is-active' : ''}`;
  }

  get work2TabItemClass() {
    return `slds-tabs_default__item ${this.isWork2Active ? 'slds-is-active' : ''}`;
  }

  get overviewTabIndex() {
    return this.isOverviewActive ? '0' : '-1';
  }

  get monitorTabIndex() {
    return this.isMonitorActive ? '0' : '-1';
  }

  get analyzeTabIndex() {
    return this.isAnalyzeActive ? '0' : '-1';
  }

  get workmodeTabIndex() {
    return this.isWorkmodeActive ? '0' : '-1';
  }

  get work2TabIndex() {
    return this.isWork2Active ? '0' : '-1';
  }

  get currentAgentTitle() {
      return AGENT_TITLES[this.currentAgentId] || AGENT_TITLES['buyer-engagement-agent'];
  }

  get visualPickerOptions() {
      if (this.isHunterAgentActive) {
          return HUNTER_VISUAL_PICKER_OPTIONS;
      }
      if (this.isLeadNurturingAgentActive) {
          return LEAD_NURTURING_VISUAL_PICKER_OPTIONS;
      }
      return VISUAL_PICKER_OPTIONS;
  }

  // Analyze tab always shows the category KPI strip (category totals apply
  // across agents; no need to gate on the active agent).
  get analyzeVisualPickerOptions() {
      return ANALYZE_CATEGORY_VISUAL_PICKER_OPTIONS;
  }

  get showAnalyzeKpis() {
      return true;
  }

  get showKpis() {
      return this.isBuyerEngagementAgentActive || this.isHunterAgentActive || this.isLeadNurturingAgentActive;
  }

  // Buyer Engagement stays on the original Monitor markup (page header
  // with agent picker + visual-picker KPIs + its data table). Every other
  // agent gets the newer <ui-outreach-monitor> chrome. The two are
  // mutually exclusive, so exactly one renders while Monitor is active.
  get showLegacyMonitor() {
      return this.isMonitorActive && this.isBuyerEngagementAgentActive;
  }

  get showOutreachMonitor() {
      return this.isMonitorActive && !this.isBuyerEngagementAgentActive;
  }

  get isBuyerEngagementAgentActive() {
      return this.currentAgentId === 'buyer-engagement-agent';
  }

  get isHunterAgentActive() {
      return this.currentAgentId === 'hunter-agent';
  }

  get isPipelineManagementAgentActive() {
      return this.currentAgentId === 'pipeline-management-agent';
  }

  get isLeadNurturingAgentActive() {
      return this.currentAgentId === 'lead-nurturing-agent';
  }

  get isProspectingAgentActive() {
      return this.currentAgentId === 'prospecting-agent';
  }

  // Optimize tab body: the prospect approval queue replaces the signal
  // workspace only for Autopilot AE with the Logs source selected.
  get showProspectApprovalTable() {
      return this.isProspectingAgentActive && this.optimizeSource === 'logs';
  }

  // Lead Nurturing and Buyer Engagement supply their own Monitor
  // tables; outreach-monitor keeps the KPI / filter chrome and
  // hides its built-in leads datatable.
  get showAgentMonitorTable() {
      return this.isLeadNurturingAgentActive || this.isBuyerEngagementAgentActive;
  }

  get leadNurturingSubChips() {
      return LEAD_NURTURING_SUB_CHIPS.map((chip) => ({
          ...chip,
          className: `lead-nurturing-chip lead-nurturing-chip_${chip.variant}`
      }));
  }

  // Metric-scope toggle in the Lead Nurturing page header. Backs the
  // "Showing Contacts Metrics" / "Showing Leads Metrics" button-menu.
  metricScope = 'contacts';

  // Optimize-tab source switcher in the global header (ai-signals | logs).
  optimizeSource = 'ai-signals';

  // Monitor KPI selection from <ui-outreach-monitor>. Passed into
  // Lead Nurturing so columns/cells can react to KPI / sub-KPI.
  monitorKpiId = 'active-outreach';
  monitorSubKpiId = 'pending-outreach';

  get metricScopeLabel() {
      return this.metricScope === 'leads'
          ? 'Showing Leads Metrics'
          : 'Showing Contacts Metrics';
  }

  handleMetricScopeSelect(event) {
      const value = event.detail?.value;
      if (value === 'contacts' || value === 'leads') {
          this.metricScope = value;
      }
  }

  get filteredRows() {
      const term = this._searchTerm.trim().toLowerCase();
      const rows = this.isLeadNurturingAgentActive ? this._localLeadRows : this._localRows;
      if (!term) return rows;
      const fields = this.isLeadNurturingAgentActive ? LEAD_SEARCH_FIELDS : SEARCH_FIELDS;
      return rows.filter((row) =>
          fields.some((f) => (row[f] || '').toString().toLowerCase().includes(term)),
      );
  }

  get sortedBy() {
      return this._sortedBy;
  }

  get sortedDirection() {
      return this._sortedDirection;
  }

  get metaText() {
      const count = this.filteredRows.length;
      const column = COLUMNS.find((c) => c.fieldName === this._sortedBy);
      const parts = [`${count} item${count === 1 ? '' : 's'}`];
      if (column?.label) parts.push(`Sorted by ${column.label}`);
      parts.push('Updated a few seconds ago');
      return parts.join(' · ');
  }

  get isOverlayFilter() {
      return this.inlineOverlayOpen && this.inlineOverlayMode === 'filter';
  }

  get isOverlayActivity() {
      return this.inlineOverlayOpen && this.inlineOverlayMode === 'activity';
  }

  get isOverlayDetail() {
      return this.inlineOverlayOpen && this.inlineOverlayMode === 'detail';
  }

  get overlayTitle() {
      if (this.inlineOverlayMode === 'filter') return 'Filters';
      if (this.inlineOverlayMode === 'activity') return 'Activity';
      if (this.inlineOverlayMode === 'detail') return this.inlineOverlayRecord?.name || 'Details';
      return '';
  }

  get overlayRecord() {
      return this.inlineOverlayRecord || { id: '', name: '', company: '', owner: '' };
  }

  handleOpenFilterOverlay() {
      this.inlineOverlayMode = 'filter';
      this.inlineOverlayOpen = true;
  }

  handleOpenActivityOverlay(event) {
      const row = event.detail?.row;
      this.inlineOverlayMode = 'activity';
      this.inlineOverlayRecord = row || null;
      this.inlineOverlayOpen = true;
  }

  handleOpenDetailOverlay(event) {
      const row = event.detail?.row;
      this.inlineOverlayMode = 'detail';
      this.inlineOverlayRecord = row || null;
      this.inlineOverlayOpen = true;
  }

  handleCloseInlineOverlay() {
      this.inlineOverlayOpen = false;
      setTimeout(() => {
          if (!this.inlineOverlayOpen) {
              this.inlineOverlayMode = '';
              this.inlineOverlayRecord = null;
          }
      }, 200);
  }

  /* ── Analyze conversations panel ────────────────────────────────────
   * Opens when `ui-analyze-clusters-view` dispatches `conversationsopen`
   * (fired from the row's Conversations badge). Mirrors the Optimize
   * handler exactly: the panel sits as a sibling of the Analyze outer
   * card and shares the same `ui-conversation-panel` component. */
  handleOpenAnalyzeConversations(event) {
      const detail = event.detail || {};
      this.analyzeConvPayload = {
          id: detail.id ?? '',
          clusterName: detail.clusterName ?? 'Conversations',
          category: detail.category ?? '',
          convCount: detail.convCount ?? 0,
          conversations: detail.conversations || []
      };
      this.isAnalyzeConvPanelOpen = true;
  }

  handleCloseAnalyzeConversations() {
      this.isAnalyzeConvPanelOpen = false;
      setTimeout(() => {
          if (!this.isAnalyzeConvPanelOpen) {
              this.analyzeConvPayload = null;
          }
      }, 200);
  }

  /* ── Work2 conversations panel ──────────────────────────────────────
   * Handles both events fired by <ui-conversations-list-view>:
   *   • `analyze` (Analyze button)
   *   • `rowopen` (whole row / chevron click)
   * Same panel opens for either interaction; payload shape mirrors the
   * Analyze conv panel so the same <ui-conversation-panel> just works. */
  handleOpenWork2Conversations(event) {
      const detail = event.detail || {};
      this.work2ConvPayload = {
          id: detail.id ?? '',
          clusterName: detail.title || detail.clusterName || 'Conversation',
          category: detail.company || '',
          convCount: 0,
          conversations: []
      };
      this.isWork2ConvPanelOpen = true;
  }

  handleCloseWork2Conversations() {
      this.isWork2ConvPanelOpen = false;
      setTimeout(() => {
          if (!this.isWork2ConvPanelOpen) {
              this.work2ConvPayload = null;
          }
      }, 200);
  }

  /* ── Filter panel wiring ─────────────────────────────────────────────── */

  handleFiltersApply(event) {
      this.appliedFilters = event.detail?.filters ?? {};
  }

  handleFilterChipRemove(event) {
      const id = event.currentTarget.dataset.facet;
      if (!id) return;
      this.appliedFilters = { ...this.appliedFilters, [id]: [] };
  }

  get hasFilterChips() {
      return this.filterChips.length > 0;
  }

  // Derive display chips from appliedFilters. One chip per facet with a
  // "Label: value +N more" string; parent renders them as <lightning-pill>.
  get filterChips() {
      const chips = [];
      for (const facet of this.filterFacets) {
          const values = this.appliedFilters?.[facet.id] ?? [];
          if (!values.length) continue;
          const labelByValue = Object.fromEntries(
              (facet.options ?? []).map((o) => [o.value, o.label]),
          );
          const first = labelByValue[values[0]] ?? values[0];
          const tail = values.length > 1 ? ` +${values.length - 1}` : '';
          chips.push({
              id: facet.id,
              label: `${facet.label}: ${first}${tail}`
          });
      }
      return chips;
  }

  handleOverviewClick(event) {
    event.preventDefault();
    this.activeTab = 'overview';
    this._resetConvPanels();
  }

  handleMonitorClick(event) {
    event.preventDefault();
    this.activeTab = 'monitor';
    this._resetConvPanels();
  }

  handleAnalyzeClick(event) {
    event.preventDefault();
    this.activeTab = 'analyze';
    this._resetConvPanels();
  }

  handleWorkmodeClick(event) {
    event.preventDefault();
    this.activeTab = 'workmode';
    this._resetConvPanels();
  }

  handleWork2Click(event) {
    event.preventDefault();
    this.activeTab = 'work2';
    this._resetConvPanels();
  }

  /**
   * Wire the segmented pill switcher in <ui-global-agent-hub-header>
   * to the page's tabs. The pill emits `viewchange` with an id of
   * `overview | monitor | optimize`; we translate that to one of the
   * real tab ids (`overview | monitor | workmode`) and reuse the
   * existing per-tab click handlers so any side-effects (like
   * `_resetConvPanels`) still fire.
   *
   * Mapping decisions:
   *   - `overview`  → overview tab (1:1)
   *   - `monitor`   → monitor tab  (1:1)
   *   - `optimize`  → workmode tab (there's no separate optimize
   *     panel; workmode is the closest "act on items" surface).
   */
  handleGlobalHeaderViewChange(event) {
    const viewId = event.detail?.id;
    if (!viewId) return;
    const synthEvent = { preventDefault() {} };
    switch (viewId) {
      case 'overview':
        this.handleOverviewClick(synthEvent);
        break;
      case 'monitor':
        this.handleMonitorClick(synthEvent);
        break;
      case 'optimize':
        this.handleWorkmodeClick(synthEvent);
        break;
      default:
        // Unknown view id: no-op. Keeps future pill additions
        // safe until the mapping is defined here.
        break;
    }
  }

  /**
   * Wire agent context switches from <ui-global-agent-hub-header>
   * into the shared `currentAgentId` used by Monitor (and Analyze)
   * agent-specific views.
   */
  handleGlobalHeaderContextChange(event) {
    const id = event.detail?.id;
    if (!id) return;
    this.currentAgentId = id;
  }

  /**
   * Wire the metric-scope pill (Contacts / Leads) into `metricScope`,
   * which Lead Nurturing Monitor uses to swap its row source.
   */
  handleGlobalHeaderObjectChange(event) {
    const value = event.detail?.value;
    if (value === 'contacts' || value === 'leads') {
      this.metricScope = value;
    }
  }

  /**
   * Wire the Optimize-tab source switcher (AI Signals / Logs) from
   * <ui-global-agent-hub-header> into `optimizeSource`.
   */
  handleGlobalHeaderOptimizeSourceChange(event) {
    const value = event.detail?.value;
    if (value === 'ai-signals' || value === 'logs') {
      this.optimizeSource = value;
    }
  }

  handleMonitorKpiChange(event) {
    const kpiId = event.detail?.kpiId;
    const subKpiId = event.detail?.subKpiId ?? null;
    if (typeof kpiId === 'string' && kpiId) {
      this.monitorKpiId = kpiId;
    }
    this.monitorSubKpiId = subKpiId;
  }

  /**
   * Inverse of the mapping above: derive the pill's selected id
   * from the current page tab. Passed to the header via
   * `selected-view-id={activeViewIdForHeader}` so the pill stays
   * in sync when a user changes tabs via the tab bar itself
   * (rather than through the pill). Returns `null` for tabs that
   * have no pill representation (`analyze`, `work2`); the header
   * treats that as "leave the previous selection intact".
   */
  get activeViewIdForHeader() {
    switch (this.activeTab) {
      case 'overview': return 'overview';
      case 'monitor':  return 'monitor';
      case 'workmode': return 'optimize';
      default:         return null;
    }
  }

  /* Hide the Analyze and Work2 conversations panels when any tab is
   * clicked so panels don't linger across tab switches. Called from all
   * tab handlers above. Idempotent when the panels are already closed. */
  _resetConvPanels() {
    this.isAnalyzeConvPanelOpen = false;
    this.analyzeConvPayload = null;
    this.isWork2ConvPanelOpen = false;
    this.work2ConvPayload = null;
  }

  handleOverviewChannelChange(event) {
      this.overviewChannel = event.detail.value;
  }

  handleOverviewActivityDateChange(event) {
      this.overviewActivityDate = event.detail.value;
  }

  handleOverviewMenuSelect() {
      // Placeholder for menu-select events from chart-metric cards.
  }

  handleRecommendationAction() {
      // Placeholder for recommendation CTA clicks.
  }

  handleEngagementChannelChange(event) {
      this.overviewEngagementChannel = event.detail.value;
  }

  get currentChannel() {
      return CHANNEL_DATA[this.overviewEngagementChannel] || CHANNEL_DATA[DEFAULT_ENGAGEMENT_CHANNEL];
  }

  /**
   * KPI tiles for the Overview engagement section. Below 266.9.0 the
   * funnel + donut charts are hidden and the KPIs render as a
   * horizontal row (default `kpis`). At 266.9.0+ the charts return and
   * the KPIs stack vertically beside them; when a channel provides a
   * `kpisWithCharts` variant (currently just Email), use that instead.
   * Falls back to the default `kpis` for channels without a variant.
   */
  get currentChannelKpis() {
      const ch = this.currentChannel;
      if (hasFeature('scc.overview.engagement-charts') && Array.isArray(ch.kpisWithCharts)) {
          return ch.kpisWithCharts;
      }
      return ch.kpis;
  }

  get currentChannelFunnelTitle() {
      return this.currentChannel.funnel.title;
  }

  get currentChannelFunnelStages() {
      return this.currentChannel.funnel.stages;
  }

  get currentChannelHealthTitle() {
      return this.currentChannel.health.title;
  }

  get currentChannelHealthSegments() {
      return this.currentChannel.health.segments;
  }

  get fixAnalysisTitle() {
      return CHANNEL_DATA.email.analysis.title;
  }

  get fixAnalysisScored() {
      return CHANNEL_DATA.email.analysis.scored;
  }

  get fixAnalysisCriteria() {
      return CHANNEL_DATA.email.analysis.criteria;
  }

  get currentChannelSubtitle() {
      return `${this.currentChannel.label} funnel performance and outcome breakdown`;
  }

  /**
   * Agent Influenced Outcomes wrapper class. Below 266.9.0 the wrapper
   * uses its default 3-column layout with the Records Assigned tile
   * spanning both rows on the left. At 266.9.0+ the legacy top-row
   * reappears (with its own Records Assigned chart card), so this
   * modifier hides the AIO Records Assigned tile via CSS and flips the
   * grid to a 4-column single row. Gated on `scc.overview.aio-4-tile-row`
   * declared in uxReleases.js.
   */
  get agentInfluencedOutcomesClass() {
      return hasFeature('scc.overview.aio-4-tile-row')
          ? 'cc-agent-influenced-outcomes cc-agent-influenced-outcomes_row-4'
          : 'cc-agent-influenced-outcomes';
  }

  /**
   * Engagement grid layout class. At 266.9.0+ the base 3-column grid
   * lays the KPI stack next to the funnel and donut cards (the current
   * default). Below 266.9.0 the funnel + donut are hidden via their own
   * data-ux-version tags; this modifier collapses the grid to a single
   * column and turns the stack into a horizontal 4-tile KPI row so the
   * lone remaining child fills the row. Gated on the
   * `scc.overview.engagement-charts` feature key declared in
   * uxReleases.js.
   */
  get engagementGridClass() {
      return hasFeature('scc.overview.engagement-charts')
          ? 'cc-overview__engagement-grid'
          : 'cc-overview__engagement-grid cc-overview__engagement-grid_kpis-only';
  }

  handleSearchFromHeader(event) {
      this._searchTerm = event.detail?.value || '';
  }

  handleAgentChange(event) {
      if (!event.detail?.name) {
          return;
      }
      if (event.detail.name === 'agent') {
          this.currentAgentId = event.detail.agentId || 'buyer-engagement-agent';
          return;
      }
      if (event.detail.name === 'visualPicker') {
          this.selectedVisualPicker = event.detail.value || this.selectedVisualPicker;
      }
  }

  /**
   * Analyze tab wrapper for `<ui-page-header>`'s `change` event. Same shape
   * as `handleAgentChange` but routes visualPicker changes to the Analyze
   * tab's own state (`selectedAnalyzeVisualPicker`) so Monitor and Analyze
   * KPI selections stay independent. Agent changes still update the shared
   * `currentAgentId`: the agent picker is intentionally shared across tabs.
   */
  handleAnalyzeChange(event) {
      if (!event.detail?.name) {
          return;
      }
      if (event.detail.name === 'agent') {
          this.currentAgentId = event.detail.agentId || 'buyer-engagement-agent';
          return;
      }
      if (event.detail.name === 'visualPicker') {
          this.selectedAnalyzeVisualPicker =
              event.detail.value || this.selectedAnalyzeVisualPicker;
      }
  }

  handleSort(event) {
      const { fieldName, sortDirection } = event.detail;
      const clone = [...this._localRows];
      clone.sort((a, b) => {
          let av = a[fieldName] ?? '';
          let bv = b[fieldName] ?? '';
          if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
          if (av < bv) return sortDirection === 'asc' ? -1 : 1;
          if (av > bv) return sortDirection === 'asc' ? 1 : -1;
          return 0;
      });
      this._localRows = clone;
      this._sortedBy = fieldName;
      this._sortedDirection = sortDirection;
  }

  handleRowAction(event) {
      const action = event.detail.action;
      const row = event.detail.row;
      if (action.name === 'view') {
          this.dispatchEvent(
              new CustomEvent('view', { detail: { id: row.id }, bubbles: true, composed: true }),
          );
      } else if (action.name === 'edit') {
          this.dispatchEvent(
              new CustomEvent('edit', { detail: { id: row.id }, bubbles: true, composed: true }),
          );
      } else if (action.name === 'delete') {
          this._localRows = this._localRows.filter((r) => r.id !== row.id);
          this.dispatchEvent(
              new CustomEvent('delete', { detail: { id: row.id }, bubbles: true, composed: true }),
          );
      }
  }

  connectedCallback() {
      const accountsById = Object.fromEntries(
          getAllAccounts().map((a) => [a.id, a.name]),
      );
      this._localRows = getAllOpportunities().map((o) => ({
          ...o,
          accountName: accountsById[o.accountId] ?? '',
          probability: (o.probability ?? 0) / 100,
      }));
      this._localLeadRows = getAllLeads();
  }

  renderedCallback() {
      this._applyUxVersionVisibility();
      this._syncEngagementChartHeight();
  }

  _applyUxVersionVisibility() {
      this.template.querySelectorAll('[data-ux-version]').forEach((el) => {
          const version = el.dataset.uxVersion;
          el.style.display = hiddenVersions.includes(version) ? 'none' : '';
      });
  }

  disconnectedCallback() {
      this._teardownEngagementStackObserver();
  }

  _syncEngagementChartHeight() {
      const stack = this.template.querySelector('.cc-overview__engagement-stack');
      if (!stack) {
          // Overview tab not mounted (or engagement grid not rendered). Detach any prior observer.
          this._teardownEngagementStackObserver();
          return;
      }

      if (this._observedStack !== stack) {
          this._teardownEngagementStackObserver();
          this._observedStack = stack;
          if (typeof ResizeObserver !== 'undefined') {
              this._stackObserver = new ResizeObserver(() => this._applyEngagementChartHeight());
              this._stackObserver.observe(stack);
          }
      }

      this._applyEngagementChartHeight();
  }

  _applyEngagementChartHeight() {
      const stack = this._observedStack;
      if (!stack) return;
      // The KPI stack sets the row height. Push that measurement onto the
      // funnel and donut so all three columns stay flush as channels change.
      stack.style.minHeight = '';
      const natural = stack.getBoundingClientRect().height;
      if (!natural) return;
      const height = `${natural}px`;
      // Guarded because the stack is under a ResizeObserver that calls
      // back into here.
      if (stack.style.minHeight !== height) stack.style.minHeight = height;
      const chartHosts = this.template.querySelectorAll('.cc-overview__engagement-chart');
      chartHosts.forEach((host) => {
          if (host.style.height !== height) host.style.height = height;
      });
  }

  _teardownEngagementStackObserver() {
      if (this._stackObserver) {
          this._stackObserver.disconnect();
          this._stackObserver = null;
      }
      this._observedStack = null;
  }

}
