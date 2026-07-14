export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
}

export interface Conversation {
  id: string
  title: string
  lastUpdated: 'Today' | 'Yesterday' | 'Previous 7 Days' | 'Previous 30 Days'
  starred?: boolean
  messages: Message[]
}
