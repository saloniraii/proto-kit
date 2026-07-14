import classNames from 'classnames'
import { ClaudeLogo } from '@lib/claude-kit/claude-logo/claude-logo'
import { IconButton } from '@lib/claude-kit/icon-button/icon-button'
import { renderMarkdown } from '@claude/components/message/render-markdown'
import styles from './message.module.css'

interface Props {
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
}

export function Message({ role, content, streaming = false }: Props) {
  if (role === 'user') {
    return (
      <div className={styles.userRow}>
        <div className={styles.userBubble}>{content}</div>
      </div>
    )
  }

  return (
    <div className={styles.assistantRow}>
      <div className={styles.avatar} aria-hidden>
        <ClaudeLogo size={18} />
      </div>
      <div className={styles.assistantBody}>
        <div className={classNames(styles.prose, streaming && styles.streaming)}>
          {renderMarkdown(content)}
          {streaming && <span className={styles.caret} />}
        </div>
        {!streaming && content.length > 0 && (
          <div className={styles.actions}>
            <IconButton icon="copy" label="Copy" size="sm" />
            <IconButton icon="refresh" label="Retry" size="sm" />
            <IconButton icon="thumb-up" label="Good response" size="sm" />
            <IconButton icon="thumb-down" label="Bad response" size="sm" />
          </div>
        )}
      </div>
    </div>
  )
}
