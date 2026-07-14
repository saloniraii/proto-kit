import classNames from 'classnames'
import { SvgIcon, type IconName } from '@lib/claude-kit/svg-icon/svg-icon'
import { ModeTabs, type AppMode } from '@claude/components/mode-tabs/mode-tabs'
import styles from './sidebar.module.css'

export interface ConversationSummary {
  id: string
  title: string
  lastUpdated: string
  starred?: boolean
}

export interface ProjectSummary {
  id: string
  name: string
}

interface NavItem {
  id: string
  label: string
  icon: IconName
  primary?: boolean
}

const NAV_BY_MODE: Record<AppMode, NavItem[]> = {
  chat: [
    { id: 'new-chat', label: 'New chat', icon: 'plus', primary: true },
    { id: 'projects', label: 'Projects', icon: 'folder' },
    { id: 'artifacts', label: 'Artifacts', icon: 'artifacts' },
    { id: 'starred', label: 'Starred', icon: 'star' },
  ],
  cowork: [
    { id: 'new-task', label: 'New task', icon: 'plus', primary: true },
    { id: 'projects', label: 'Projects', icon: 'folder' },
    { id: 'artifacts', label: 'Artifacts', icon: 'artifacts' },
    { id: 'scheduled', label: 'Scheduled', icon: 'clock' },
    { id: 'customize', label: 'Customize', icon: 'sliders' },
  ],
  code: [
    { id: 'new-session', label: 'New session', icon: 'plus', primary: true },
    { id: 'repos', label: 'Repos', icon: 'folder' },
    { id: 'sessions', label: 'Sessions', icon: 'clock' },
  ],
}

interface Props {
  activeConversationId: string | null
  conversations: ConversationSummary[]
  activeMode: AppMode
  onModeChange: (mode: AppMode) => void
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onToggleSidebar: () => void
  onOpenSearch: () => void
  userName: string
  userWorkspace: string
  userInitials: string
}

export function Sidebar({
  activeConversationId,
  conversations,
  activeMode,
  onModeChange,
  onNewChat,
  onSelectConversation,
  onToggleSidebar,
  onOpenSearch,
  userName,
  userWorkspace,
  userInitials,
}: Props) {
  const nav = NAV_BY_MODE[activeMode]

  return (
    <div className={styles.root}>
      <div className={styles.chrome}>
        <div className={styles.trafficLights} aria-hidden>
          <span className={classNames(styles.dot, styles.dotRed)} />
          <span className={classNames(styles.dot, styles.dotYellow)} />
          <span className={classNames(styles.dot, styles.dotGreen)} />
        </div>
        <button
          type="button"
          className={styles.chromeBtn}
          aria-label="Hide sidebar"
          onClick={onToggleSidebar}
        >
          <SvgIcon name="sidebar" size={15} />
        </button>
        <button
          type="button"
          className={styles.chromeBtn}
          aria-label="Search chats"
          onClick={onOpenSearch}
        >
          <SvgIcon name="search" size={15} />
        </button>
      </div>

      <div className={styles.modes}>
        <ModeTabs active={activeMode} onChange={onModeChange} />
      </div>

      <nav className={styles.nav} aria-label="Sidebar navigation">
        {nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={classNames(styles.navRow, item.primary && styles.navRowPrimary)}
            onClick={() => item.primary && onNewChat()}
          >
            <SvgIcon name={item.icon} size={15} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className={styles.recentsHeader}>
        <span className={styles.recentsLabel}>Recents</span>
        <button type="button" className={styles.recentsAction} aria-label="Filter recents">
          <SvgIcon name="sliders" size={14} />
        </button>
      </div>

      <div className={styles.scroll}>
        {conversations.length === 0 ? (
          <div className={styles.empty}>Nothing yet.</div>
        ) : (
          conversations.map((c) => (
            <button
              key={c.id}
              type="button"
              className={classNames(styles.row, c.id === activeConversationId && styles.rowActive)}
              onClick={() => onSelectConversation(c.id)}
            >
              <span className={styles.rowLabel}>{c.title}</span>
            </button>
          ))
        )}
      </div>

      <div className={styles.footer}>
        <button type="button" className={styles.footerRow}>
          <span className={styles.footerAvatar}>{userInitials}</span>
          <span className={styles.footerText}>
            <span className={styles.footerName}>{userName}</span>
            <span className={styles.footerSeparator}>·</span>
            <span className={styles.footerWorkspace}>{userWorkspace}</span>
          </span>
          <SvgIcon name="chevron-down" size={14} />
        </button>
      </div>
    </div>
  )
}
