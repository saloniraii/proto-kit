import { formatSalesforceChatTimestamp, type SalesLeadsNotification } from './notificationPrototype'
import { SalesLeadsAdaptiveCard } from './SalesLeadsAdaptiveCard'
import type { SalesListLead } from './salesforceSalesData'

type Props = {
  notification: SalesLeadsNotification
  /** Click handler for an individual lead row (opens the right-rail Lead panel). */
  onSelectLead: (lead: SalesListLead) => void
}

/**
 * Activity-feed message group for the "you have N new Leads" alert.
 * Mirrors {@link SalesforceChatMessageGroup}'s chrome (Salesforce
 * cloud avatar, gray bubble headline, then the adaptive card) but
 * swaps the Tableau KPI card for {@link SalesLeadsAdaptiveCard}.
 */
export function SalesLeadsChatMessageGroup({ notification, onSelectLead }: Props) {
  const { chatBubble, leads, createdAt } = notification

  return (
    <div className="w-full max-w-[720px]">
      <p className="mb-3 text-sm leading-5 text-[#797775]">{formatSalesforceChatTimestamp(createdAt)}</p>
      <div className="flex min-w-0 gap-2">
        <div className="mt-0.5 shrink-0">
          <div className="flex size-8 items-center justify-center rounded-lg border border-[#c9c9c9] bg-white">
            <svg className="size-[18px] text-[#0176d3]" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M4.5 9.75a6 6 0 0 1 11.573-2.226 3.75 3.75 0 0 1 4.133 4.995A3.75 3.75 0 0 1 18 19.5H6.75a5.25 5.25 0 0 1-2.23-10.004 6.072 6.072 0 0 1-.02-.496Z"
              />
            </svg>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="rounded-lg bg-[#f5f5f5] px-3 py-2.5 sm:px-4">
            <p className="text-sm font-bold leading-5 text-[#242424]">{chatBubble.headline}</p>
            <p className="mt-1 text-sm font-normal leading-5 text-[#242424]">{chatBubble.body}</p>
          </div>
          <SalesLeadsAdaptiveCard leads={leads} onSelectLead={onSelectLead} />
        </div>
      </div>
    </div>
  )
}
