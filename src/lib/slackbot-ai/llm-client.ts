import type { PipelineLead, AccountSummary } from '@slack/components/slackbot-blocks/slackbot-blocks';
import type { BlockInstruction, ChatTurn, CrmContext, LlmReply, ToolCallInfo } from './types';
import { buildSystemPrompt } from './system-prompt';

const CHAT_COMPLETIONS_PATH = '/api/llm/chat/completions';

const isConfigured = Boolean(import.meta.env.VITE_LLM_GATEWAY_URL);
const model = import.meta.env.VITE_LLM_DEFAULT_GATEWAY_MODEL ?? 'claude-haiku-4-5-20251001';

export function isLlmConfigured(): boolean {
  return isConfigured;
}

type ChatRole = 'system' | 'user' | 'assistant' | 'tool';

interface ToolCallMessagePart {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

interface ChatMessage {
  role: ChatRole;
  content: string | null;
  tool_calls?: ToolCallMessagePart[];
  tool_call_id?: string;
}

interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  tools?: ToolDefinition[];
  tool_choice?: 'auto' | 'none';
  max_tokens?: number;
  temperature?: number;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
      tool_calls?: Array<{
        id?: string;
        type?: string;
        function?: {
          name?: string;
          arguments?: string;
        };
      }>;
    };
  }>;
}

const tools: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'render_sales_tracker',
      description: "Render the pipeline / sales tracker view showing the user's leads.",
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Optional title for the tracker (default: "Sales Tracker").' },
          leads: {
            type: 'array',
            description: 'The leads to show. Pull from the CRM context in the system prompt.',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                company: { type: 'string' },
                stage: { type: 'string', enum: ['New', 'Contacted', 'Qualified', 'Demo scheduled', 'Closed won', 'Closed lost'] },
                nextStep: { type: 'string' },
              },
              required: ['name', 'company', 'stage', 'nextStep'],
            },
          },
        },
        required: ['leads'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'render_account_brief',
      description:
        'Render an Account Brief — a structured summary of a specific account, with sections like Overview, Recent activity, Risks, and Next steps.',
      parameters: {
        type: 'object',
        properties: {
          accountName: { type: 'string', description: 'The account name being briefed (e.g., "Acme Corp").' },
          subtitle: { type: 'string', description: 'Optional subtitle (default: "Account Brief").' },
          sections: {
            type: 'array',
            description: '2–4 sections of the brief. Each has a heading and 2–4 bullet points.',
            items: {
              type: 'object',
              properties: {
                heading: { type: 'string' },
                bullets: { type: 'array', items: { type: 'string' } },
              },
              required: ['heading', 'bullets'],
            },
          },
        },
        required: ['accountName', 'sections'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'render_email_draft',
      description: 'Render a draft email. Use when the user asks you to draft, write, or compose an outreach email.',
      parameters: {
        type: 'object',
        properties: {
          to: { type: 'string' },
          subject: { type: 'string' },
          body: { type: 'string', description: 'Plain-text email body. Use \\n for line breaks. 3–6 sentences.' },
        },
        required: ['to', 'subject', 'body'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'render_account_list',
      description: 'Render the list of accounts the user is working.',
      parameters: {
        type: 'object',
        properties: {
          accounts: {
            type: 'array',
            description: 'The accounts to show. Pull from the CRM context in the system prompt.',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                industry: { type: 'string' },
                arrPotential: { type: 'string' },
                contacts: { type: 'number' },
              },
              required: ['name', 'industry', 'arrPotential', 'contacts'],
            },
          },
        },
        required: ['accounts'],
      },
    },
  },
];

export async function generateReply(history: ChatTurn[], context: CrmContext): Promise<LlmReply> {
  if (!isConfigured) {
    throw new Error(
      'LLM gateway is not configured. Set VITE_LLM_GATEWAY_URL and LLM_GATEWAY_KEY in .env, then restart `npm run dev`.',
    );
  }

  const body: ChatCompletionRequest = {
    model,
    messages: [
      { role: 'system', content: buildSystemPrompt(context) },
      ...historyToMessages(history),
    ],
    tools,
    tool_choice: 'auto',
    max_tokens: 800,
    temperature: 0.6,
  };

  const res = await fetch(CHAT_COMPLETIONS_PATH, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer set-by-vite-proxy',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text ? `${res.status} ${res.statusText}: ${text}` : `${res.status} ${res.statusText}`);
  }

  const json: ChatCompletionResponse = await res.json();
  const choice = json.choices?.[0];
  const text = choice?.message?.content ?? '';
  const rawToolCall = choice?.message?.tool_calls?.[0];

  let block: BlockInstruction | undefined;
  let toolCall: ToolCallInfo | undefined;
  if (rawToolCall?.type === 'function' && rawToolCall.function?.name && rawToolCall.function?.arguments) {
    block = parseToolCall(rawToolCall.function.name, rawToolCall.function.arguments);
    if (block) {
      toolCall = {
        id: rawToolCall.id || `call_${Date.now()}`,
        name: rawToolCall.function.name,
        argumentsJson: rawToolCall.function.arguments,
      };
    }
  }

  return { text, block, toolCall };
}

function historyToMessages(history: ChatTurn[]): ChatMessage[] {
  const messages: ChatMessage[] = [];
  for (const t of history) {
    if (t.role === 'user') {
      messages.push({ role: 'user', content: t.content });
      continue;
    }
    if (t.toolCall) {
      messages.push({
        role: 'assistant',
        content: t.content ? t.content : null,
        tool_calls: [
          {
            id: t.toolCall.id,
            type: 'function',
            function: { name: t.toolCall.name, arguments: t.toolCall.argumentsJson },
          },
        ],
      });
      messages.push({
        role: 'tool',
        tool_call_id: t.toolCall.id,
        content: `Rendered ${t.toolCall.name} in the Slack UI. The user has already seen this block.`,
      });
      continue;
    }
    if (t.content) {
      messages.push({ role: 'assistant', content: t.content });
    }
  }
  return messages;
}

function parseToolCall(name: string, argsJson: string): BlockInstruction | undefined {
  let args: Record<string, unknown>;
  try {
    const parsed = JSON.parse(argsJson);
    if (!parsed || typeof parsed !== 'object') return undefined;
    args = parsed as Record<string, unknown>;
  } catch {
    return undefined;
  }

  switch (name) {
    case 'render_sales_tracker': {
      if (!Array.isArray(args.leads)) return undefined;
      return {
        kind: 'sales-tracker',
        title: typeof args.title === 'string' ? args.title : undefined,
        leads: args.leads as PipelineLead[],
      };
    }
    case 'render_account_brief': {
      if (typeof args.accountName !== 'string' || !Array.isArray(args.sections)) return undefined;
      return {
        kind: 'account-brief',
        accountName: args.accountName,
        subtitle: typeof args.subtitle === 'string' ? args.subtitle : undefined,
        sections: args.sections as { heading: string; bullets: string[] }[],
      };
    }
    case 'render_email_draft': {
      if (typeof args.to !== 'string' || typeof args.subject !== 'string' || typeof args.body !== 'string') {
        return undefined;
      }
      return { kind: 'email-draft', to: args.to, subject: args.subject, body: args.body };
    }
    case 'render_account_list': {
      if (!Array.isArray(args.accounts)) return undefined;
      return {
        kind: 'account-list',
        accounts: args.accounts as AccountSummary[],
      };
    }
    default:
      return undefined;
  }
}
