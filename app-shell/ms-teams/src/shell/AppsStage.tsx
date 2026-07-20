import { useState } from 'react'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import { IconSearch } from './FluentIcons'
import { TeamsAppInstallModal } from './TeamsAppInstallModal'

type AppCard = {
  id: string
  name: string
  blurb: string
  iconBg: string
  iconNode: React.ReactNode
  /**
   * When true, clicking the card opens the Salesforce install
   * modal.  The prototype only wires one app (Salesforce) end-to-
   * end so every other card is currently a no-op tile that visually
   * dresses up the page without committing to a flow.
   */
  opensSalesforceInstall?: boolean
}

/*
 * "Added by your org" — apps the IT team has already pushed into
 * the tenant.  Two non-Salesforce tiles per the Apr-26 design
 * refresh: Microsoft Copilot (the headline AI tile every tenant
 * sees) and Planner (default productivity).
 */
const ADDED_BY_ORG: AppCard[] = [
  {
    id: 'copilot',
    name: 'Copilot',
    blurb: 'Your AI companion across Microsoft 365',
    iconBg: 'bg-gradient-to-br from-[#7B5BFF] via-[#5b62d4] to-[#3DB8B8]',
    iconNode: <CopilotGlyph />,
  },
  {
    id: 'planner',
    name: 'Planner',
    blurb: 'Plan, track, and collaborate on team tasks',
    iconBg: 'bg-[#0F8A4F]',
    iconNode: <PlannerGlyph />,
  },
]

/*
 * "Built for your org" — sanctioned third-party catalogue.  Mix of
 * popular Teams apps + Salesforce.  Salesforce is the *only* tile
 * with `opensSalesforceInstall` set because the prototype's modal
 * flow is hard-coded to the Salesforce vendor (vendor name, copy,
 * cloud glyph) — adding a generic install modal for the other
 * tiles is out of scope for this demo.
 */
const BUILT_FOR_ORG: AppCard[] = [
  {
    id: 'polls',
    name: 'Polls',
    blurb: 'Create instant polls in chats and channels',
    iconBg: 'bg-[#7B5BFF]',
    iconNode: <PollsGlyph />,
  },
  {
    id: 'sharepoint',
    name: 'SharePoint',
    blurb: 'Pin sites, lists, and pages right in Teams',
    iconBg: 'bg-[#03787C]',
    iconNode: <SharePointGlyph />,
  },
  {
    id: 'lists',
    name: 'Lists',
    blurb: 'Track information and organize work',
    iconBg: 'bg-[#0F548C]',
    iconNode: <ListsGlyph />,
  },
  {
    id: 'jira-cloud',
    name: 'Jira Cloud',
    blurb: 'Bring Jira issues into your Teams channels',
    iconBg: 'bg-[#2684FF]',
    iconNode: <JiraGlyph />,
  },
  {
    id: 'avatars',
    name: 'Avatars',
    blurb: 'Show up as a personalized avatar in meetings',
    iconBg: 'bg-gradient-to-br from-[#FFB347] to-[#FF6B9D]',
    iconNode: <AvatarsGlyph />,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    blurb: 'Share and watch YouTube videos with your team',
    iconBg: 'bg-[#FF0000]',
    iconNode: <YouTubeGlyph />,
  },
  {
    id: 'forms',
    name: 'Forms',
    blurb: 'Build surveys, quizzes, and polls in seconds',
    iconBg: 'bg-[#C93C8C]',
    iconNode: <FormsGlyph />,
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    blurb: 'Mention Salesforce records in Microsoft Teams chats',
    /*
     * The Salesforce app icon is a single self-contained PNG
     * (`sf-connector-app-icon.png`) that bakes the cloud +
     * light-blue tile into one asset, so the tile wrapper
     * doesn't need to paint its own background — `bg-transparent`
     * keeps the catalogue grid aligned without doubling up on
     * the fill colour underneath the image.  Matches the
     * "SF Connector" spec asset 1:1.
     */
    iconBg: 'bg-transparent',
    iconNode: <SalesforceCloudAvatar />,
    opensSalesforceInstall: true,
  },
]

