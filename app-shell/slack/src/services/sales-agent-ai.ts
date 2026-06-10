/**
 * Sales Agent AI Service
 *
 * Handles natural language interactions with the LLM for:
 * - Finding prospects based on criteria
 * - Generating outreach emails
 * - Parsing approval intents
 */

import { sendToSlackbot, simulateTypingDelay, type ChatMessage } from './slackbot-api';

const SALES_AGENT_SYSTEM_PROMPT = `You are a Sales Agent AI assistant built into Slack. You help sales reps find prospects, draft outreach emails, and manage their pipeline.

When the user asks you to find prospects, respond ONLY with a JSON array in this exact format:
[{"name": "Full Name", "company": "Company Name", "title": "Job Title", "industry": "Industry", "score": 85}]

When the user asks you to draft an email, respond with a JSON object in this exact format:
{"subject": "Email subject", "body": "Email body with proper line breaks"}

When the user asks about approvals, respond with natural language.

Always be concise and action-oriented.`;

interface ProspectSearchCriteria {
  industry?: string;
  title?: string;
  company?: string;
  location?: string;
  count?: number;
}

export interface GeneratedProspect {
  name: string;
  company: string;
  title: string;
  industry?: string;
  score?: number;
  email?: string;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}

/**
 * Find prospects using LLM based on natural language criteria
 */
export async function findProspects(
  criteriaText: string,
  conversationHistory: ChatMessage[] = []
): Promise<{ prospects: GeneratedProspect[]; rawResponse: string }> {
  await simulateTypingDelay();

  // Always use mock data - no API calls
  const mockProspects = generateMockProspects(criteriaText);
  return { prospects: mockProspects, rawResponse: 'Generated mock prospects' };
}

/**
 * Generate outreach email using LLM
 */
export async function generateOutreachEmail(
  leadName: string,
  leadCompany: string,
  leadTitle: string,
  context?: string,
  conversationHistory: ChatMessage[] = []
): Promise<GeneratedEmail> {
  await simulateTypingDelay();

  // Always use mock data - no API calls
  return generateMockEmail(leadName, leadCompany, leadTitle);
}

/**
 * Parse natural language approval intent
 */
export async function parseApprovalIntent(
  message: string,
  draftContext: Array<{ id: string; leadName: string }>,
  conversationHistory: ChatMessage[] = []
): Promise<{
  action: 'approve_all' | 'approve_one' | 'edit' | 'reject' | 'unclear';
  draftId?: string;
  leadName?: string;
}> {
  // Simple keyword matching (no LLM call needed for common patterns)
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('approve all') || lowerMessage.includes('send all')) {
    return { action: 'approve_all' };
  }

  if (lowerMessage.includes('approve') || lowerMessage.includes('send') || lowerMessage.includes('looks good')) {
    // Check if they mentioned a specific lead
    for (const draft of draftContext) {
      if (lowerMessage.includes(draft.leadName.toLowerCase())) {
        return { action: 'approve_one', draftId: draft.id, leadName: draft.leadName };
      }
    }
    // If only one draft, assume they mean that one
    if (draftContext.length === 1) {
      return { action: 'approve_one', draftId: draftContext[0].id, leadName: draftContext[0].leadName };
    }
    return { action: 'approve_all' };
  }

  if (lowerMessage.includes('edit') || lowerMessage.includes('change')) {
    for (const draft of draftContext) {
      if (lowerMessage.includes(draft.leadName.toLowerCase())) {
        return { action: 'edit', draftId: draft.id, leadName: draft.leadName };
      }
    }
    return { action: 'unclear' };
  }

  if (lowerMessage.includes('reject') || lowerMessage.includes("don't send") || lowerMessage.includes('skip')) {
    return { action: 'reject' };
  }

  return { action: 'unclear' };
}

// ─── Mock Data Generators (Fallbacks) ──────────────────────────────────────

