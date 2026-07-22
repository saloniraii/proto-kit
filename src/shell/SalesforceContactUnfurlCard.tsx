import { useState, type ReactNode } from 'react'
import { ChevronDown16Regular } from '@fluentui/react-icons'
import type { SalesforceContactCard } from './chatTypes'
import { useTeamsTypography } from './teamsTypography'
import { RecordCardDivider, RecordCardFields, RecordCardLink } from './RecordCardField'
import {
  EmailCellWithTooltip,
  HeaderMoreMenu,
  MiniFactSet,
  RecordCardSalesforceFooter,
  RecordGlyphAvatar,
  StackedFactSet,
} from './SalesforceLeadUnfurlCard'
import { RecordCardInlineExpandFooter } from './RecordCardInlineExpand'
import { SalesforceContactDetailBody } from './SalesforceContactDetailPanel'
import contactIconUrl from '../assets/salesforce/contact.png'

export type ContactCardLayout = 'stacked' | 'factset' | 'adaptive'

type Props = {
  contact: SalesforceContactCard
  embedded?: boolean
  /**
   * `'stacked'` and `'factset'` are the legacy Slack-style /
   * Teams-FactSet renderings preserved for the v1 / archived-v2
   * Cassidy chats. `'adaptive'` is the new pixel-port of the Lead
   * adaptive card chrome — header avatar + name + kebab, two-column
   * FactSet body (10 fields), click-through to the right-rail
   * Contact detail panel.
   */
  layout?: ContactCardLayout
  /**
   * When provided (adaptive layout only), the card becomes clickable
   * and opens the right-rail Contact panel. Ignored when
   * `inlineExpand` is `true`.
   */
  onOpenDetail?: () => void
  /**
   * When `true` (adaptive layout only), the card swaps the right-rail
   * panel click-through for an inline "Show more / Show less" footer.
   * Expanding the card renders the full Contact detail body
   * directly underneath the card's existing 2-column FactSet body.
   */
  inlineExpand?: boolean
  /**
   * When `true` (adaptive layout only), the card is locked in its
   * fully-expanded state — used by the task-module modal.
   */
  forceExpanded?: boolean
  /**
   * When `true` (adaptive layout only), the card body renders the
   * stacked label-over-value variant. Header expand button is
   * only shown when `stackedFields && onOpenDetail`.
   */
  stackedFields?: boolean
  /**
   * When set (adaptive layout only), the card renders the shared
   * Salesforce attribution footer at the bottom — see
   * `RecordCardSalesforceFooter`. Sourced from the chat message
   * timestamp.
   */
  attributionUpdatedAt?: string
  /**
   * When `true` (adaptive layout only), the card switches to the
   * MVP chrome set — same polish the Opportunity / Lead / Account
   * cards receive via their `mvpChrome` prop, so Contact unfurls
   * dropped into the MVP Agentforce surfaces read as the canonical
   * "updated record detail" treatment:
   *
   *   - Header → body divider renders inset; footer divider stays
   *     full-bleed.
   *   - {@link HeaderMoreMenu} kebab is hidden — the footer's
   *     `Open in Salesforce ↗` link is the MVP escape hatch.
   *   - Contact Owner renders as a brand-color underlined
   *     hyperlink (when owner is set).
   *   - Footer uses `variant="open-in-salesforce"`.
   *
   * Default keeps the canonical GA chrome.
   */
  mvpChrome?: boolean
}

function ContactGlyph() {
  return (
    <img
      src={contactIconUrl}
      alt=""
      aria-hidden
      className="size-10 shrink-0 select-none"
      draggable={false}
    />
  )
}

function ExternalLinkGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden>
      <path
        d="M9 3h4v4M13 3 7.5 8.5M11 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronGlyph({ open }: { open: boolean }) {
  return (
    <ChevronDown16Regular
      className={`size-4 shrink-0 text-teams-icon transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Adaptive (current-explore) variant                                          */
/* -------------------------------------------------------------------------- */

function AdaptiveContactCard({
  contact,
  embedded,
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  /*
   * Stacked label-over-value FactSet is now the canonical
   * rendering for adaptive Contact unfurls across every variant
   * — same Jun 22 design call that flipped the Lead / Opportunity
   * / Account cards.  Pass `stackedFields={false}` to opt back
   * into the compact MiniFactSet.
   */
  stackedFields = true,
  attributionUpdatedAt,
  mvpChrome,
}: {
  contact: SalesforceContactCard
  embedded?: boolean
  onOpenDetail?: () => void
  inlineExpand?: boolean
  forceExpanded?: boolean
  stackedFields?: boolean
  attributionUpdatedAt?: string
  mvpChrome?: boolean
}) {
  const typography = useTeamsTypography()
  const [expanded, setExpanded] = useState(false)
  const isExpanded = forceExpanded || expanded
  const showInlineFooter = inlineExpand && !forceExpanded
  const showExpandedBody = (inlineExpand || forceExpanded) && isExpanded
  const padX = embedded ? 'px-4' : 'px-6'
  const padYHeader = embedded ? 'py-3' : 'py-4'
  const padYBody = embedded
    ? showInlineFooter ? 'pt-3 pb-3' : 'pt-3 pb-6'
    : showInlineFooter ? 'pt-4 pb-4' : 'pt-4 pb-6'
  const isClickable = forceExpanded ? false : inlineExpand ? true : Boolean(onOpenDetail)

  function activateCard() {
    if (forceExpanded) return
    if (inlineExpand) {
      if (!expanded) setExpanded(true)
      return
    }
    if (onOpenDetail) onOpenDetail()
  }

  function handleCardClick(event: React.MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    activateCard()
  }

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    event.preventDefault()
    activateCard()
  }

  const accountNode: ReactNode =
    contact.account && contact.accountUrl ? (
      <a
        href={contact.accountUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
        className="block max-w-full truncate text-teams-accent underline decoration-teams-accent/50 underline-offset-2 hover:opacity-90"
      >
        {contact.account}
      </a>
    ) : (
      contact.account
    )

  /*
   * Contact Owner cell — brand-link under MVP chrome, plain text
   * otherwise.  Mirrors the Opportunity / Lead / Account cards'
   * mvpChrome handling.
   */
  const ownerNode: ReactNode = contact.owner
    ? mvpChrome
      ? (
        <a
          href={contact.url ?? '#'}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          className="block max-w-full truncate text-teams-brand underline decoration-teams-brand underline-offset-2 hover:opacity-90"
        >
          {contact.owner}
        </a>
      )
      : contact.owner
    : undefined

  return (
    <article
      className={`group/contactcard w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name="Adaptive card / Salesforce Contact unfurl (adaptive)"
      data-node-id="59368:171141"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      aria-label={isClickable ? `Open Contact details for ${contact.name}` : undefined}
    >
      <header className={`flex items-center gap-3 ${padX} ${padYHeader}`}>
        <RecordGlyphAvatar src={contactIconUrl} size={embedded ? 36 : 40} />
        <div className="min-w-0 flex-1">
          <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
            {contact.name}
          </h3>
          <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>Contact</p>
        </div>
        {/*
          {@link HeaderMoreMenu} kebab hidden on the MVP chrome
          variant — same rationale as the Opportunity / Lead /
          Account cards.
        */}
        {mvpChrome ? null : (
          <HeaderMoreMenu
            name={contact.name}
            url={contact.url}
            cloneSource={{
              recordTypeLabel: 'Contact',
              iconUrl: contactIconUrl,
              summary: [
                { label: 'Title', value: contact.title ?? '—' },
                { label: 'Account', value: contact.account ?? '—' },
                { label: 'Email', value: contact.email ?? '—' },
                { label: 'Phone', value: contact.phone ?? '—' },
              ],
            }}
          />
        )}
      </header>

      <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />

      <div className={`grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 ${padX} ${padYBody}`}>
        {stackedFields ? (
          <>
            {/*
             * Inline-body field cap: only 8 fields surface here so the
             * adaptive card stays glanceable in chat. Remaining fields
             * (Department, Mailing Address, etc.) live in the
             * right-rail detail panel / inline expand body.
             */}
            <StackedFactSet
              items={[
                { label: 'Contact Owner', value: ownerNode },
                { label: 'Account', value: accountNode },
                { label: 'Title', value: contact.title },
                {
                  label: 'Email',
                  value: contact.email ? <EmailCellWithTooltip email={contact.email} /> : undefined,
                },
              ]}
            />
            <StackedFactSet
              items={[
                { label: 'Phone', value: contact.phone },
                { label: 'Mobile', value: contact.mobile },
                { label: 'Reports To', value: contact.reportsTo },
                { label: 'Created', value: contact.createdAt },
              ]}
            />
          </>
        ) : (
          <>
            <MiniFactSet
              labelWidth={108}
              items={[
                { label: 'Contact Owner', value: ownerNode },
                { label: 'Account', value: accountNode },
                { label: 'Title', value: contact.title },
                {
                  label: 'Email',
                  value: contact.email ? <EmailCellWithTooltip email={contact.email} /> : undefined,
                },
              ]}
            />
            <MiniFactSet
              labelWidth={120}
              items={[
                { label: 'Phone', value: contact.phone },
                { label: 'Mobile', value: contact.mobile },
                { label: 'Reports To', value: contact.reportsTo },
                { label: 'Created', value: contact.createdAt },
              ]}
            />
          </>
        )}
      </div>

      {showExpandedBody ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <div className="py-2 pb-4">
            <SalesforceContactDetailBody contact={contact} />
          </div>
        </>
      ) : null}

      {showInlineFooter ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <RecordCardInlineExpandFooter
            open={expanded}
            onToggle={() => setExpanded((v) => !v)}
            recordTypeLabel="Contact"
            embedded={embedded}
          />
        </>
      ) : null}

      {attributionUpdatedAt ? (
        <>
          <RecordCardDivider embedded={embedded} inset={false} />
          <RecordCardSalesforceFooter
            recordTypeLabel="Contact"
            recordName={contact.name}
            updatedAt={attributionUpdatedAt}
            embedded={embedded}
            variant={mvpChrome ? 'open-in-salesforce' : 'last-refresh'}
            recordUrl={contact.url}
          />
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Legacy stacked / factset variant                                            */
/* -------------------------------------------------------------------------- */

function LegacyContactCard({
  contact,
  embedded,
  layout,
}: {
  contact: SalesforceContactCard
  embedded?: boolean
  layout: 'stacked' | 'factset'
}) {
  const [open, setOpen] = useState(false)
  const padX = embedded ? 'px-3' : 'px-4 sm:px-6'

  return (
    <article
      className={`w-full overflow-hidden rounded-md border bg-white text-teams-text-primary ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      }`}
      data-name="Adaptive card / Salesforce Contact unfurl"
      data-node-id="59368:171141"
    >
      <header
        className={`flex items-start gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}
      >
        <ContactGlyph />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-bold leading-5 text-teams-text-primary">
              {contact.name}
            </h3>
          </div>
          <p className="mt-0.5 truncate text-xs leading-4 text-teams-text-secondary">Contact</p>
        </div>
        <a
          href={contact.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1 self-start rounded px-2 py-1 text-xs font-medium text-teams-accent hover:bg-black/[0.04] sm:inline-flex"
          aria-label={`Open ${contact.name} in Salesforce`}
        >
          <span>Open in Salesforce</span>
          <ExternalLinkGlyph className="size-3.5" />
        </a>
      </header>

      <RecordCardDivider embedded={embedded} inset={false} />

      <div className={`${padX} ${embedded ? 'py-3' : 'py-4'}`}>
        <RecordCardFields
          layout={layout}
          fields={[
            { label: 'Title', value: contact.title },
            {
              label: 'Account',
              value: contact.account,
              valueNode:
                contact.account && contact.accountUrl ? (
                  <RecordCardLink href={contact.accountUrl}>{contact.account}</RecordCardLink>
                ) : undefined,
            },
            { label: 'Email', value: contact.email },
          ]}
        />
      </div>

      {open ? (
        <>
          <RecordCardDivider embedded={embedded} />
          <div className={`${padX} ${embedded ? 'py-3' : 'py-4'}`}>
            <RecordCardFields
              layout={layout}
              fields={[
                { label: 'Phone', value: contact.phone },
                { label: 'Mobile', value: contact.mobile },
                { label: 'Department', value: contact.department },
                { label: 'Reports to', value: contact.reportsTo },
                { label: 'Mailing address', value: contact.mailingAddress, wide: true },
                {
                  label: 'Contact owner',
                  value: contact.owner,
                  valueNode:
                    contact.owner && contact.ownerUrl ? (
                      <RecordCardLink href={contact.ownerUrl}>{contact.owner}</RecordCardLink>
                    ) : undefined,
                },
                { label: 'Created', value: contact.createdAt },
              ]}
            />
          </div>
        </>
      ) : null}

      <RecordCardDivider embedded={embedded} inset={false} />

      <footer
        className={`flex flex-wrap items-center gap-2 bg-[#f5f5f5] ${padX} ${embedded ? 'py-2.5' : 'py-3'}`}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Collapse Contact details' : 'Expand Contact details'}
          className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <span>{open ? 'Show less' : 'Show more'}</span>
          <ChevronGlyph open={open} />
        </button>
        <a
          href={contact.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-8 min-w-[4.5rem] items-center justify-center rounded bg-teams-brand px-3 py-1.5 text-sm font-semibold text-white hover:opacity-95 sm:hidden"
        >
          Open
        </a>
        <button
          type="button"
          className="inline-flex min-h-8 items-center justify-center rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface"
        >
          Send email
        </button>
        <button
          type="button"
          aria-label="More actions"
          className="ml-auto inline-flex size-8 items-center justify-center rounded text-teams-icon hover:bg-black/[0.04]"
        >
          <span className="text-lg leading-none" aria-hidden>
            ···
          </span>
        </button>
      </footer>
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Public dispatcher                                                           */
/* -------------------------------------------------------------------------- */

export function SalesforceContactUnfurlCard({
  contact,
  embedded,
  layout = 'stacked',
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  stackedFields,
  attributionUpdatedAt,
  mvpChrome,
}: Props) {
  if (layout === 'adaptive') {
    return (
      <AdaptiveContactCard
        contact={contact}
        embedded={embedded}
        onOpenDetail={onOpenDetail}
        inlineExpand={inlineExpand}
        forceExpanded={forceExpanded}
        stackedFields={stackedFields}
        attributionUpdatedAt={attributionUpdatedAt}
        mvpChrome={mvpChrome}
      />
    )
  }
  return <LegacyContactCard contact={contact} embedded={embedded} layout={layout} />
}
