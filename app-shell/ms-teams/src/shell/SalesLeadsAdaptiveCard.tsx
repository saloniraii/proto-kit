import leadIconUrl from '../assets/salesforce/lead.png'
import { RecordCardDivider } from './RecordCardField'
import { HeaderMoreMenu, RecordGlyphAvatar } from './SalesforceLeadUnfurlCard'
import type { SalesListLead } from './salesforceSalesData'
import { useTeamsTypography } from './teamsTypography'

type Props = {
  leads: SalesListLead[]
  /** Click handler — invoked with the row's lead so the host can open the right-rail panel. */
  onSelectLead: (lead: SalesListLead) => void
}

/**
 * "N new Leads" adaptive card surfaced inside the Activity feed when
 * Sales Cloud delivers a fresh batch of leads. Visually mirrors
 * {@link SalesforceLeadUnfurlCard} (adaptive variant) — rounded white
 * card with a subtle drop shadow, Lead-icon avatar header, kebab
 * overflow, full-bleed divider, then a body that's a table of leads.
 *
 * Each row is rendered as a real `<button>` so it can be activated by
 * mouse, touch, or keyboard. Clicking a row invokes `onSelectLead` so
 * the host can open the right-rail Salesforce Lead detail panel — the
 * same panel opened by chat-side adaptive Lead unfurls and by rows in
 * the Salesforce → Sales tab listview. The card has no footer (per
 * design) so the table is the entire body.
 */
export function SalesLeadsAdaptiveCard({ leads, onSelectLead }: Props) {
  const typography = useTeamsTypography()
  const count = leads.length
  const title = `${count} new ${count === 1 ? 'Lead' : 'Leads'} for you`
  /*
   * The kebab targets a generic "My Leads" view in Salesforce — the
   * rows themselves are the deep-link affordance, so the header
   * overflow points at the listview rather than any individual lead.
   */
  const overviewUrl = 'https://salesforce.com/lightning/o/Lead/list'

  return (
    <article
      className="w-full max-w-[600px] rounded-md border border-[#d1d1d1] bg-white text-teams-text-primary shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]"
      aria-label="New leads adaptive card"
    >
      <header className="flex items-center gap-3 px-6 py-4">
        <RecordGlyphAvatar src={leadIconUrl} size={40} />
        <div className="min-w-0 flex-1">
          <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
            {title}
          </h3>
          <p className="truncate text-[13px] leading-4 text-teams-text-secondary">
            Sales Cloud · Owned by Geeta Joshi
          </p>
        </div>
        <HeaderMoreMenu name={title} url={overviewUrl} disableClone />
      </header>

      <RecordCardDivider inset={false} />

      <div className="px-3 py-3">
        <div role="table" aria-label="New leads" className="text-[13px] leading-5 text-teams-text-primary">
          <div
            role="row"
            className="grid grid-cols-[1.6fr_1.4fr_1.2fr_auto] items-center gap-2 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-teams-text-secondary"
          >
            <span role="columnheader">Name</span>
            <span role="columnheader" className="hidden sm:block">Title</span>
            <span role="columnheader" className="hidden md:block">Company</span>
            <span role="columnheader" className="text-right">Added</span>
          </div>
          <ul role="rowgroup" className="space-y-0.5">
            {leads.map((lead) => (
              <li key={lead.id} role="row">
                <button
                  type="button"
                  onClick={() => onSelectLead(lead)}
                  className="grid w-full grid-cols-[1.6fr_1.4fr_1.2fr_auto] items-center gap-2 rounded-md px-3 py-2 text-left transition-colors hover:bg-[#f3f3f8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
                  aria-label={`Open Lead details for ${lead.name}`}
                >
                  <span role="cell" className="flex min-w-0 items-center gap-2">
                    <img
                      src={leadIconUrl}
                      alt=""
                      aria-hidden
                      className="size-5 shrink-0 select-none"
                      draggable={false}
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold text-teams-text-primary">{lead.name}</span>
                      <span className="truncate text-[11px] text-teams-text-secondary sm:hidden">
                        {lead.title}
                      </span>
                    </span>
                  </span>
                  <span role="cell" className="hidden min-w-0 truncate text-teams-text-primary sm:block">
                    {lead.title}
                  </span>
                  <span role="cell" className="hidden min-w-0 truncate text-teams-text-primary md:block">
                    {lead.company}
                  </span>
                  <span
                    role="cell"
                    className="flex shrink-0 items-center justify-end gap-2 text-right text-teams-text-secondary"
                  >
                    <span className="hidden text-xs sm:inline">{lead.addedAt ?? 'Today'}</span>
                    <svg
                      viewBox="0 0 12 12"
                      className="size-3 text-teams-text-secondary"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="m4.5 3 3 3-3 3"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}
