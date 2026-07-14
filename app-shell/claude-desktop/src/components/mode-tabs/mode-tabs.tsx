import classNames from 'classnames'
import { SvgIcon, type IconName } from '@lib/claude-kit/svg-icon/svg-icon'
import styles from './mode-tabs.module.css'

export type AppMode = 'chat' | 'cowork' | 'code'

const TABS: { id: AppMode; label: string; icon: IconName }[] = [
  { id: 'chat',   label: 'Chat',   icon: 'chat' },
  { id: 'cowork', label: 'Cowork', icon: 'cowork' },
  { id: 'code',   label: 'Code',   icon: 'code' },
]

interface Props {
  active: AppMode
  onChange: (mode: AppMode) => void
}

export function ModeTabs({ active, onChange }: Props) {
  return (
    <div className={styles.root} role="tablist" aria-label="Mode">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === active}
          className={classNames(styles.tab, t.id === active && styles.tabActive)}
          onClick={() => onChange(t.id)}
        >
          <SvgIcon name={t.icon} size={14} />
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  )
}