const TOP_PICKS = [
  { id: 'smartsheet', name: 'Smartsheet', tile: 'bg-[#0E2A47]', iconBg: 'bg-[#23A6E0]', glyph: <span className="font-bold text-white">S</span> },
  { id: 'project-plan', name: 'Project Plan', tile: 'bg-[#0E2A47]', iconBg: 'bg-[#0F8A4F]', glyph: <ProjectPlanGlyph /> },
  { id: 'shared-calendar', name: 'Shared Calendar', tile: 'bg-[#0E2A47]', iconBg: 'bg-[#D14545]', glyph: <CalendarGlyph /> },
  { id: 'azure-repos', name: 'Azure Repos', tile: 'bg-[#0E2A47]', iconBg: 'bg-[#F26C2A]', glyph: <BranchGlyph /> },
]

const FEATURED_ITEMS = [
  'Popular on Teams',
  'Agents',
  'Top picks',
  'Easy to install',
  'Boost productivity with agents',
  'Microsoft 365 certified',
  'AI-powered apps',
] as const

const CATEGORY_ITEMS = [
  'Built by Microsoft',
  'Education',
  'Productivity tools',
  'Project management',
  'Utilities',
] as const

type AppsStageProps = {
  /**
   * Fired when the user clicks "Open" on the install success view
   * of {@link TeamsAppInstallModal}.  Threads up to TeamsChrome so
   * the welcome notification can land on the Activity + Salesforce
   * surfaces in lock-step with the modal closing.  Optional — if
   * omitted, the modal still closes on Open but no notification is
   * posted.
   */
  onSalesforceInstallOpened?: () => void
  /**
   * Fired the instant the modal's spinner finishes and the success
   * view appears.  Drives the AppRail "Salesforce app installed"
   * flip so the icon re-appears as soon as the install conceptually
   * completes, regardless of whether the user then picks Open or
   * dismisses the success view.
   */
  onSalesforceInstallAdded?: () => void
}

export function AppsStage({
  onSalesforceInstallOpened,
  onSalesforceInstallAdded,
}: AppsStageProps = {}) {
  /*
   * Modal open/close state lives on the stage (vs the card) so a
   * single instance is mounted at any time and Escape / backdrop
   * dismiss work no matter which tile triggered the modal.  Toast
   * confirmation is not wired in the prototype — the install flow
   * is read-only for now.
   */
  const [installOpen, setInstallOpen] = useState(false)

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 overflow-hidden bg-teams-surface"
      data-name="MainStage-Apps"
    >
      <AppsSidebar />
      <AppsContent onOpenSalesforceInstall={() => setInstallOpen(true)} />

      {/*
        Modal owns its own phase machine (overview → installing →
        added).  Parent provides `onClose` (✕ / backdrop) and
        `onOpen` (success-view "Open" CTA) so the welcome
        notification fires before the modal unmounts.  Still no
        `onAdd` — we don't want the parent to short-circuit the
        success state.
      */}
      <TeamsAppInstallModal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
        onOpen={onSalesforceInstallOpened}
        onAdded={onSalesforceInstallAdded}
      />
    </main>
  )
}

