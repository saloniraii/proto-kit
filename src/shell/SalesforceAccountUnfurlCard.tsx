import { useState, type ReactNode } from 'react'
import { ChevronDown16Regular } from '@fluentui/react-icons'
import { useTeamsTypography } from './teamsTypography'
import type { SalesforceAccountCard } from './chatTypes'
import { RecordCardDivider, RecordCardFields, RecordCardLink } from './RecordCardField'
import {
  HeaderMoreMenu,
  MiniFactSet,
  RecordCardSalesforceFooter,
  RecordGlyphAvatar,
  StackedFactSet,
} from './SalesforceLeadUnfurlCard'
import { RecordCardInlineExpandFooter } from './RecordCardInlineExpand'
import { SalesforceAccountDetailBody } from './SalesforceAccountDetailPanel'
import {
  QuickActionsFooter,
  RecordSeeAllModal,
  type QuickActionItem,
} from './SalesforceRecordDetailShell'
import { SalesforceAccountDetailPanel } from './SalesforceAccountDetailPanel'
import accountIconUrl from '../assets/salesforce/account.png'

export type AccountCardLayout = 'stacked' | 'factset' | 'adaptive'

type Props = {
  account: SalesforceAccountCard
  embedded?: boolean
  /**
   * `'stacked'` and `'factset'` are the legacy Slack-style /
   * Teams-FactSet renderings preserved for the v1 / archived-v2
   * Cassidy chats. `'adaptive'` is the new pixel-port of the Lead
   * adaptive card chrome — header avatar + name + Type pill + kebab,
   * two-column FactSet body of up to 9 fields, click-through to the
   * right-rail Account detail panel.
   */
  layout?: AccountCardLayout
  /**
   * When provided (only by the adaptive layout), the entire card
   * becomes clickable; clicks outside `<a>` / `<button>` invoke this
   * to open the right-rail Account detail panel. Ignored when
   * `inlineExpand` is `true`.
   */
  onOpenDetail?: () => void
  /**
   * When `true` (adaptive layout only), the card swaps the right-rail
   * panel click-through for an inline "Show more / Show less" footer.
   * Expanding the card renders the full Account detail body (the
   * same Account-tab field set the right-rail panel surfaces)
   * directly underneath the card's existing 2-column FactSet body.
   */
  inlineExpand?: boolean
  /**
   * When `true` (adaptive layout only), the card is locked in its
   * fully-expanded state — used by the task-module modal so the
   * modal renders the same card the user clicked, expanded inline.
   */
  forceExpanded?: boolean
  /**
   * When `true` (adaptive layout only), the card body renders the
   * stacked label-over-value variant. The header expand button is
   * only shown when `stackedFields && onOpenDetail` — on the
   * current Cassidy chat we pass stackedFields but omit
   * onOpenDetail, so the icon naturally elides.
   */
  stackedFields?: boolean
  /**
   * When set (adaptive layout only), the card renders the shared
   * Salesforce attribution footer at the bottom — see
   * `RecordCardSalesforceFooter`. The string is the chat message's
   * timestamp so the footer shows "Last updated <time>".
   */
  attributionUpdatedAt?: string
  /**
   * When `true` (adaptive layout only), the card switches to the
   * MVP chrome set — same polish the Opportunity / Lead cards
   * receive via their `mvpChrome` prop, so Account unfurls dropped
   * into the MVP Agentforce surfaces read as the canonical
   * "updated record detail" treatment:
   *
   *   - Header → body divider renders inset; footer divider stays
   *     full-bleed (so the gray attribution band still
   *     delineates edge-to-edge).
   *   - {@link HeaderMoreMenu} kebab is hidden — the footer's
   *     `Open in Salesforce ↗` link is the MVP escape hatch.
   *   - Account Owner renders as a brand-color underlined
   *     hyperlink (when owner is set), matching the MVP listview
   *     Name-column treatment.
   *   - Footer uses `variant="open-in-salesforce"` (no
   *     "Last refresh" text, no refresh button).
   *
   * Default keeps the canonical GA chrome (full-bleed dividers,
   * kebab present, plain-text owner, last-refresh footer).
   */
  mvpChrome?: boolean
  /**
   * When provided (adaptive layout only), renders a host-driven
   * Quick Actions footer inside the card's `<article>` element —
   * same `border-t border-teams-border-subtle bg-white px-4 py-3`
   * row the {@link SalesforceOpportunityUnfurlCard} mounts when
   * `inlineEditable={true}`.  The list flows straight into
   * {@link QuickActionsFooter} so the Account unfurl can carry
   * the canonical "Quick Actions" dropdown wherever a host opts
   * in (e.g. the Accenture renewal nudge card).  Omitting the
   * prop keeps every other Account unfurl in the prototype
   * footer-less.
   */
  quickActions?: QuickActionItem[]
  /**
   * Paired with {@link quickActions} — passed through to
   * {@link QuickActionsFooter}'s `trailing` slot so the host can
   * mount a primary CTA inline to the right of the Quick Actions
   * trigger (e.g. the Accenture renewal nudge's "Draft Email"
   * button).  Ignored when `quickActions` is omitted.
   */
  quickActionsTrailing?: ReactNode
  /**
   * When `true` (adaptive layout only), the card body switches to
   * the "Record details" sub-card pattern lifted from
   * {@link SalesforceOpportunityUnfurlCard} — the field grid is
   * wrapped in a `bg-teams-surface` container with a "Record
   * details" eyebrow `<h3>` and an inner white `<article>`, and
   * a "See more" button mounts inside the inner article's footer
   * band.  Clicking "See more" opens a portal-mounted
   * {@link RecordSeeAllModal} hosting a
   * {@link SalesforceAccountDetailPanel} so the seller can drill
   * into every long-tail field / related list / quick action
   * without leaving the chat surface.
   *
   * Used by the Accenture renewal nudge card (no chrome around
   * the unfurl; the unfurl itself carries the record-details
   * eyebrow + See-more affordance).  Other variants leave this
   * `false`, falling back to the legacy "field grid directly in
   * the outer article" rendering.
   */
  inlineEditable?: boolean
}

