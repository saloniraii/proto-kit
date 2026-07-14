import { useEffect, useRef } from 'react'
import { MessageList } from '@claude/components/message-list/message-list'
import { WelcomeScreen } from '@claude/components/welcome-screen/welcome-screen'
import { Composer } from '@claude/components/composer/composer'
import type { AppMode } from '@claude/components/mode-tabs/mode-tabs'
import type { Message } from '@data/types'
import styles from './chat-view.module.css'

interface Props {
  mode: AppMode
  messages: Message[]
  streamingText: string | null
  onSend: (text: string) => void
  onStop: () => void
  activeModelName: string
}

export function ChatView({
  mode,
  messages,
  streamingText,
  onSend,
  onStop,
  activeModelName,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streamingText])

  const isEmpty = messages.length === 0 && streamingText === null
  const isStreaming = streamingText !== null

  if (isEmpty) {
    return (
      <div className={styles.root}>
        <WelcomeScreen
          mode={mode}
          onSend={onSend}
          onStop={onStop}
          isStreaming={isStreaming}
          activeModelName={activeModelName}
        />
      </div>
    )
  }

  return (
    <div className={styles.root}>
      <div ref={scrollRef} className={styles.scroll}>
        <div className={styles.inner}>
          <MessageList messages={messages} streamingText={streamingText} />
        </div>
      </div>

      <div className={styles.composerWrap}>
        <div className={styles.composerInner}>
          <Composer
            mode={mode}
            onSend={onSend}
            onStop={onStop}
            isStreaming={isStreaming}
            activeModelName={activeModelName}
          />
          <p className={styles.disclaimer}>
            Claude can make mistakes. Please double-check responses.
          </p>
        </div>
      </div>
    </div>
  )
}
