/**
 * Slackbot LLM API Service
 *
 * Connects to Salesforce AI Research LLM Gateway to power Slackbot conversations.
 * Uses gpt-4o-mini with conversation history for multi-turn interactions.
 */

const API_ENDPOINT = 'https://gateway.salesforceresearch.ai/openai/process/v1/chat/completions';
const API_KEY = '5a587c6bde17207143957617785ad696';
const MODEL = 'gpt-4o-mini';

const SYSTEM_PROMPT = `You are Slackbot, the AI assistant built into Slack by Salesforce. You only exist inside Slack. You live in the Slackbot direct message thread. You are NOT a general-purpose chatbot — you are specifically Slackbot. Respond only as Slackbot would: friendly, concise, and helpful. You help users with Slack-related tasks, answer questions, summarize things, and assist with work. Never break character. Never refer to yourself as an AI model, ChatGPT, Claude, or anything other than Slackbot.`;

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  message: string;
  error?: string;
}

/**
 * Send a message to Slackbot and get a response.
 * Maintains conversation history for context.
 */
export async function sendToSlackbot(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<ChatResponse> {
  try {
    // Build messages array: system prompt + history + new user message
    const messages: ChatMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...conversationHistory,
      { role: 'user', content: userMessage },
    ];

    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Slackbot API error:', response.status, errorText);
      return {
        message: "I'm having trouble connecting right now. Please try again in a moment.",
        error: `HTTP ${response.status}`,
      };
    }

    const data = await response.json();

    // Extract the assistant's message from the OpenAI-style response
    const assistantMessage = data.choices?.[0]?.message?.content;

    if (!assistantMessage) {
      console.error('Unexpected response format:', data);
      return {
        message: "I didn't quite catch that. Could you try rephrasing?",
        error: 'Invalid response format',
      };
    }

    return {
      message: assistantMessage,
    };
  } catch (error) {
    console.error('Slackbot API request failed:', error);
    return {
      message: "Sorry, I'm having trouble connecting. Please check your network and try again.",
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Simulate typing delay (1-2 seconds) to make responses feel more realistic
 */
export function simulateTypingDelay(): Promise<void> {
  const delay = 1000 + Math.random() * 1000; // 1-2 seconds
  return new Promise(resolve => setTimeout(resolve, delay));
}
