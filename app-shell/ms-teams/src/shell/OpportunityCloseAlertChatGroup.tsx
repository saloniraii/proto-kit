import salesforceCloud from '../assets/salesforce/sf-icon.png'
import type { SalesforceOpportunityCard } from './chatTypes'
import type { OpportunityCloseAlertNotification } from './notificationPrototype'
import { SalesforceOpportunityUnfurlCard } from './SalesforceOpportunityUnfurlCard'

type Props = {
  notification: OpportunityCloseAlertNotification
  /**
   * Click on the embedded Opportunity record-summary card.  Hosts
   * typically open the right-rail
   * {@link SalesforceOpportunityDetailPanel} so the seller can
   * confirm the close date or make any other edits inside the
   * panel's full field set + sticky-footer "Confirm changes"
   * flow.  Replaces the prior inline close-date editor +
   * "Open in Salesforce" CTA — the side panel is now the single
   * canonical edit surface for the deal.
   *
   * Mutually exclusive with {@link inlineEditable} — when the host
   * opts into inline editing on the card itself, drop this prop so
   * the whole-card click target is stripped.
   */
  onOpenOpportunity?: (opportunity: SalesforceOpportunityCard) => void
  /**
   * Activates the Jun 22 "edit on the card" pattern for every
   * left-nav surface OUTSIDE the Salesforce app (Activity / Chat /
   * Copilot, on every variant except `productdesign + mvp`).  When
   * `true` each editable field on the embedded record-summary card
   * becomes click-to-edit using the side-panel `FieldRow`
   * affordance, and the whole-card click-through-to-side-panel is
   * intentionally dropped so the seller can't accidentally race
   * the per-field editor.
   */
  inlineEditable?: boolean
  /**
   * Paired with {@link inlineEditable} — fires whenever the user
   * commits a per-field edit on the embedded card.  Hosts hook
   * this into the same override map the side panel's edit
   * firehose feeds (see {@link ActivityStage}'s
   * `opportunityOverrides`) so the alert + the panel both render
   * from a single effective record without a separate refresh.
   */
  onLiveEdit?: (patch: Record<string, string>) => void
}

/**
 * Activity-bell card surfaced as Scene 1 of the Accenture-only
 * "Julie Sweet's Sweet Day" walkthrough — Agentforce is calling
 * out that an Opportunity is forecast to close this week so the
 * seller can either confirm the close date is accurate or push
 * it out before the forecast snapshots.
 *
 * Chrome lifts the {@link SalesforceMvpAlertChatGroup} reference
 * (gray header → white body → gray attribution footer); the body
 * carries a paragraph of context plus a click-through record
 * summary rendered by the standard
 * {@link SalesforceOpportunityUnfurlCard} (adaptive, embedded
 * layout — same chrome the chat-side unfurls use so the record
 * surface stays consistent across notification + chat).
 *
 * Clicking the embedded card opens the right-rail Opportunity
 * detail panel via {@link Props.onOpenOpportunity} where the
 * seller does any actual editing (close date confirm, stage
 * change, etc.).  The Jun 22 redesign removed the in-card
 * inline close-date editor + "Log a task" / "Open in Salesforce"
 * CTAs — the panel's existing affordances are the single
 * canonical edit surface for the deal now, so the activity card
 * stays glanceable and the heavy lift happens inside the
 * panel's sticky-footer "Confirm changes" flow.
 */
export function OpportunityCloseAlertChatGroup({
  notification,
  onOpenOpportunity,
  inlineEditable,
  onLiveEdit,
}: Props) {
  const { alert, opportunity, createdAt } = notification
  const timeLabel = new Date(createdAt).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
  /*
   * Derive the "<Name> is forecast to close on <Date>." detail
   * string from the live opportunity payload rather than the
   * frozen `alert.detail` snapshot baked at notification-creation
   * time.  The host (`ActivityStage`) already merges per-record
   * inline-edit overrides onto the notification's opportunity
   * before passing it down here, so this derived string picks up
   * Close Date / name changes the moment the seller commits an
   * inline edit on the embedded card — the activity-card detail
   * line and the embedded card's Close Date field now read from a
   * single source of truth (Jun 22 design call).  Falls back to
   * the original `alert.detail` for any other notification shape
   * that doesn't include both `name` + `closeDate`.
   */
  const detailText: string =
    opportunity.name && opportunity.closeDate
      ? `${opportunity.name} is forecast to close on ${opportunity.closeDate}.`
      : alert.detail

  return (
    <div className="w-full max-w-[820px]">
      <div className="overflow-hidden rounded-xl border border-[#e1dfdd] bg-white shadow-[0_2px_4px_rgb(0_0_0/0.06)]">
        <div className="flex items-center gap-3 border-b border-[#edebe9] bg-[#f5f5f5] px-5 py-3">
          <img
            src={salesforceCloud}
            alt=""
            aria-hidden
            draggable={false}
            className="h-5 w-auto shrink-0 select-none object-contain"
          />
          <h3 className="min-w-0 flex-1 truncate text-[15px] font-bold leading-5 text-[#242424]">
            {alert.headline}
          </h3>
          <span className="shrink-0 text-[12px] leading-4 text-[#605e5c]">
            {timeLabel}
          </span>
        </div>

        <div className="space-y-4 bg-white px-5 py-5">
          <p className="text-[14px] leading-5 text-[#242424]">{detailText}</p>

          {/*
            Embedded Opportunity record summary — uses the same
            {@link SalesforceOpportunityUnfurlCard} `adaptive`
            chrome the chat-side unfurls use so the seller sees a
            consistent record surface across notification +
            chat.  `embedded` tightens the padding + border for
            the narrower Activity-card host; `onOpenDetail`
            wires the whole-card click into the parent's
            opportunity-side-panel callback so any edits happen
            inside the panel's standard "Confirm changes"
            flow.
          */}
          <SalesforceOpportunityUnfurlCard
            opportunity={opportunity}
            layout="adaptive"
            embedded
            /*
             * When the host opts into inline editing the card's
             * click-target is stripped (see
             * `AdaptiveOpportunityCard.isClickable`).  Skip the
             * `onOpenDetail` wiring entirely so the side panel
             * isn't reachable from the click target either — the
             * card itself is the edit surface in that scope.
             */
            onOpenDetail={
              inlineEditable
                ? undefined
                : onOpenOpportunity
                  ? () => onOpenOpportunity(opportunity)
                  : undefined
            }
            inlineEditable={inlineEditable}
            onLiveEdit={onLiveEdit}
          />
        </div>

        <div className="flex items-center border-t border-[#edebe9] bg-[#f5f5f5] px-5 py-3">
          <span className="text-[12px] leading-4 text-[#605e5c]">
            Data provided by{' '}
            <span className="font-semibold text-[#242424]">Salesforce</span>
          </span>
        </div>
      </div>
    </div>
  )
}
