import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Button } from '@fluentui/react-components'
import { Chat20Regular, Dismiss16Regular, Search20Regular } from '@fluentui/react-icons'
import {
  APP_HITS,
  CHANNEL_HITS,
  FILE_HITS,
  IMAGE_HITS,
  MEETING_HITS,
  MESSAGE_HITS,
  SEARCH_TABS,
  type SearchTabId,
} from './titleBarSearchData'

/** Same footprint in the title bar when closed vs open (no layout jump). */
const SEARCH_BAR_CLASS =
  'flex h-8 w-full max-w-full cursor-text items-center gap-2 rounded bg-teams-surface-strong px-3 text-left shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.14)]'

// Phase 1 — title-bar search affordances use the canonical Fluent
// UI v9 magnifier / dismiss / chat-outline glyphs imported above.
const IconSearchSm = Search20Regular
const IconDismissSm = Dismiss16Regular
const IconChatOutline = Chat20Regular

function matchesQuery(text: string, q: string) {
  const t = q.trim().toLowerCase()
  if (!t) return true
  return text.toLowerCase().includes(t)
}

function matchesOrBrowse(text: string, q: string) {
  const t = q.trim()
  if (!t) return true
  return text.toLowerCase().includes(t.toLowerCase())
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q) return text
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(${safe})`, 'gi')
  const parts = text.split(re)
  return parts.map((part, i) => {
    if (part.toLowerCase() === q.toLowerCase()) {
      return (
        <strong key={i} className="font-semibold text-teams-text-primary">
          {part}
        </strong>
      )
    }
    return <span key={i}>{part}</span>
  })
}

function filterMessages(q: string) {
  return MESSAGE_HITS.filter((m) => {
    if (!m.tabs.includes('messages')) return false
    const hay = `${m.snippet} ${m.from} ${m.context ?? ''}`
    return matchesQuery(hay, q)
  })
}

export function TitleBarSearch() {
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const inputId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<SearchTabId>('messages')

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setTab('messages')
  }, [])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node
      if (!rootRef.current?.contains(t)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  const q = query.trim()
  const messageResults = tab === 'messages' ? filterMessages(q) : []
  const files = FILE_HITS.filter((f) => f.tabs.includes(tab) && matchesOrBrowse(`${f.name} ${f.meta}`, q))
  const channels = CHANNEL_HITS.filter((c) => c.tabs.includes(tab) && matchesOrBrowse(`${c.name} ${c.team}`, q))
  const groupChats = MESSAGE_HITS.filter(
    (m) => m.tabs.includes('group_chats') && tab === 'group_chats' && matchesOrBrowse(`${m.snippet} ${m.from}`, q),
  )
  const meetings = MEETING_HITS.filter((m) => m.tabs.includes(tab) && matchesOrBrowse(`${m.title} ${m.when}`, q))
  const images = IMAGE_HITS.filter((im) => im.tabs.includes(tab) && matchesOrBrowse(`${im.title} ${im.meta}`, q))
  const apps = tab === 'messages' && q !== '' ? APP_HITS.filter((a) => matchesQuery(`${a.name} ${a.description}`, q)) : []

  const noResultsNonMessages =
    q !== '' &&
    tab !== 'messages' &&
    files.length === 0 &&
    channels.length === 0 &&
    groupChats.length === 0 &&
    meetings.length === 0 &&
    images.length === 0

  const noResultsMessages = tab === 'messages' && q !== '' && messageResults.length === 0 && apps.length === 0

  return (
    <div
      ref={rootRef}
      className="relative min-w-0 w-[min(468px,calc(100vw-22rem))] max-w-full shrink"
    >
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={SEARCH_BAR_CLASS}
          aria-expanded={false}
          aria-haspopup="dialog"
          data-name="Search"
        >
          <IconSearchSm className="size-5 shrink-0 text-teams-icon" />
          <span className="min-w-0 flex-1 truncate text-left text-sm leading-5 text-teams-text-secondary">
            Search
          </span>
        </button>
      ) : (
        <div className={SEARCH_BAR_CLASS} data-name="Search">
          <IconSearchSm className="size-5 shrink-0 text-teams-icon" />
          <input
            ref={inputRef}
            id={inputId}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-teams-text-primary outline-none placeholder:text-teams-text-secondary"
            autoComplete="off"
            aria-expanded={true}
            aria-controls={titleId}
          />
          {q ? (
            <Button
              appearance="subtle"
              size="small"
              icon={<IconDismissSm />}
              onClick={() => setQuery('')}
              aria-label="Clear search"
            />
          ) : null}
        </div>
      )}

      {open ? (
        <div
          id={titleId}
          role="region"
          aria-label="Search suggestions"
          className="absolute top-[calc(100%+4px)] left-0 z-[100] flex max-h-[min(520px,calc(100dvh-5rem))] min-w-full w-max max-w-[min(560px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-teams-border bg-teams-surface-strong text-teams-text-primary shadow-[var(--shadow-teams-compose)]"
        >
          <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-teams-border-subtle bg-teams-surface px-2 py-2">
            {SEARCH_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? 'bg-teams-brand-tint text-teams-text-primary'
                    : 'text-teams-text-secondary hover:bg-black/[0.04]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain bg-teams-surface-strong">
            {tab === 'messages' && q === '' ? (
              <p className="px-4 py-8 text-center text-sm text-teams-text-secondary">
                Search for people, chats, files, and more
              </p>
            ) : null}

            {tab === 'messages' && q !== '' && messageResults.length > 0 ? (
              <section className="border-b border-teams-border-subtle pb-1">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Recent messages
                </h3>
                <ul>
                  {messageResults.slice(0, 6).map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        className="flex w-full flex-col gap-0.5 px-4 py-2.5 text-left hover:bg-black/[0.03]"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="min-w-0 flex-1 text-sm text-teams-text-primary">
                            <Highlight text={m.snippet} query={q} />
                          </span>
                          <span className="shrink-0 text-xs text-teams-text-secondary">{m.date}</span>
                        </div>
                        {m.context ? (
                          <span className="text-xs text-teams-text-secondary">{m.context}</span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {tab === 'messages' && q !== '' && messageResults.length > 0 ? (
              <button
                type="button"
                className="flex w-full items-center gap-2 border-b border-teams-border-subtle px-4 py-2.5 text-left text-sm text-teams-brand hover:bg-teams-brand-tint/60"
              >
                <IconChatOutline className="size-5 shrink-0 text-teams-icon" />
                <span>
                  See more messages for <strong className="font-semibold">{q}</strong>
                </span>
              </button>
            ) : null}

            {tab === 'messages' && q !== '' && apps.length > 0 ? (
              <section className="pb-2">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Apps and agents
                </h3>
                <ul>
                  {apps.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        className="flex w-full gap-3 px-4 py-2.5 text-left hover:bg-black/[0.03]"
                      >
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded text-sm font-bold text-white"
                          style={{ backgroundColor: a.swatch }}
                        >
                          {a.letter}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-teams-text-primary">
                            <Highlight text={a.name} query={q} />
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-teams-text-secondary">
                            <Highlight text={a.description} query={q} />
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {tab === 'files' && files.length > 0 ? (
              <section className="border-b border-teams-border-subtle pb-2">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Files
                </h3>
                <ul>
                  {files.map((f) => (
                    <li key={f.id}>
                      <button
                        type="button"
                        className="flex w-full flex-col gap-0.5 px-4 py-2.5 text-left hover:bg-black/[0.03]"
                      >
                        <span className="text-sm font-medium text-teams-text-primary">
                          <Highlight text={f.name} query={q} />
                        </span>
                        <span className="text-xs text-teams-text-secondary">{f.meta}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {tab === 'channels' && channels.length > 0 ? (
              <section className="pb-2">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Channels
                </h3>
                <ul>
                  {channels.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        className="block w-full px-4 py-2.5 text-left hover:bg-black/[0.03]"
                      >
                        <span className="text-sm font-medium text-teams-text-primary">
                          <Highlight text={`#${c.name}`} query={q} />
                        </span>
                        <span className="mt-0.5 block text-xs text-teams-text-secondary">{c.team}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {tab === 'group_chats' && groupChats.length > 0 ? (
              <section className="pb-2">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Group chats
                </h3>
                <ul>
                  {groupChats.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        className="block w-full px-4 py-2.5 text-left hover:bg-black/[0.03]"
                      >
                        <span className="text-sm text-teams-text-primary">
                          <Highlight text={m.from} query={q} />
                        </span>
                        <span className="mt-0.5 block text-xs text-teams-text-secondary">
                          <Highlight text={m.snippet} query={q} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {tab === 'meetings' && meetings.length > 0 ? (
              <section className="pb-2">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Meetings
                </h3>
                <ul>
                  {meetings.map((m) => (
                    <li key={m.id}>
                      <button type="button" className="block w-full px-4 py-2.5 text-left hover:bg-black/[0.03]">
                        <span className="text-sm font-medium text-teams-text-primary">{m.title}</span>
                        <span className="mt-0.5 block text-xs text-teams-text-secondary">{m.when}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {tab === 'images' && images.length > 0 ? (
              <section className="pb-2">
                <h3 className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-wide text-teams-text-secondary uppercase">
                  Images
                </h3>
                <ul>
                  {images.map((im) => (
                    <li key={im.id}>
                      <button type="button" className="block w-full px-4 py-2.5 text-left hover:bg-black/[0.03]">
                        <span className="text-sm font-medium text-teams-text-primary">{im.title}</span>
                        <span className="mt-0.5 block text-xs text-teams-text-secondary">{im.meta}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {(noResultsNonMessages || noResultsMessages) && !(tab === 'messages' && q === '') ? (
              <p className="px-4 py-8 text-center text-sm text-teams-text-secondary">No matches in this category.</p>
            ) : null}
          </div>

          <div className="shrink-0 border-t border-teams-border-subtle bg-teams-surface-strong px-4 py-2.5">
            <button
              type="button"
              className="text-sm font-medium text-teams-accent hover:underline"
              onClick={close}
            >
              View all results
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
