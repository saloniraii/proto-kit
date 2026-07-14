import { useEffect, useRef, useState } from 'react'
import classNames from 'classnames'
import { SvgIcon } from '@lib/claude-kit/svg-icon/svg-icon'
import { IconButton } from '@lib/claude-kit/icon-button/icon-button'
import { SlashMenu } from '@claude/components/slash-menu/slash-menu'
import type { AppMode } from '@claude/components/mode-tabs/mode-tabs'
import styles from './composer.module.css'

interface Props {
  mode: AppMode
  onSend: (text: string) => void
  onStop: () => void
  isStreaming: boolean
  activeModelName: string
}

const PLACEHOLDER_BY_MODE: Record<AppMode, string> = {
  chat:   'How can I help you today?',
  cowork: 'How can I help you today?',
  code:   'What are we building?',
}

export function Composer({
  mode,
  onSend,
  onStop,
  isStreaming,
  activeModelName,
}: Props) {
  const [text, setText] = useState('')
  const [showSlash, setShowSlash] = useState(false)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 220) + 'px'
  }, [text])

  useEffect(() => {
    setShowSlash(text.startsWith('/'))
  }, [text])

  function submit() {
    const trimmed = text.trim()
    if (!trimmed || isStreaming) return
    onSend(trimmed)
    setText('')
    setShowSlash(false)
  }

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function pickSlash(cmd: string) {
    setText(cmd + ' ')
    setShowSlash(false)
    areaRef.current?.focus()
  }

  const hasText = text.trim().length > 0

  return (
    <div className={styles.wrap}>
      {showSlash && <SlashMenu onPick={pickSlash} />}

      <div className={classNames(styles.root, isStreaming && styles.streaming)}>
        <textarea
          ref={areaRef}
          className={styles.input}
          placeholder={PLACEHOLDER_BY_MODE[mode]}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          aria-label="Message Claude"
        />

        <div className={styles.actions}>
          <button type="button" className={styles.plusBtn} aria-label="Add">
            <SvgIcon name="plus" size={18} />
          </button>

          <div className={styles.actionsRight}>
            <button type="button" className={styles.modelChip}>
              <span className={styles.modelName}>{stripClaude(activeModelName)}</span>
              <span className={styles.modelEffort}>High</span>
              <SvgIcon name="chevron-down" size={12} />
            </button>

            {isStreaming ? (
              <IconButton
                icon="stop"
                label="Stop"
                variant="solid"
                size="md"
                onClick={onStop}
              />
            ) : hasText ? (
              <IconButton
                icon="send"
                label="Send"
                variant="solid"
                size="md"
                onClick={submit}
              />
            ) : (
              <button type="button" className={styles.micBtn} aria-label="Voice input">
                <SvgIcon name="mic" size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function stripClaude(name: string) {
  return name.replace(/^Claude\s+/, '')
}
