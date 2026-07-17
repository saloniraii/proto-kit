import slackSkill from '../../data/slack-skill.md?raw';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';
const MAX_TOKENS = 1024;

export type SlackbotMessage =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string };

interface AnthropicContentBlock {
  type: string;
  text?: string;
}

interface AnthropicResponse {
  content?: AnthropicContentBlock[];
  error?: { message: string };
}

export function isAgentConfigured(): boolean {
  return Boolean(import.meta.env.VITE_ANTHROPIC_API_KEY);
}

export async function askSlackbotAgent(
  messages: SlackbotMessage[],
  context: string,
): Promise<string> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Set VITE_ANTHROPIC_API_KEY in app-shell/slack/.env.local to enable the live agent.',
    );
  }

  const system = context
    ? `${slackSkill}\n\n---\n\n## Current session state\n\n${context}`
    : slackSkill;

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system,
      messages,
    }),
  });

  const data = (await res.json()) as AnthropicResponse;

  if (!res.ok) {
    throw new Error(data.error?.message || `Anthropic API returned ${res.status}`);
  }

  const text = data.content
    ?.filter((b) => b.type === 'text')
    .map((b) => b.text || '')
    .join('')
    .trim();

  return text || '(no response)';
}
