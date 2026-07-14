import { useEffect, useState, type ReactNode } from 'react'
import classNames from 'classnames'
import { SvgIcon } from '@lib/claude-kit/svg-icon/svg-icon'
import styles from './client.module.css'

interface Props {
  sidebar: (helpers: {
    collapsed: boolean
    onToggle: () => void
    onOpenSearch: () => void
  }) => ReactNode
  children: ReactNode
  onSearchQuery?: (q: string) => void
  searchResults?: SearchResult[]
  onSearchResultClick?: (id: string) => void
}

export interface SearchResult {
  id: string
  title: string
  snippet?: string
}

export function Client({
  sidebar,
  children,
  onSearchQuery,
  searchResults = [],
  onSearchResultClick,
}: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!searchOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [searchOpen])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  function handleQueryChange(value: string) {
    setQuery(value)
    onSearchQuery?.(value)
  }

  function openSearch() {
    setSearchOpen(true)
  }

  function handleResult(id: string) {
    onSearchResultClick?.(id)
    setSearchOpen(false)
    setQuery('')
    onSearchQuery?.('')
  }

  return (
    <div className={styles.root}>
      <aside
        className={classNames(styles.sidebar, collapsed && styles.sidebarCollapsed)}
        aria-label="Chat navigation"
        aria-hidden={collapsed}
      >
        {sidebar({
          collapsed,
          onToggle: () => setCollapsed((prev) => !prev),
          onOpenSearch: openSearch,
        })}
      </aside>

      {collapsed && (
        <div className={styles.floatingChrome}>
          <button
            type="button"
            className={styles.floatingBtn}
            aria-label="Show sidebar"
            onClick={() => setCollapsed(false)}
          >
            <SvgIcon name="sidebar" size={15} />
          </button>
          <button
            type="button"
            className={styles.floatingBtn}
            aria-label="Search"
            onClick={openSearch}
          >
            <SvgIcon name="search" size={15} />
          </button>
        </div>
      )}

      <main className={styles.main}>
        <div className={styles.mainHeader}>
          <button type="button" className={styles.whatsNew}>What&rsquo;s new</button>
        </div>
        <div className={styles.mainBody}>{children}</div>
      </main>

      {searchOpen && (
        <div className={styles.searchOverlay} role="dialog" aria-modal="true" aria-label="Search chats">
          <button
            type="button"
            className={styles.searchScrim}
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          />
          <div className={styles.searchPanel}>
            <div className={styles.searchInputRow}>
              <SvgIcon name="search" size={16} />
              <input
                autoFocus
                type="text"
                className={styles.searchInput}
                placeholder="Search chats"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
              />
              <kbd className={styles.searchKbd}>Esc</kbd>
            </div>

            <div className={styles.searchResults}>
              {searchResults.length === 0 ? (
                <div className={styles.searchEmpty}>
                  {query ? 'No matches found.' : 'Start typing to search your chats.'}
                </div>
              ) : (
                searchResults.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={styles.searchResult}
                    onClick={() => handleResult(r.id)}
                  >
                    <span className={styles.searchResultTitle}>
                      {highlight(r.title, query)}
                    </span>
                    {r.snippet && (
                      <span className={styles.searchResultSnippet}>
                        {highlight(r.snippet, query)}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function highlight(text: string, query: string): ReactNode {
  if (!query) return text
  const q = query.trim()
  if (!q) return text
  const parts: ReactNode[] = []
  const lower = text.toLowerCase()
  const target = q.toLowerCase()
  let cursor = 0
  let hit = lower.indexOf(target, cursor)
  let k = 0
  while (hit !== -1) {
    if (hit > cursor) parts.push(<span key={k++}>{text.slice(cursor, hit)}</span>)
    parts.push(<mark key={k++} className={styles.searchHit}>{text.slice(hit, hit + q.length)}</mark>)
    cursor = hit + q.length
    hit = lower.indexOf(target, cursor)
  }
  if (cursor < text.length) parts.push(<span key={k++}>{text.slice(cursor)}</span>)
  return parts
}
