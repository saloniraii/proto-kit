import type { ReactNode } from 'react'

/** Tableau × Teams — Header V2 (Figma 2822:79231) */

function IconHit({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="group flex size-10 shrink-0 items-center justify-center rounded-none text-teams-icon transition-colors duration-100 ease-out hover:bg-teams-surface-icon-hover active:bg-teams-surface-icon-pressed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
    >
      <span className="inline-flex items-center justify-center transition-colors duration-100 group-hover:text-teams-text-primary">
        {children}
      </span>
    </button>
  )
}

function IconVideo() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M17 9l4-2v10l-4-2v-6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  )
}

/** Fluent People Add 20 Regular — matches Figma People Add (2821:78963). */
function IconPeopleAdd() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        fill="currentColor"
        d="M4.5 5.75C4.5 4.50736 5.50736 3.5 6.75 3.5C7.99264 3.5 9 4.50736 9 5.75C9 6.99264 7.99264 8 6.75 8C5.50736 8 4.5 6.99264 4.5 5.75ZM6.75 2.5C4.95507 2.5 3.5 3.95507 3.5 5.75C3.5 7.54493 4.95507 9 6.75 9C8.54493 9 10 7.54493 10 5.75C10 3.95507 8.54493 2.5 6.75 2.5ZM1.5 12C1.5 10.8954 2.39543 10 3.5 10H10C10.3612 10 10.7001 10.0958 10.9926 10.2633C10.7157 10.4928 10.4617 10.7489 10.2345 11.0276C10.1593 11.0096 10.0808 11 10 11H3.5C2.94772 11 2.5 11.4477 2.5 12V12.0602L2.50002 12.0612L2.50063 12.0781C2.50141 12.0951 2.50313 12.1233 2.50686 12.1611C2.51433 12.2368 2.52976 12.3497 2.56146 12.4874C2.62512 12.7638 2.75235 13.1312 3.00512 13.497C3.4916 14.2012 4.51315 15 6.75 15C7.70399 15 8.43693 14.8547 9.00159 14.6334C9.00989 14.9824 9.05071 15.3233 9.12112 15.6533C8.47689 15.8698 7.69552 16 6.75 16C4.23685 16 2.8834 15.0801 2.18238 14.0655C1.8414 13.5719 1.67175 13.08 1.58697 12.7118C1.54446 12.5272 1.52278 12.3716 1.5117 12.2593C1.50614 12.2031 1.50322 12.1574 1.50169 12.1241C1.50092 12.1074 1.5005 12.0938 1.50027 12.0835L1.50005 12.0705L1.50001 12.0658L1.5 12.064L1.5 12.0625V12ZM13 6.5C13 5.67157 13.6716 5 14.5 5C15.3284 5 16 5.67157 16 6.5C16 7.32843 15.3284 8 14.5 8C13.6716 8 13 7.32843 13 6.5ZM14.5 4C13.1193 4 12 5.11929 12 6.5C12 7.88071 13.1193 9 14.5 9C15.8807 9 17 7.88071 17 6.5C17 5.11929 15.8807 4 14.5 4ZM19 14.5C19 16.9853 16.9853 19 14.5 19C12.0147 19 10 16.9853 10 14.5C10 12.0147 12.0147 10 14.5 10C16.9853 10 19 12.0147 19 14.5ZM15 12.5C15 12.2239 14.7761 12 14.5 12C14.2239 12 14 12.2239 14 12.5V14H12.5C12.2239 14 12 14.2239 12 14.5C12 14.7761 12.2239 15 12.5 15H14V16.5C14 16.7761 14.2239 17 14.5 17C14.7761 17 15 16.7761 15 16.5V15H16.5C16.7761 15 17 14.7761 17 14.5C17 14.2239 16.7761 14 16.5 14H15V12.5Z"
      />
    </svg>
  )
}

function IconNoteEdit() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 4h8l2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M14 4v4h4M9 12h4M9 15h6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  )
}

