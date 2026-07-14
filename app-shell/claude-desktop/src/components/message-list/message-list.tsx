import { Message } from '@claude/components/message/message'
import type { Message as MessageT } from '@data/types'
import styles from './message-list.module.css'

interface Props {
  messages: MessageT[]
  streamingText: string | null
}

export function MessageList({ messages, streamingText }: Props) {
  return (
    <div className={styles.root}>
      {messages.map((m) => (
        <Message key={m.id} role={m.role} content={m.content} />
      ))}
      {streamingText !== null && (
        <Message role="assistant" content={streamingText} streaming />
      )}
    </div>
  )
}
