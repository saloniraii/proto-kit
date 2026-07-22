import type { AgentClient, ChatMessage } from './types'

export class MockAgentClient implements AgentClient {
  async send(messages: ChatMessage[]): Promise<ChatMessage> {
    void messages
    return {
      role: 'assistant',
      content:
        'Live agent is not wired yet. Set VITE_AGENT_BASE_URL when your API is ready (use a dev proxy if the key must stay off the client).',
    }
  }
}