function AppsSidebar() {
  const [appsOpen, setAppsOpen] = useState(true)
  const [devicesOpen, setDevicesOpen] = useState(false)
  return (
    <aside
      className="flex w-[280px] shrink-0 flex-col border-r border-teams-border bg-teams-surface-strong"
      aria-label="Apps categories"
    >
      <div className="border-b border-teams-border px-3 py-3">
        <h2 className="mb-3 text-base font-semibold text-teams-text-primary">Apps</h2>
        <label className="flex h-8 items-center gap-2 rounded-md bg-teams-canvas/70 px-2.5 ring-1 ring-inset ring-teams-border focus-within:ring-2 focus-within:ring-teams-brand/40">
          <IconSearch />
          <input
            type="search"
            placeholder="Search apps and more"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-teams-text-primary placeholder:text-teams-text-secondary focus:outline-none"
          />
        </label>
      </div>

      <nav className="flex-1 overflow-y-auto px-1.5 py-2 text-sm" aria-label="App categories">
        <SidebarGroup
          label="Apps"
          open={appsOpen}
          onToggle={() => setAppsOpen((v) => !v)}
          collapsible
          showIcon
        >
          <SidebarLink>Added by your org</SidebarLink>
          <SidebarLink>Built for your org</SidebarLink>
        </SidebarGroup>

        <SidebarSectionHeader>Featured</SidebarSectionHeader>
        {FEATURED_ITEMS.map((label) => (
          <SidebarLink key={label}>{label}</SidebarLink>
        ))}

        <SidebarSectionHeader>Categories</SidebarSectionHeader>
        {CATEGORY_ITEMS.map((label) => (
          <SidebarLink key={label}>{label}</SidebarLink>
        ))}
      </nav>

      <div className="border-t border-teams-border px-1.5 py-2">
        <SidebarGroup
          label="Devices"
          open={devicesOpen}
          onToggle={() => setDevicesOpen((v) => !v)}
          collapsible
          badge="New"
        />
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-sm text-teams-text-primary hover:bg-black/[0.05]"
        >
          <ManageGlyph />
          <span>Manage your apps</span>
        </button>
      </div>
    </aside>
  )
}

