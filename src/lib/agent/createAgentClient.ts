import type { AgentClient, ChatMessage } from './types'
import { MockAgentClient } from './mockAgentClient'

export function createAgentClient(): AgentClient {
  const url = import.meta.env.VITE_AGENT_BASE_URL
  if (url && url.length > 0) {
    return new RemoteAgentClient(url)
  }
  return new MockAgentClient()
}

class RemoteAgentClient implements AgentClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  async send(messages: ChatMessage[]): Promise<ChatMessage> {
    const res = await fetch(`${this.baseUrl.replace(/\/$/, '')}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    })
    if (!res.ok) {
      throw new Error(`Agent HTTP ${res.status}`)
    }
    return (await res.json()) as ChatMessage
  }
}
