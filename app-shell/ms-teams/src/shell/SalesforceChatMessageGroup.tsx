import { formatSalesforceChatTimestamp, type TableauNotification } from './notificationPrototype'
import { TableauSalesforceAdaptiveCard, type SalesforceCardActionId } from './TableauSalesforceAdaptiveCard'

type Props = {
  notification: TableauNotification
  onCardAction?: (id: SalesforceCardActionId, notifId: string) => void
}

/** Chat message from Salesforce + Tableau adaptive card — Figma 2831:80902. */
export function SalesforceChatMessageGroup({ notification, onCardAction }: Props) {
  const { chatBubble, tableauCard, createdAt, id } = notification

  return (
    <div className="w-full max-w-[720px]" data-node-id="2831:80902">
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
          <TableauSalesforceAdaptiveCard
            payload={tableauCard}
            onAction={(a) => onCardAction?.(a, id)}
          />
        </div>
      </div>
    </div>
  )
}

/** Shown while Tableau alert is unfurling (matches message chrome, skeleton card). */
export function SalesforceChatDeliverySkeleton({ stampAt }: { stampAt: number }) {
  return (
    <div className="w-full max-w-[720px]">
      <p className="mb-3 text-sm leading-5 text-[#797775]">{formatSalesforceChatTimestamp(stampAt)}</p>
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
            <div className="h-4 max-w-md animate-pulse rounded bg-[#e0e0e0] sm:w-[85%]" />
            <div className="mt-2 h-4 max-w-sm animate-pulse rounded bg-[#ececec] sm:w-[60%]" />
          </div>
          <TableauSalesforceAdaptiveCard
            payload={{
              cardTitle: '',
              cardSubtitle: '',
              kpiValue: '',
              statusBadge: '',
              statusVariant: 'on-track',
              goalPercent: '',
              goalSuffix: '',
              timeRangeLabel: '',
              timeRangeValue: '',
              suggestedQuestion: '',
            }}
            loading
          />
        </div>
      </div>
    </div>
  )
}