/**
 * Salesforce "Accounts" object icon — uses the actual
 * `Property_1_Accounts` PNG asset shipped by the design team rather
 * than a hand-rolled SVG approximation. Imported through Vite so the
 * file is content-hashed and served at the project base URL on both
 * `localhost` and the GitHub Pages deploy.
 */
function AccountGlyph() {
  return (
    <img
      src={accountIconUrl}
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

function AdaptiveAccountCard({
  account,
  embedded,
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  /*
   * Stacked label-over-value FactSet is now the canonical
   * rendering for adaptive Account unfurls across every variant
   * — same Jun 22 design call that flipped the Lead /
   * Opportunity / Contact cards.  Pass `stackedFields={false}`
   * to opt back into the compact MiniFactSet.
   */
  stackedFields = true,
  attributionUpdatedAt,
  mvpChrome,
  quickActions,
  quickActionsTrailing,
  inlineEditable,
}: {
  account: SalesforceAccountCard
  embedded?: boolean
  onOpenDetail?: () => void
  inlineExpand?: boolean
  forceExpanded?: boolean
  stackedFields?: boolean
  attributionUpdatedAt?: string
  mvpChrome?: boolean
  quickActions?: QuickActionItem[]
  quickActionsTrailing?: ReactNode
  inlineEditable?: boolean
}) {
  const typography = useTeamsTypography()
  const [expanded, setExpanded] = useState(false)
  const [seeAllModalOpen, setSeeAllModalOpen] = useState(false)
  const isExpanded = forceExpanded || expanded
  const showInlineFooter = inlineExpand && !forceExpanded
  const showExpandedBody = (inlineExpand || forceExpanded) && isExpanded
  const padX = embedded ? 'px-4' : 'px-6'
  const padYHeader = embedded ? 'py-3' : 'py-4'
  const padYBody = embedded
    ? showInlineFooter ? 'pt-3 pb-3' : 'pt-3 pb-6'
    : showInlineFooter ? 'pt-4 pb-4' : 'pt-4 pb-6'
  /*
   * Inline-editable mode strips the whole-card click target —
   * the host wants a stable surface the seller can read without
   * a misclick opening the side panel; "See more" is the
   * dedicated drill-in affordance instead.  Matches the
   * Opportunity inline-editable card's behavior.
   */
  const isClickable = inlineEditable
    ? false
    : forceExpanded
      ? false
      : inlineExpand
        ? true
        : Boolean(onOpenDetail)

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

  const websiteHref = account.website
    ? account.website.startsWith('http')
      ? account.website
      : `https://${account.website}`
    : undefined

  const websiteNode: ReactNode = websiteHref ? (
    <a
      href={websiteHref}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      className="block max-w-full truncate text-teams-accent underline decoration-teams-accent/50 underline-offset-2 hover:opacity-90"
    >
      {account.website}
    </a>
  ) : undefined

  /*
   * Account Owner cell — under MVP chrome the field renders as a
   * brand-color underlined hyperlink (same treatment as the MVP
   * listview Name column), so the owner reads as a click-through
   * affordance consistent with the rest of the MVP record cards.
   * GA chrome keeps the plain-text owner value (the GA Account
   * card never used an initials chip here).  `account.url`
   * doubles as the link target — the prototype's preventDefault'd
   * link mirrors the Opportunity / Lead cards.
   */
  const ownerNode: ReactNode = account.owner
    ? mvpChrome
      ? (
        <a
          href={account.url ?? '#'}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          className="block max-w-full truncate text-teams-brand underline decoration-teams-brand underline-offset-2 hover:opacity-90"
        >
          {account.owner}
        </a>
      )
      : account.owner
    : undefined

  return (
    <article
      className={`group/accountcard w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name="Adaptive card / Salesforce Account unfurl (adaptive)"
      data-node-id="59368:171143"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      aria-label={isClickable ? `Open Account details for ${account.name}` : undefined}
    >
      <header className={`flex items-center gap-3 ${padX} ${padYHeader}`}>
        <RecordGlyphAvatar src={accountIconUrl} size={embedded ? 36 : 40} />
        <div className="min-w-0 flex-1">
          <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
            {account.name}
          </h3>
          <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>Account</p>
        </div>
        {/*
          {@link HeaderMoreMenu} kebab hidden on the MVP chrome
          variant — same rationale as the Opportunity / Lead
          cards.  GA cards keep the kebab.
        */}
        {mvpChrome ? null : (
          <HeaderMoreMenu
            name={account.name}
            url={account.url}
            cloneSource={{
              recordTypeLabel: 'Account',
              iconUrl: accountIconUrl,
              summary: [
                { label: 'Industry', value: account.industry ?? '—' },
                { label: 'Website', value: account.website ?? '—' },
                { label: 'Owner', value: account.owner ?? '—' },
                { label: 'Annual revenue', value: account.annualRevenue ?? '—' },
              ],
            }}
          />
        )}
      </header>

      <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />

      {/*
        Field grid — `inlineEditable=true` wraps the grid in the
        "Record details" sub-card pattern lifted from
        {@link SalesforceOpportunityUnfurlCard} so the Accenture
        renewal nudge card matches the close-alert peer's layout
        (grey wrapper → eyebrow → inner white article → field
        grid → See more button).  Other variants render the grid
        directly inside the outer article (legacy behavior).
      */}
      {(() => {
        const fieldGrid = stackedFields ? (
          <>
            {/*
             * Inline-body field cap: only 8 fields surface here so the
             * adaptive card stays glanceable in chat. Remaining fields
             * (Parent Account, etc.) live in the right-rail detail
             * panel / inline expand body.
             */}
            <StackedFactSet
              items={[
                { label: 'Account Owner', value: ownerNode },
                { label: 'Industry', value: account.industry },
                { label: 'Annual Revenue', value: account.annualRevenue },
                { label: 'Employees', value: account.employees },
              ]}
            />
            <StackedFactSet
              items={[
                { label: 'Phone', value: account.phone },
                { label: 'Website', value: websiteNode },
                { label: 'Billing Address', value: account.billingAddress },
                { label: 'Created', value: account.createdAt },
              ]}
            />
          </>
        ) : (
          <>
            <MiniFactSet
              labelWidth={108}
              items={[
                { label: 'Account Owner', value: ownerNode },
                { label: 'Industry', value: account.industry },
                { label: 'Annual Revenue', value: account.annualRevenue },
                { label: 'Employees', value: account.employees },
              ]}
            />
            <MiniFactSet
              labelWidth={132}
              items={[
                { label: 'Phone', value: account.phone },
                { label: 'Website', value: websiteNode },
                { label: 'Billing Address', value: account.billingAddress },
                { label: 'Created', value: account.createdAt },
              ]}
            />
          </>
        )

        if (!inlineEditable) {
          return (
            <div
              className={`grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 ${padX} ${padYBody}`}
            >
              {fieldGrid}
            </div>
          )
        }
        return (
          <div className={`bg-teams-surface ${padX} py-4`}>
            <section className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold leading-4 text-teams-text-primary">
                  Record details
                </h3>
              </div>
              <article
                className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                data-name="RecordDetailsCard / record card (adaptive, inline-editable Account unfurl)"
              >
                <div className="grid grid-cols-1 gap-x-6 gap-y-3 px-4 pt-3 pb-4 sm:grid-cols-2">
                  {fieldGrid}
                </div>
                <div className="border-t border-teams-border-subtle" />
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    setSeeAllModalOpen(true)
                  }}
                  className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
                >
                  See more
                </button>
              </article>
            </section>
          </div>
        )
      })()}

      {showExpandedBody ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <div className="py-2 pb-4">
            <SalesforceAccountDetailBody account={account} />
          </div>
        </>
      ) : null}

      {showInlineFooter ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <RecordCardInlineExpandFooter
            open={expanded}
            onToggle={() => setExpanded((v) => !v)}
            recordTypeLabel="Account"
            embedded={embedded}
          />
        </>
      ) : null}

      {/*
        Host-driven Quick Actions footer — mirrors the inline-
        editable Quick Actions strip on
        {@link SalesforceOpportunityUnfurlCard} (line ~1670) so the
        adaptive Account card can carry the canonical "Quick
        Actions" dropdown when a host (e.g. the Accenture renewal
        nudge card) opts in.  Lives inside the `<article>` so the
        dropdown reads as part of the record surface, with the
        same `border-t border-teams-border-subtle bg-white px-4
        py-3` row treatment.  `quickActionsTrailing` flows
        straight into the {@link QuickActionsFooter} `trailing`
        slot so hosts can mount a primary CTA inline to the right
        of the trigger.
      */}
      {quickActions && quickActions.length > 0 ? (
        <div className="border-t border-teams-border-subtle bg-white px-4 py-3">
          <QuickActionsFooter
            actions={quickActions}
            trailing={quickActionsTrailing}
          />
        </div>
      ) : null}

      {/*
        "See more" full-record drill-in modal — only mounted
        when `inlineEditable` is on (the "See more" affordance
        only renders inside the inline-editable body wrapper).
        Wraps the shared {@link RecordSeeAllModal} portal +
        {@link SalesforceAccountDetailPanel} (sized at 560px to
        match the Opportunity card's See-more modal so both
        record types open at the same centered width).
      */}
      {inlineEditable && seeAllModalOpen ? (
        <RecordSeeAllModal
          ariaLabel={`${account.name} — full record view`}
          onClose={() => setSeeAllModalOpen(false)}
        >
          <SalesforceAccountDetailPanel
            account={account}
            onClose={() => setSeeAllModalOpen(false)}
            widthClassName="w-[560px]"
            defaultExpandRecordDetails
          />
        </RecordSeeAllModal>
      ) : null}

      {attributionUpdatedAt ? (
        <>
          {/*
            Attribution-footer divider stays full-bleed even on
            MVP chrome — mirrors the Opportunity / Lead cards.
          */}
          <RecordCardDivider embedded={embedded} inset={false} />
          <RecordCardSalesforceFooter
            recordTypeLabel="Account"
            recordName={account.name}
            updatedAt={attributionUpdatedAt}
            embedded={embedded}
            variant={mvpChrome ? 'open-in-salesforce' : 'last-refresh'}
            recordUrl={account.url}
          />
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Legacy stacked / factset variant (archived v1 + archived v2 chats)         */
/* -------------------------------------------------------------------------- */

/**
 * Salesforce Account unfurl as a Microsoft Teams adaptive-style card.
 * Modeled on Figma 59368:171143 + the Lead card pattern in this prototype.
 */
function LegacyAccountCard({
  account,
  embedded,
  layout,
}: {
  account: SalesforceAccountCard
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
      data-name="Adaptive card / Salesforce Account unfurl"
      data-node-id="59368:171143"
    >
      <header
        className={`flex items-start gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}
      >
        <AccountGlyph />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-bold leading-5">
              <RecordCardLink href={account.url}>{account.name}</RecordCardLink>
            </h3>
            {account.type ? (
              <span className="shrink-0 rounded-full bg-[#dbeafe] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#1e40af] ring-1 ring-inset ring-[#bfdbfe]">
                {account.type}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs leading-4 text-teams-text-secondary">Account</p>
        </div>
        <a
          href={account.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1 self-start rounded px-2 py-1 text-xs font-medium text-teams-accent hover:bg-black/[0.04] sm:inline-flex"
          aria-label={`Open ${account.name} in Salesforce`}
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
            { label: 'Industry', value: account.industry },
            { label: 'Annual revenue', value: account.annualRevenue },
            {
              label: 'Account owner',
              value: account.owner,
              valueNode:
                account.owner && account.ownerUrl ? (
                  <RecordCardLink href={account.ownerUrl}>{account.owner}</RecordCardLink>
                ) : undefined,
            },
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
                { label: 'Website', value: account.website },
                { label: 'Phone', value: account.phone },
                { label: 'Employees', value: account.employees },
                { label: 'Parent account', value: account.parentAccount },
                { label: 'Billing address', value: account.billingAddress, wide: true },
                { label: 'Created', value: account.createdAt },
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
          aria-label={open ? 'Collapse Account details' : 'Expand Account details'}
          className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <span>{open ? 'Show less' : 'Show more'}</span>
          <ChevronGlyph open={open} />
        </button>
        <a
          href={account.url}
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
          View Account Plan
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

export function SalesforceAccountUnfurlCard({
  account,
  embedded,
  layout = 'stacked',
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  stackedFields,
  attributionUpdatedAt,
  mvpChrome,
  quickActions,
  quickActionsTrailing,
  inlineEditable,
}: Props) {
  if (layout === 'adaptive') {
    return (
      <AdaptiveAccountCard
        account={account}
        embedded={embedded}
        onOpenDetail={onOpenDetail}
        inlineExpand={inlineExpand}
        forceExpanded={forceExpanded}
        stackedFields={stackedFields}
        attributionUpdatedAt={attributionUpdatedAt}
        mvpChrome={mvpChrome}
        quickActions={quickActions}
        quickActionsTrailing={quickActionsTrailing}
        inlineEditable={inlineEditable}
      />
    )
  }
  return <LegacyAccountCard account={account} embedded={embedded} layout={layout} />
}