function IconSearchSm() {
  return (
    <svg className="size-5" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="8.25" cy="8.25" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M11.5 11.5 16 16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/** Fluent Panel Right Expand 20 Regular — matches Figma Panel (2822:79020). */
function IconPanelRight() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        fill="currentColor"
        d="M6.82097 10.5L7.81949 11.3737C8.0273 11.5556 8.04836 11.8714 7.86652 12.0793C7.68468 12.2871 7.3688 12.3081 7.16098 12.1263L5.16098 10.3763C5.05247 10.2814 4.99023 10.1442 4.99023 10C4.99023 9.85583 5.05247 9.71866 5.16098 9.62372L7.16098 7.87372C7.3688 7.69188 7.68468 7.71294 7.86652 7.92075C8.04836 8.12857 8.0273 8.44445 7.81949 8.62629L6.82095 9.50001L10.5 9.50001C10.7761 9.50001 11 9.72387 11 10C11 10.2762 10.7761 10.5 10.5 10.5L6.82097 10.5ZM18 14C18 15.1046 17.1046 16 16 16L4 16C2.89543 16 2 15.1046 2 14V6C2 4.89543 2.89543 4 4 4H16C17.1046 4 18 4.89543 18 6V14ZM16 15C16.5523 15 17 14.5523 17 14L17 6C17 5.44772 16.5523 5 16 5L13 5L13 15H16ZM12 15L12 5L4 5C3.44772 5 3 5.44771 3 6L3 14C3 14.5523 3.44772 15 4 15L12 15Z"
      />
    </svg>
  )
}

function IconMoreHorizontal() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="6" cy="12" r="1.65" fill="currentColor" />
      <circle cx="12" cy="12" r="1.65" fill="currentColor" />
      <circle cx="18" cy="12" r="1.65" fill="currentColor" />
    </svg>
  )
}

function IconAddTab() {
  return (
    <svg className="size-[18px]" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="3.5" y="3.5" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.35" />
      <path d="M10 7v6M7 10h6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  )
}

function TabPill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-stretch border-0 bg-transparent p-0"
    >
      <span
        className={`pb-1 text-sm sm:text-base ${
          active ? 'font-semibold text-teams-text-primary' : 'font-normal text-teams-text-secondary'
        }`}
      >
        {label}
      </span>
      <span
        className={`h-0.5 w-full rounded-t ${
          active ? 'bg-teams-brand' : 'bg-transparent group-hover:bg-teams-border-subtle'
        }`}
      />
    </button>
  )
}

type Props = {
  conversationTitle: string
  peerInitials: string
  activeTabId: string
  onTabChange: (id: string) => void
}

export function ChatConversationHeader({
  conversationTitle,
  peerInitials,
  activeTabId,
  onTabChange,
}: Props) {
  return (
    <header
      className="flex min-h-[64px] shrink-0 items-center gap-3 border-b border-teams-border-subtle bg-teams-surface-strong px-3 py-2"
      data-name="Header V2"
      data-node-id="2822:79231"
    >
      <div className="relative shrink-0">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-violet-200 text-xs font-bold text-violet-900">
          {peerInitials}
        </div>
        <span
          className="absolute right-0 bottom-0 size-3 rounded border-2 border-white bg-[#6bb700]"
          aria-hidden
        />
      </div>

      {/*
        Always lay out title + tab strip in a row.  The legacy
        `flex-col gap-1.5 sm:flex-row sm:gap-5` only flipped to a row
        at the viewport `sm` breakpoint (>= 640px), which was fine
        in the original Teams chrome but breaks now that the right-
        rail Salesforce panels (Opportunity / Account / Lead) can
        squeeze the chat column well below 640px on smaller viewports
        — the header would silently collapse into a stacked column.
        `min-w-0` + `truncate` on the title lets it ellipsize instead
        of forcing the row to wrap, and the nav already has
        `flex-wrap` so tabs can stack internally as a last resort if
        the column gets really tight.
      */}
      <div className="flex min-w-0 flex-1 items-end gap-5">
        <h2 className="min-w-0 shrink truncate text-lg font-bold leading-8 text-teams-text-primary">
          {conversationTitle}
        </h2>
        <nav className="flex min-w-0 flex-wrap items-end gap-5" aria-label="Conversation tabs">
          <TabPill label="Chat" active={activeTabId === 'chat'} onClick={() => onTabChange('chat')} />
          <TabPill label="Shared" active={activeTabId === 'shared'} onClick={() => onTabChange('shared')} />
          <span
            className="mb-0.5 inline-flex size-8 shrink-0 items-center justify-center text-teams-icon opacity-35"
            aria-hidden
            title="Not available in this prototype"
          >
            <IconAddTab />
          </span>
        </nav>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-0.5" data-name="icons">
        <IconHit label="Meet now">
          <IconVideo />
        </IconHit>
        <IconHit label="Add people">
          <IconPeopleAdd />
        </IconHit>
        <div className="mx-0.5 h-6 w-px shrink-0 self-center bg-teams-border-subtle" aria-hidden />
        <IconHit label="Notes">
          <IconNoteEdit />
        </IconHit>
        <IconHit label="Search in chat">
          <IconSearchSm />
        </IconHit>
        <IconHit label="Open details panel">
          <IconPanelRight />
        </IconHit>
        <IconHit label="More options">
          <IconMoreHorizontal />
        </IconHit>
      </div>
    </header>
  )
}
