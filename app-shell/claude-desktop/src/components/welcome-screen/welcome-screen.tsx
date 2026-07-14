import { useState } from 'react'
import { ClaudeLogo } from '@lib/claude-kit/claude-logo/claude-logo'
import { SvgIcon } from '@lib/claude-kit/svg-icon/svg-icon'
import { Composer } from '@claude/components/composer/composer'
import type { AppMode } from '@claude/components/mode-tabs/mode-tabs'
import { PROMPT_GROUPS_BY_MODE } from '@data/suggested-prompts'
import styles from './welcome-screen.module.css'

interface Props {
  mode: AppMode
  onSend: (text: string) => void
  onStop: () => void
  isStreaming: boolean
  activeModelName: string
}

const HERO_BY_MODE: Record<AppMode, { title: string; sub?: { text: string; href?: string } }> = {
  chat: {
    title: 'How can I help you today?',
  },
  cowork: {
    title: 'What can I take off your plate?',
    sub: { text: 'Learn how to use Cowork safely.', href: '#' },
  },
  code: {
    title: 'What are we building?',
    sub: { text: 'Point Claude at a repo to get started.', href: '#' },
  },
}

export function WelcomeScreen({
  mode,
  onSend,
  onStop,
  isStreaming,
  activeModelName,
}: Props) {
  const hero = HERO_BY_MODE[mode]
  const groups = PROMPT_GROUPS_BY_MODE[mode]
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const visible = groups.filter((g) => !dismissed.has(g.id))

  return (
    <div className={styles.root}>
      <div className={styles.centerColumn}>
        <div className={styles.hero}>
          <span className={styles.heroMark}><ClaudeLogo size={28} /></span>
          <h1 className={styles.heroTitle}>{hero.title}</h1>
        </div>
        {hero.sub && (
          <p className={styles.heroSub}>
            <a className={styles.heroSubLink} href={hero.sub.href ?? '#'}>{hero.sub.text}</a>
          </p>
        )}

        <div className={styles.composerBlock}>
          <Composer
            mode={mode}
            onSend={onSend}
            onStop={onStop}
            isStreaming={isStreaming}
            activeModelName={activeModelName}
          />
          <button type="button" className={styles.projectChip}>
            <SvgIcon name="folder" size={14} />
            <span>Work in a project or folder</span>
            <SvgIcon name="chevron-down" size={12} />
          </button>
        </div>

        <div className={styles.dots} aria-hidden />

        <div className={styles.suggestions}>
          {visible.map((group) => (
            <div key={group.id} className={styles.group}>
              <div className={styles.groupHeader}>
                <span className={styles.groupIcon}><SvgIcon name="shuffle" size={13} /></span>
                <span className={styles.groupLabel}>{group.label}</span>
                <button
                  type="button"
                  className={styles.groupDismiss}
                  aria-label="Dismiss"
                  onClick={() => setDismissed((prev) => new Set(prev).add(group.id))}
                >
                  <SvgIcon name="close" size={14} />
                </button>
              </div>
              <div className={styles.groupBody}>
                {group.items.map((it, idx) => (
                  <button
                    key={it.title}
                    type="button"
                    className={styles.suggestion}
                    onClick={() => onSend(it.prompt)}
                    data-active={idx === 0 ? 'true' : undefined}
                  >
                    <span className={styles.suggestionIcon}><SvgIcon name="sunrise" size={16} /></span>
                    <span className={styles.suggestionTitle}>{it.title}</span>
                    <SvgIcon name="chevron-right" size={14} />
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button type="button" className={styles.customizeLink}>
            Customize with plugins
          </button>
        </div>
      </div>
    </div>
  )
}
