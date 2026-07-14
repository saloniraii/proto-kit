import { useState, useRef, useEffect } from 'react'
import classNames from 'classnames'
import { SvgIcon } from '@lib/claude-kit/svg-icon/svg-icon'
import { IconButton } from '@lib/claude-kit/icon-button/icon-button'
import type { ClaudeModel } from '@data/models'
import styles from './top-bar.module.css'

interface Props {
  models: ClaudeModel[]
  activeModelId: string
  onModelChange: (id: string) => void
  onNewChat: () => void
  userInitials: string
  userName: string
}

export function TopBar({
  models,
  activeModelId,
  onModelChange,
  onNewChat,
  userInitials,
  userName,
}: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const active = models.find((m) => m.id === activeModelId) ?? models[0]

  return (
    <div className={styles.root}>
      <div className={styles.left}>
        <IconButton icon="edit" label="New chat" onClick={onNewChat} />
      </div>

      <div className={styles.center} ref={ref}>
        <button
          type="button"
          className={classNames(styles.modelPicker, open && styles.modelPickerOpen)}
          onClick={() => setOpen((p) => !p)}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <span className={styles.modelName}>{active.name}</span>
          <SvgIcon name="chevron-down" size={14} />
        </button>

        {open && (
          <div className={styles.menu} role="listbox">
            {models.map((m) => (
              <button
                key={m.id}
                type="button"
                role="option"
                aria-selected={m.id === activeModelId}
                className={classNames(styles.menuItem, m.id === activeModelId && styles.menuItemActive)}
                onClick={() => {
                  onModelChange(m.id)
                  setOpen(false)
                }}
              >
                <span className={styles.menuName}>{m.name}</span>
                <span className={styles.menuTagline}>{m.tagline}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.right}>
        <IconButton icon="search" label="Search" />
        <IconButton icon="settings" label="Settings" />
        <button type="button" className={styles.avatar} aria-label={`Account: ${userName}`}>
          {userInitials}
        </button>
      </div>
    </div>
  )
}