function AppsContent({ onOpenSalesforceInstall }: { onOpenSalesforceInstall: () => void }) {
  return (
    <div className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[1080px] px-6 py-5">
        <TopPicksBanner />

        <SectionHeader
          title="Added by your org"
          subtitle="Made available by your organization's technology team"
        />
        <div className="grid grid-cols-1 gap-3 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          {ADDED_BY_ORG.map((app) => (
            <AppCardTile
              key={app.id}
              app={app}
              addedBadge
              onClick={app.opensSalesforceInstall ? onOpenSalesforceInstall : undefined}
            />
          ))}
        </div>

        <SectionHeader
          title="Built for your org"
          subtitle="Created and approved by your organization's technology team"
        />
        <div className="grid grid-cols-1 gap-3 pb-10 sm:grid-cols-2 lg:grid-cols-3">
          {BUILT_FOR_ORG.map((app) => (
            <AppCardTile
              key={app.id}
              app={app}
              onClick={app.opensSalesforceInstall ? onOpenSalesforceInstall : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function TopPicksBanner() {
  return (
    <section
      className="relative mb-6 overflow-hidden rounded-lg bg-gradient-to-br from-[#1a1247] via-[#241a5e] to-[#372a85] px-6 py-6 text-white shadow-[0_2px_10px_rgb(0_0_0/0.08)]"
      aria-labelledby="top-picks-title"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1">
          <h3 id="top-picks-title" className="text-xl font-semibold leading-tight">
            Explore our top picks
          </h3>
          <p className="mt-1 text-sm text-white/80">
            Boost your Teams experience with these top rated apps.
          </p>
          <button
            type="button"
            className="mt-3 inline-flex items-center rounded border border-white/40 bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            See more
          </button>
        </div>
        <div className="hidden shrink-0 grid-cols-2 gap-2 sm:grid">
          {TOP_PICKS.map((p) => (
            <div
              key={p.id}
              className={`flex h-[68px] w-[120px] items-center gap-2 rounded-md ${p.tile} px-2.5 py-2 ring-1 ring-white/10`}
            >
              <div className={`flex size-9 shrink-0 items-center justify-center rounded ${p.iconBg}`}>
                {p.glyph}
              </div>
              <span className="truncate text-xs font-medium text-white">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-1.5" aria-hidden>
        <span className="h-1 w-6 rounded-full bg-white/90" />
        <span className="h-1 w-1.5 rounded-full bg-white/40" />
        <span className="h-1 w-1.5 rounded-full bg-white/40" />
        <span className="h-1 w-1.5 rounded-full bg-white/40" />
        <span className="h-1 w-1.5 rounded-full bg-white/40" />
      </div>
    </section>
  )
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h3 className="text-base font-semibold text-teams-text-primary">{title}</h3>
        <p className="mt-0.5 text-xs text-teams-text-secondary">{subtitle}</p>
      </div>
      <button
        type="button"
        className="shrink-0 text-sm font-medium text-teams-accent hover:underline"
      >
        See all
      </button>
    </div>
  )
}

function AppCardTile({
  app,
  addedBadge,
  onClick,
}: {
  app: AppCard
  addedBadge?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex items-start gap-3 rounded-md border border-teams-border bg-teams-surface-strong p-4 text-left shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-shadow hover:shadow-[0_2px_8px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <div className={`flex size-10 shrink-0 items-center justify-center rounded ${app.iconBg}`}>
        {app.iconNode}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-teams-text-primary">
          {addedBadge ? <CheckmarkGlyph /> : null}
          <span className="truncate">{app.name}</span>
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-teams-text-secondary">{app.blurb}</p>
      </div>
    </button>
  )
}

function SidebarSectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 mb-1 px-2.5 text-xs font-semibold uppercase tracking-wide text-teams-text-secondary">
      {children}
    </p>
  )
}

function SidebarGroup({
  label,
  open,
  onToggle,
  collapsible,
  showIcon,
  badge,
  children,
}: {
  label: string
  open: boolean
  onToggle: () => void
  collapsible?: boolean
  showIcon?: boolean
  badge?: string
  children?: React.ReactNode
}) {
  return (
    <div>
      <button
        type="button"
        onClick={collapsible ? onToggle : undefined}
        aria-expanded={collapsible ? open : undefined}
        className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-sm font-medium text-teams-text-primary hover:bg-black/[0.05]"
      >
        {showIcon ? <AppsGlyph /> : <DevicesGlyph />}
        <span className="flex-1 truncate">{label}</span>
        {badge ? (
          <span className="rounded bg-teams-brand/15 px-1.5 py-0.5 text-[10px] font-semibold text-teams-brand">
            {badge}
          </span>
        ) : null}
        {collapsible ? (
          <svg
            className={`size-3.5 shrink-0 text-teams-icon transition-transform ${open ? '' : '-rotate-90'}`}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
          >
            <path d="M3.5 6l4.5 4.5L12.5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        ) : null}
      </button>
      {open && children ? <div className="ml-5">{children}</div> : null}
    </div>
  )
}

function SidebarLink({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="block w-full truncate rounded px-2.5 py-1.5 text-left text-sm text-teams-text-primary hover:bg-black/[0.05]"
    >
      {children}
    </button>
  )
}

/* ---------- Glyphs (small inline SVGs / characters) ---------- */

/*
 * Salesforce app icon — full-bleed render of the canonical
 * "SF Connector" asset (light-blue tile + cloud baked into a
 * single PNG so the visual identity is pixel-locked to the
 * spec).  Earlier revisions composed a `bg-[#eaf2fb]` tile
 * around a smaller `sf-cloud-avatar.png`; the composed look
 * sometimes drifted from the spec because the tile shade and
 * the cloud's inset padding had to be hand-tuned independently.
 * The single-image asset removes that drift entirely.
 *
 * Rendered at `size-10` to fill the 40×40 catalogue tile slot
 * with `object-contain` so the asset's own corner rounding +
 * padding ride through unchanged.
 */
function SalesforceCloudAvatar() {
  return (
    <img
      src={sfConnectorAppIcon}
      alt=""
      aria-hidden
      draggable={false}
      className="size-10 select-none object-contain"
    />
  )
}

function CopilotGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="none" aria-hidden>
      <path
        d="M7.5 6h9a3.5 3.5 0 1 1 0 7H15l-2 4-2-4H7.5a3.5 3.5 0 0 1 0-7z"
        fill="currentColor"
      />
    </svg>
  )
}

/*
 * Planner — three stacked task rows (matches the Microsoft Planner
 * brand glyph at small sizes without lifting the actual brand
 * asset).
 */
function PlannerGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="none" aria-hidden>
      <rect x="5" y="6" width="14" height="3" rx="0.5" fill="currentColor" opacity="0.85" />
      <rect x="5" y="11" width="10" height="3" rx="0.5" fill="currentColor" />
      <rect x="5" y="16" width="12" height="2.5" rx="0.5" fill="currentColor" opacity="0.6" />
    </svg>
  )
}

function PollsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="none" aria-hidden>
      <rect x="5" y="13" width="3" height="6" rx="0.5" fill="currentColor" opacity="0.7" />
      <rect x="10.5" y="9" width="3" height="10" rx="0.5" fill="currentColor" />
      <rect x="16" y="5" width="3" height="14" rx="0.5" fill="currentColor" opacity="0.85" />
    </svg>
  )
}

function SharePointGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="currentColor" aria-hidden>
      <circle cx="9" cy="9" r="4.5" />
      <circle cx="15" cy="13" r="3.5" opacity="0.7" />
      <circle cx="11" cy="17" r="2.2" opacity="0.55" />
    </svg>
  )
}

function ListsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="none" aria-hidden>
      <circle cx="6" cy="7.5" r="1" fill="currentColor" />
      <circle cx="6" cy="12" r="1" fill="currentColor" />
      <circle cx="6" cy="16.5" r="1" fill="currentColor" />
      <path d="M9.5 7.5h9M9.5 12h9M9.5 16.5h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function JiraGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="currentColor" aria-hidden>
      <path d="M12 3l4.2 4.2a2.5 2.5 0 0 1-.6 4l-2.6 2.6L12 12l-1 1.8-2.6-2.6a2.5 2.5 0 0 1-.6-4L12 3z" />
      <path d="M12 21l-4.2-4.2a2.5 2.5 0 0 1 .6-4L12 9.4l4.2 4.2a2.5 2.5 0 0 1-.6 4L12 21z" opacity="0.7" />
    </svg>
  )
}

function AvatarsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="currentColor" aria-hidden>
      <circle cx="12" cy="9" r="3.2" />
      <path d="M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5v1H5v-1z" />
    </svg>
  )
}

function YouTubeGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="currentColor" aria-hidden>
      <path d="M10 9l5.5 3L10 15V9z" />
    </svg>
  )
}

function FormsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-white" fill="none" aria-hidden>
      <rect x="5" y="4" width="14" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 9h7M8.5 12h7M8.5 15h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function ProjectPlanGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" aria-hidden>
      <rect x="4" y="6" width="6" height="3" rx="0.5" fill="currentColor" />
      <rect x="9" y="11" width="8" height="3" rx="0.5" fill="currentColor" />
      <rect x="6" y="16" width="10" height="3" rx="0.5" fill="currentColor" />
    </svg>
  )
}

function CalendarGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" aria-hidden>
      <rect x="4" y="5" width="16" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function BranchGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="2" fill="currentColor" />
      <circle cx="6" cy="18" r="2" fill="currentColor" />
      <circle cx="18" cy="9" r="2" fill="currentColor" />
      <path d="M6 8v8M6 12c0-3 4-3 4-3h6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function CheckmarkGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-emerald-600" fill="none" aria-hidden>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function AppsGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-teams-icon" fill="none" aria-hidden>
      <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function DevicesGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-teams-icon" fill="none" aria-hidden>
      <rect x="2" y="3" width="12" height="8" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 13h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function ManageGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-teams-icon" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.5v2M8 12.5v2M14.5 8h-2M3.5 8h-2M12.5 3.5l-1.4 1.4M5 11l-1.4 1.4M12.5 12.5L11 11M5 5L3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}
