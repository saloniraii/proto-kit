/**
 * Available tools - single source of truth for all AOP steps.
 * Each tool declares which steps it belongs to via the `steps` array.
 * Icons are string ids; render with getToolIconSvg(id) in ui.
 */

export const AVAILABLE_TOOLS = [
  {
    id: "zoominfo_lookup",
    name: "ZoomInfo Lookup",
    description: "Find and enrich contact information from ZoomInfo database",
    icon: "sparkle",
    category: "web",
    color: "color1",
    steps: ["account_research", "find_prospects"],
    useCase: "Enrich contacts and accounts with ZoomInfo data for outreach and research.",
    exampleUsage: [
      "• Use {{tool}} to find direct dial and email for decision makers at target accounts.",
    ],
    tabs: [
      { label: "Org Chart", example: "• Use {{tool}} to find direct dial and email for decision makers at target accounts." },
      { label: "News", example: "• Use {{tool}} to surface recent news about leadership changes at a prospect's company." },
      { label: "Intent", example: "• Use {{tool}} to identify accounts showing buying intent for your product category." },
      { label: "Scoops", example: "• Use {{tool}} to uncover funding rounds or M&A activity at key accounts." },
    ],
    details: {
      inputs: [
        { name: "Person Name", description: "Full name of the person to look up", type: "Text" },
        { name: "Company", description: "Current or recent company for disambiguation", type: "Text" },
        { name: "Enrich Data", description: "Pull additional profile data and work history", type: "Boolean" },
      ],
      outputs: [
        { name: "Profile", description: "ZoomInfo contact profile information", type: "JSON" },
        { name: "Work History", description: "Employment history and positions", type: "JSON" },
        { name: "Contact Info", description: "Available contact information", type: "JSON" },
      ],
    },
  },
  {
    id: "website_research",
    name: "Website Research",
    description: "Analyze company websites to extract business intelligence and insights",
    icon: "sparkle",
    category: "web",
    color: "color2",
    steps: ["account_research", "find_prospects"],
    useCase: "Extract business intelligence and insights from company websites.",
    exampleUsage: [
      "• Use {{tool}} to see if they have SOC 2 certification on their site.",
    ],
    tabs: [
      { label: "Products", example: "• Use {{tool}} to analyze a competitor's product lineup and pricing model." },
      { label: "Tech Stack", example: "• Use {{tool}} to discover what technologies a prospect is running." },
      { label: "Compliance", example: "• Use {{tool}} to check if a company has SOC 2 or ISO certifications on their site." },
    ],
    details: {
      inputs: [
        { name: "Website URL", description: "Company website URL to research", type: "URL" },
        { name: "Research Areas", description: "Specific areas to analyze (products, pricing, customers, tech stack)", type: "Long text" },
        { name: "Competitive Analysis", description: "Include competitive positioning insights", type: "Boolean" },
      ],
      outputs: [
        { name: "Business Overview", description: "Company business model and offerings", type: "Long text" },
        { name: "Products/Services", description: "List of products and services offered", type: "JSON" },
        { name: "Key Insights", description: "Strategic insights and talking points", type: "JSON" },
      ],
    },
  },
  {
    id: "crm_lookup",
    name: "CRM Lookup",
    description: "Search and retrieve records from your CRM system",
    icon: "sparkle",
    category: "data",
    color: "color3",
    steps: ["account_research", "find_prospects", "actions"],
    useCase: "Search and retrieve records from your CRM system.",
    exampleUsage: [
      "• Use {{tool}} to see if the sales team size is greater than 20.",
    ],
    tabs: [
      { label: "Accounts", example: "• Use {{tool}} to pull the latest account details and activity history." },
      { label: "Contacts", example: "• Use {{tool}} to find all contacts at a target account and their roles." },
      { label: "Opportunities", example: "• Use {{tool}} to review open opportunities and their current stage." },
    ],
    details: {
      inputs: [
        { name: "Search Query", description: "Company name, contact name, or deal name", type: "Text" },
        { name: "Record Type", description: "Type of record (Account, Contact, Opportunity)", type: "Text" },
        { name: "Include History", description: "Include activity history and notes", type: "Boolean" },
      ],
      outputs: [
        { name: "Records", description: "Matching CRM records", type: "JSON" },
        { name: "Activities", description: "Related activities and touchpoints", type: "JSON" },
      ],
    },
  },
 
  {
    id: "check_signals",
    name: "Check For Signals",
    description: "Monitor and detect preconfigured buying signals and trigger events",
    icon: "sparkle",
    category: "data",
    color: "color4",
    steps: ["account_research", "find_prospects"],
    useCase: "Monitor and detect preconfigured buying signals and trigger events.",
    exampleUsage: [
      "• Use {{tool}} to prioritize accounts with recent funding or hiring signals.",
    ],
    tabs: [
      { label: "Funding", example: "• Use {{tool}} to find accounts that recently closed a funding round." },
      { label: "Hiring", example: "• Use {{tool}} to spot companies rapidly scaling their sales or engineering teams." },
      { label: "Tech Changes", example: "• Use {{tool}} to detect when a prospect adopts or drops a competing solution." },
    ],
    details: {
      inputs: [
        { name: "Company ID", description: "Company or account ID to check signals for", type: "Text" },
        { name: "Signal Types", description: "Types of signals to check (funding, hiring, tech changes, news)", type: "Long text" },
        { name: "Time Range", description: "How far back to look for signals (days)", type: "Number" },
      ],
      outputs: [
        { name: "Signals", description: "List of detected signals with details", type: "JSON" },
        { name: "Priority Score", description: "Overall signal strength score", type: "Number" },
        { name: "Recommendations", description: "Suggested actions based on signals", type: "Long text" },
      ],
    },
  },
  {
    id: "analyze_conversations",
    name: "Analyze Past Conversations",
    description: "Extract insights from historical CRM notes and conversation records",
    icon: "sparkle",
    category: "data",
    color: "color5",
    steps: ["account_research", "find_prospects"],
    useCase: "Tell your agent to gather context from past call transcripts, emails, and notes fields.",
    exampleUsage: [
      "• Use {{tool}} to find accounts that talked about issues with AWS integration.",
    ],
    tabs: [
      { label: "Calls", example: "• Use {{tool}} to review past call transcripts for mentions of integration pain points." },
      { label: "Emails", example: "• Use {{tool}} to surface accounts that discussed budget timelines in recent threads." },
      { label: "Meetings", example: "• Use {{tool}} to extract action items and commitments from previous meeting notes." },
    ],
    details: {
      inputs: [
        { name: "Account ID", description: "Account or contact ID to analyze", type: "Text" },
        { name: "Conversation Types", description: "Types to analyze (calls, emails, meetings, notes)", type: "Text" },
        { name: "Analysis Focus", description: "What to extract (pain points, objections, interests)", type: "Long text" },
      ],
      outputs: [
        { name: "Summary", description: "Synthesized summary of past conversations", type: "Long text" },
        { name: "Key Themes", description: "Recurring themes and topics", type: "JSON" },
        { name: "Action Items", description: "Outstanding commitments or follow-ups", type: "JSON" },
      ],
    },
  },

  // ---- Actions tools ----
  {
    id: "draft_email",
    name: "Draft Email",
    description: "Generate personalized outreach emails for prospects",
    icon: "sparkle",
    category: "web",
    color: "color1",
    steps: ["actions"],
    useCase: "Draft personalized sales emails tailored to each prospect's profile and pain points.",
    tabs: [
      { label: "Cold Outreach", example: "• Use {{tool}} to draft a first-touch email referencing the prospect's recent funding round." },
      { label: "Follow-up", example: "• Use {{tool}} to write a follow-up email after a discovery call." },
      { label: "Breakup", example: "• Use {{tool}} to craft a final-touch email that creates urgency." },
    ],
    details: {
      inputs: [
        { name: "Prospect", description: "Prospect name and context", type: "Text" },
        { name: "Email Type", description: "Cold, follow-up, breakup, etc.", type: "Text" },
        { name: "Personalization", description: "Key angles for personalization", type: "Long text" },
      ],
      outputs: [
        { name: "Subject", description: "Email subject line", type: "Text" },
        { name: "Body", description: "Email body content", type: "Long text" },
      ],
    },
  },
  {
    id: "send_email",
    name: "Send Email",
    description: "Send an approved email through your connected email provider",
    icon: "sparkle",
    category: "web",
    color: "color2",
    steps: ["actions"],
    useCase: "Send drafted and approved emails to prospects with tracking enabled.",
    tabs: [
      { label: "Send", example: "• Use {{tool}} to deliver the approved outreach email with open tracking." },
      { label: "Schedule", example: "• Use {{tool}} to schedule the email to send at the optimal time." },
    ],
    details: {
      inputs: [
        { name: "To", description: "Recipient email address", type: "Text" },
        { name: "Subject", description: "Email subject", type: "Text" },
        { name: "Body", description: "Email body HTML", type: "Long text" },
      ],
      outputs: [
        { name: "Status", description: "Delivery status", type: "Text" },
        { name: "Tracking ID", description: "Email tracking identifier", type: "Text" },
      ],
    },
  },
  {
    id: "write_call_script",
    name: "Write Call Script",
    description: "Generate a call script tailored to the prospect and meeting context",
    icon: "sparkle",
    category: "data",
    color: "color3",
    steps: ["actions"],
    useCase: "Create call scripts with talking points, questions, and objection handlers.",
    tabs: [
      { label: "Discovery", example: "• Use {{tool}} to prepare a discovery call script with open-ended qualification questions." },
      { label: "Demo", example: "• Use {{tool}} to create a demo script highlighting features relevant to the prospect." },
    ],
    details: {
      inputs: [
        { name: "Prospect", description: "Prospect context and background", type: "Long text" },
        { name: "Call Type", description: "Discovery, demo, follow-up", type: "Text" },
      ],
      outputs: [
        { name: "Script", description: "Structured call script", type: "Long text" },
        { name: "Questions", description: "Discovery questions", type: "JSON" },
      ],
    },
  },
  {
    id: "send_slack",
    name: "Send Slack Message",
    description: "Post a message to a Slack channel or direct message a team member",
    icon: "sparkle",
    category: "web",
    color: "color4",
    steps: ["actions"],
    useCase: "Notify your team about new prospects, actions, or updates via Slack.",
    tabs: [
      { label: "Channel", example: "• Use {{tool}} to post a summary of new qualified accounts to #sales-team." },
      { label: "DM", example: "• Use {{tool}} to send the account owner a direct message with next steps." },
    ],
    details: {
      inputs: [
        { name: "Channel/User", description: "Slack channel or user to message", type: "Text" },
        { name: "Message", description: "Message content", type: "Long text" },
      ],
      outputs: [
        { name: "Status", description: "Delivery status", type: "Text" },
      ],
    },
  },
  {
    id: "schedule_meeting",
    name: "Schedule Meeting",
    description: "Book a meeting on the prospect's or rep's calendar",
    icon: "sparkle",
    category: "data",
    color: "color5",
    steps: ["actions"],
    useCase: "Schedule follow-up meetings and demos with prospects.",
    tabs: [
      { label: "Book", example: "• Use {{tool}} to schedule a 30-minute discovery call with the prospect." },
      { label: "Reschedule", example: "• Use {{tool}} to find a new time slot for a postponed meeting." },
    ],
    details: {
      inputs: [
        { name: "Attendees", description: "People to invite", type: "Long text" },
        { name: "Duration", description: "Meeting length in minutes", type: "Number" },
        { name: "Type", description: "Discovery, demo, follow-up", type: "Text" },
      ],
      outputs: [
        { name: "Event ID", description: "Calendar event identifier", type: "Text" },
        { name: "Link", description: "Meeting link", type: "URL" },
      ],
    },
  },
];