function generateMockProspects(criteria: string): GeneratedProspect[] {
  const lowerCriteria = criteria.toLowerCase();

  const firstNames = ['Sarah', 'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Jamie'];
  const lastNames = ['Chen', 'Kumar', 'Johnson', 'Williams', 'Garcia', 'Martinez', 'Davis', 'Rodriguez'];

  // Smart company/industry matching based on criteria
  let companies = ['TechCorp', 'Innovate', 'Future Systems', 'Digital Dynamics', 'Cloud Solutions'];
  let industries = ['SaaS', 'Technology', 'Enterprise Software'];
  let titles = ['VP of Sales', 'Director of Operations', 'Head of Business Development', 'Chief Revenue Officer'];

  if (lowerCriteria.includes('saas')) {
    companies = ['DataFlow', 'SyncSpace', 'CloudHub', 'TeamForce', 'AgileWorks'];
    industries = ['SaaS', 'Enterprise Software', 'Cloud Services'];
  } else if (lowerCriteria.includes('fintech')) {
    companies = ['PayFlow', 'FinanceHub', 'CryptoVest', 'BankTech', 'LendingTree'];
    industries = ['FinTech', 'Financial Services', 'Banking'];
  } else if (lowerCriteria.includes('healthcare')) {
    companies = ['HealthSync', 'MediConnect', 'CareCloud', 'WellTech', 'PatientHub'];
    industries = ['Healthcare', 'Medical Technology', 'Health IT'];
  }

  if (lowerCriteria.includes('vp')) {
    titles = ['VP of Sales', 'VP of Revenue', 'VP of Business Development', 'VP of Growth'];
  } else if (lowerCriteria.includes('cto')) {
    titles = ['CTO', 'VP of Engineering', 'Chief Technology Officer', 'Head of Technology'];
  } else if (lowerCriteria.includes('ceo')) {
    titles = ['CEO', 'Founder & CEO', 'Chief Executive Officer', 'Co-Founder'];
  }

  const count = 5;
  const prospects: GeneratedProspect[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[i % lastNames.length];
    const company = companies[i % companies.length];

    prospects.push({
      name: `${firstName} ${lastName}`,
      company: `${company} Inc`,
      title: titles[i % titles.length],
      industry: industries[i % industries.length],
      score: 78 + Math.floor(Math.random() * 18),
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
    });
  }

  return prospects;
}

function generateMockEmail(leadName: string, leadCompany: string, leadTitle: string): GeneratedEmail {
  const firstName = leadName.split(' ')[0];

  return {
    subject: `Quick question about ${leadCompany}'s sales process`,
    body: `Hi ${firstName},

I hope this email finds you well. I came across ${leadCompany} and was impressed by your recent growth.

I wanted to reach out because we've helped companies like yours streamline their sales operations and increase productivity by 40%. As ${leadTitle}, I thought you'd be interested in seeing how we can help your team close deals faster.

Would you be open to a quick 15-minute call next week to explore if there's a fit?

Best regards,
Carmen Vega
Senior Business Operations Manager
Acme Inc`,
  };
}

/**
 * Generate a conversational response using the LLM
 */
export async function generateConversationalResponse(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  await simulateTypingDelay();

  // Simple mock responses - no API calls
  return (
    "I can help you in Slackbot:\n" +
    "• Find prospects (e.g., 'find VPs in SaaS companies')\n" +
    "• Assign prospects to one of two agent types\n" +
    "• Review and approve drafts (e.g., 'show me the drafts' or 'approve all')\n\n" +
    "Agent options in Slackbot:\n" +
    "• Customer Engagement Agent: autonomously qualifies prospects and tries to book meetings on your behalf.\n" +
    "• Hunter Agent: drafts outreach emails that you review and approve before send.\n\n" +
    "Hunter can also run on a cadence, so Slackbot will periodically ask you to review queued messages.\n\n" +
    "Try: 'assign all to customer engagement' or 'assign all to hunter'."
  );
}
