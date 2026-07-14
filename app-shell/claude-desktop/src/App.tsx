import { useMemo, useState } from 'react'
import { Client, type SearchResult } from '@claude/components/client/client'
import { Sidebar } from '@claude/components/sidebar/sidebar'
import { ChatView } from '@claude/components/chat-view/chat-view'
import type { AppMode } from '@claude/components/mode-tabs/mode-tabs'
import { MODELS } from '@data/models'
import { MOCK_CONVERSATIONS } from '@data/mock-conversations'
import { respondTo } from '@data/mock-responses'
import { useMockStream } from './hooks/use-mock-stream'
import type { Conversation, Message } from '@data/types'

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function firstAssistantSnippet(conv: Conversation): string | undefined {
  const first = conv.messages.find((m) => m.role === 'assistant')?.content
  if (!first) return undefined
  const flat = first.replace(/\s+/g, ' ').trim()
  return flat.length > 100 ? flat.slice(0, 100) + '…' : flat
}

function App() {
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeMode, setActiveMode] = useState<AppMode>('cowork')
  const [searchQuery, setSearchQuery] = useState('')

  const { streamingText, start, stop } = useMockStream()

  const activeModel = MODELS[1] // Sonnet 5, matches the screenshot

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  )

  const messages: Message[] = activeConversation?.messages ?? []

  const conversationSummaries = conversations.map((c) => ({
    id: c.id,
    title: c.title,
    lastUpdated: c.lastUpdated,
    starred: c.starred,
  }))

  const searchResults: SearchResult[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    const results: SearchResult[] = []
    for (const c of conversations) {
      const titleHit = c.title.toLowerCase().includes(q)
      const messageHit = c.messages.find((m) => m.content.toLowerCase().includes(q))
      if (!titleHit && !messageHit) continue
      const rawSnippet = messageHit?.content ?? firstAssistantSnippet(c) ?? c.title
      const flat = rawSnippet.replace(/\s+/g, ' ').trim()
      const snippet = flat.length > 120 ? flat.slice(0, 120) + '…' : flat
      results.push({ id: c.id, title: c.title, snippet })
    }
    return results
  }, [conversations, searchQuery])

  function handleNewChat() {
    setActiveId(null)
  }

  function handleSelectConversation(id: string) {
    setActiveId(id)
  }

  function handleModeChange(mode: AppMode) {
    setActiveMode(mode)
    setActiveId(null)
  }

  function ensureConversation(firstUserText: string): Conversation {
    if (activeConversation) return activeConversation
    const conv: Conversation = {
      id: newId(),
      title: firstUserText.length > 60 ? firstUserText.slice(0, 60) + '…' : firstUserText,
      lastUpdated: 'Today',
      messages: [],
    }
    setConversations((prev) => [conv, ...prev])
    setActiveId(conv.id)
    return conv
  }

  function appendMessage(conversationId: string, message: Message) {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, message], lastUpdated: 'Today' }
          : c,
      ),
    )
  }

  function handleSend(text: string) {
    const conv = ensureConversation(text)
    const userMsg: Message = { id: newId(), role: 'user', content: text, createdAt: Date.now() }
    appendMessage(conv.id, userMsg)

    const reply = respondTo(text)
    start({
      fullText: reply,
      onDone: (finalText) => {
        const assistantMsg: Message = {
          id: newId(),
          role: 'assistant',
          content: finalText,
          createdAt: Date.now(),
        }
        appendMessage(conv.id, assistantMsg)
      },
    })
  }

  return (
    <Client
      sidebar={({ onToggle, onOpenSearch }) => (
        <Sidebar
          activeConversationId={activeId}
          conversations={conversationSummaries}
          activeMode={activeMode}
          onModeChange={handleModeChange}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onToggleSidebar={onToggle}
          onOpenSearch={onOpenSearch}
          userName="Sona"
          userWorkspace="Salesforce Enterprise"
          userInitials="SA"
        />
      )}
      onSearchQuery={setSearchQuery}
      searchResults={searchResults}
      onSearchResultClick={handleSelectConversation}
    >
      <ChatView
        mode={activeMode}
        messages={messages}
        streamingText={streamingText}
        onSend={handleSend}
        onStop={stop}
        activeModelName={activeModel.name}
      />
    </Client>
  )
}

export default App
