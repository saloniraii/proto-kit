import type { ReactNode } from 'react'

/**
 * Divider used between sections of a record adaptive card.
 *
 * - `inset` (default) — matches the horizontal padding of the surrounding
 *   sections so the line sits inside the section gutters. Used between
 *   sub-sections of the body (e.g. between the collapsed and expanded
 *   field groups).
 * - `inset={false}` — full-bleed line that runs from card edge to card
 *   edge. Used to clearly delineate header / body / footer regions.
 */
export function RecordCardDivider({
  embedded,
  inset = true,
}: {
  embedded?: boolean
  inset?: boolean
}) {
  const margin = inset ? (embedded ? 'mx-3' : 'mx-4 sm:mx-6') : ''
  return <div className={`h-px bg-teams-border-subtle ${margin}`.trim()} aria-hidden />
}

/**
 * Inline hyperlink used inside record card field values and titles. Keeps
 * the Teams-accent color, subtle underline, and link affordance consistent
 * across the four record cards.
 *
 * Click is a no-op (preventDefault) — these are demo cards inside a
 * prototype and the Salesforce URLs would otherwise 404. The href is
 * still set so the link looks/copies right and screen readers announce
 * it as a link.
 */
export function RecordCardLink({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <a
      href={href}
      onClick={(e) => e.preventDefault()}
      className={`text-teams-accent underline decoration-teams-accent/40 underline-offset-2 hover:opacity-90 ${className ?? ''}`}
    >
      {children}
    </a>
  )
}

/**
 * One field row inside a Salesforce record adaptive card.
 *
 * - `value` is an optional string. When falsy, the field is hidden so
 *   `<RecordCardFields>` can take a fixed array of fields and let
 *   omitted ones drop out without `null` short-circuits at the call site.
 * - `valueNode` lets a caller render rich content (links, pills) instead
 *   of a plain string.
 * - `wide` makes the field span both columns in `stacked` layout
 *   (used for long values like a billing/mailing address).
 */
export type RecordCardFieldDef = {
  label: string
  value?: string
  valueNode?: ReactNode
  wide?: boolean
}

type Props = {
  fields: RecordCardFieldDef[]
  /**
   * Field display layout.
   *
   * - `stacked` → 2-column grid where each cell stacks `LABEL` (uppercase
   *   caption) over the value. This matches the Salesforce Lightning
   *   record-detail conventions (Figma 59368:170982).
   * - `factset` → Microsoft Teams Adaptive Card `FactSet` rendering:
   *   single column of inline rows, label left-aligned in a fixed
   *   column on the left, value left-aligned in a flexible column on
   *   the right. Tokens align to Fluent UI v9 + the Teams Adaptive Card
   *   host config (`title.weight: bolder`, `title.maxWidth: 150`,
   *   `spacing: 10`).
   *
   * See the `<RecordCardFields>` JSDoc for the exact token values used.
   */
  layout: 'stacked' | 'factset'
  className?: string
}

/**
 * Shared field-row group for the four Salesforce record adaptive cards
 * (Lead, Account, Contact, Opportunity).
 *
 * The `factset` layout follows the Microsoft Teams Adaptive Card host
 * config for `FactSet`:
 *
 * ```jsonc
 * // teams-host-config.json (excerpt)
 * "factSet": {
 *   "title": {
 *     "weight": "bolder",   // Fluent fontWeightSemibold (600)
 *     "wrap": true,
 *     "maxWidth": 150       // px — title column upper bound
 *   },
 *   "value": { "weight": "default", "wrap": true },  // Fluent fontWeightRegular (400)
 *   "spacing": 10           // px — row gap
 * }
 * ```
 *
 * Fluent UI v9 token mapping used here:
 *
 * - `colorNeutralForeground1` (`#242424`) — value text
 * - `colorNeutralForeground2` (`#424242`) — label text (subtle bolder)
 * - `fontSizeBase300` (`14px`), `lineHeightBase300` (`20px`) — both
 * - `fontWeightSemibold` (`600`) — label
 * - `fontWeightRegular` (`400`) — value
 * - `spacingHorizontalM` (`12px`) — column gap between label and value
 * - `spacingVerticalSNudge` / `spacingVerticalS` (`10px`) — row gap
 *
 * Title column is `minmax(100px, 150px)` (matches the host config
 * `title.maxWidth: 150` with a sensible floor for narrow embedded
 * "mine" message bubbles).
 *
 * Label alignment: labels are **left-aligned** to match the modern
 * Microsoft Teams web/desktop client (Fluent v9). The legacy
 * AdaptiveCards.js reference renderer used by adaptivecards.io
 * right-aligns FactSet titles, but new Teams overrides this with
 * left alignment per Fluent UI conventions (left-aligned tabular
 * data is the dominant pattern across Teams, Outlook, and Loop).
 */
export function RecordCardFields({ fields, layout, className }: Props) {
  const visible = fields.filter((f) => f.value || f.valueNode)
  if (visible.length === 0) return null

  if (layout === 'factset') {
    return (
      <dl
        className={`flex w-full min-w-0 flex-col gap-[10px] ${className ?? ''}`}
        data-card-layout="factset"
      >
        {visible.map((f) => (
          <div
            key={f.label}
            className="grid w-full min-w-0 grid-cols-[minmax(100px,150px)_minmax(0,1fr)] items-baseline gap-x-3"
          >
            <dt className="text-left text-[14px] font-semibold leading-[20px] text-[#424242]">
              {f.label}
            </dt>
            <dd
              className="min-w-0 text-left text-[14px] leading-[20px] text-[#242424]"
              style={{ wordBreak: 'break-word' }}
            >
              {f.valueNode ?? f.value}
            </dd>
          </div>
        ))}
      </dl>
    )
  }

  return (
    <div className={`grid grid-cols-2 gap-3 ${className ?? ''}`} data-card-layout="stacked">
      {visible.map((f) => (
        <div
          key={f.label}
          className={`flex flex-col gap-0.5 ${f.wide ? 'col-span-2' : ''}`}
        >
          <span className="text-[11px] font-medium uppercase tracking-wide text-teams-text-secondary">
            {f.label}
          </span>
          <span className="text-sm text-teams-text-primary">{f.valueNode ?? f.value}</span>
        </div>
      ))}
    </div>
  )
}