export function getToolById(id) {
  return AVAILABLE_TOOLS.find((t) => t.id === id);
}

export function getToolsForStep(stepKey) {
  return AVAILABLE_TOOLS.filter((t) => t.steps && t.steps.includes(stepKey));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Build complete tool-mention badge HTML.
 * @param {object} tool - Tool object (needs at least id, name, category, color, icon)
 * @param {object} [options]
 * @param {boolean} [options.dismissable=false] - Include dismiss (x) button
 */
export function buildToolBadgeHtml(tool, { dismissable = false } = {}) {
  const iconSvg = getToolIconSvg(tool.icon);
  const colorAttr = tool.color ? ` data-color="${escapeHtml(tool.color)}"` : "";
  const dismissHtml = dismissable ? '<span class="tool-dismiss" data-action="dismiss"></span>' : "";
  return `<span class="tool-mention" data-tool-id="${escapeHtml(tool.id)}" data-id="${escapeHtml(tool.id)}" data-name="${escapeHtml(tool.name)}" data-category="${escapeHtml(tool.category || "")}"${colorAttr} contenteditable="false"><span class="slds-icon_container slds-icon_container_circle icon-container"><span class="tool-icon">${iconSvg}</span></span><span class="tool-label">${escapeHtml(tool.name)}</span>${dismissHtml}</span>`;
}

/** Return SVG markup for tool icon (for category or icon id). */
export function getToolIconSvg(iconId) {
  const icons = {
    building: '<svg class="slds-icon slds-icon-text-default" aria-hidden="true"><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="/assets/icons/utility-sprite/svg/symbols.svg#account"></use></svg>',
    userPlus: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
    zoominfo: '<svg class="slds-icon " style="fill:#FFF; width:14px; height:14px;" aria-hidden="true"><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="/assets/images/zoominfo.svg"></use></svg>',
    globe: '<svg class="slds-icon  slds-icon-text-default" style="fill:#FFF" aria-hidden="true"><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="/assets/icons/action-sprite/svg/symbols.svg#web_link"></use></svg>',
    mail: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    send: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/></svg>',
    database: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    clipboard: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>',
    calendar: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    target: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    trendingUp: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    phone: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    fileSpreadsheet: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h2"/><path d="M8 17h2"/><path d="M14 13h2"/><path d="M14 17h2"/></svg>',
    zap: '<svg class="slds-icon slds-icon-text-default" style="fill:#FFF" aria-hidden="true"><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="/assets/icons/custom-sprite/svg/symbols.svg#custom30"></use></svg>',
    cloud: '<svg class="slds-icon slds-icon-text-default" style="fill:#FFF" aria-hidden="true"><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="/assets/icons/utility-sprite/svg/symbols.svg#salesforce1"></use></svg>',
    sparkle: '<svg class="slds-icon slds-icon-text-default" style="fill:#FFF" aria-hidden="true"><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="/assets/icons/utility-sprite/svg/symbols.svg#sparkle"></use></svg>',
    sparkles: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
  };
  return icons[iconId] || icons.zap;
}
