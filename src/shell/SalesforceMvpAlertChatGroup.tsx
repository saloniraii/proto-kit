import { Open16Regular } from '@fluentui/react-icons'

import salesforceCloud from '../assets/salesforce/sf-icon.png'
import type { SalesforceMvpAlertNotification } from './notificationPrototype'

type Props = {
  notification: SalesforceMvpAlertNotification
  /**
   * Click on the "Open in Salesforce" CTA. Hosts typically mark
   * the notification as read on both surfaces and route the user
   * to Salesforce (the prototype itself doesn't deep-link out).
   */
  onCtaClick?: (notifId: string) => void
}

/**
 * MVP Salesforce notification card — pixel-port of the reference
 * screenshot.  Three-section layout:
 *
 *   ┌──────────────────────────────────────────────┐
 *   │ salesforce  [headline]                 time  │ gray header
 *   ├──────────────────────────────────────────────┤
 *   │ You have been assigned the new <entity>!     │
 *   │ {detail paragraph}                           │ white body
 *   │ [ Open in Salesforce ↗ ]                     │
 *   ├──────────────────────────────────────────────┤
 *   │ Data provided by Salesforce                  │ gray footer
 *   └──────────────────────────────────────────────┘
 *
 * Header avatar is the solid-blue Salesforce cloud glyph
 * (`sf-icon.png` — single-color fill on transparent, no
 * gradient + no wordmark), height-constrained so the glyph
 * sits on the same baseline as the headline copy.  Brand
 * attribution lives on the headline row (which always reads
 * "<Entity> has been assigned to you" alongside a "salesforce"
 * source label in the rail chip) and in the footer row ("Data
 * provided by Salesforce"); pairing those with a single-color
 * cloud reads cleaner than the previous multi-color gradient
 * lockup and renders correctly at 20px height where the
 * lockup's wordmark previously turned to mush.  Earlier
 * iterations rendered the entity as a blue hyperlink in the
 * body and the "Open in Salesforce" CTA as a small text-link
 * in the footer — both were retired in favour of a single
 * brand-purple primary CTA button anchored at the bottom of the
 * body (so the user has one obvious next-action affordance, not
 * two competing links).  Footer is now attribution-only.
 *
 * Rendered in two places:
 *   1. Activity → Salesforce Notifications sub-tab
 *      ({@link ActivityStage})
 *   2. Salesforce app → MVP-mode Notifications tab
 *      ({@link SalesforceAppStage})
 */
export function SalesforceMvpAlertChatGroup({ notification, onCtaClick }: Props) {
  const { alert, createdAt, id } = notification
  const timeLabel = new Date(createdAt).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <div className="w-full max-w-[820px]">
      <div className="overflow-hidden rounded-xl border border-[#e1dfdd] bg-white shadow-[0_2px_4px_rgb(0_0_0/0.06)]">
        {/* ── Header ───────────────────────────────────────────── */}
        <div className="flex items-center gap-3 border-b border-[#edebe9] bg-[#f5f5f5] px-5 py-3">
          {/*
            Solid-blue Salesforce cloud glyph (`sf-icon.png`) —
            single-color cloud silhouette sized by height
            (`h-5`) with `w-auto` so the native ~4:3 aspect
            ratio is preserved without stretching.  Sits on the
            same baseline as the headline copy.  Replaced the
            earlier `salesforce-logo.png` brand lockup
            (gradient cloud + white wordmark) because the
            wordmark turned to mush at 20px height and the
            two-tone gradient read as noisy against the
            #F5F5F5 card-header band; the solid blue cloud
            reads cleanly at every render size and parses
            instantly as a Salesforce-source notification.
          */}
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

        {/* ── Body ─────────────────────────────────────────────── */
        /* Horizontal padding matches the header's `px-5` so the
           body copy's left edge lines up with the brand-lockup's
           left edge. */ }
        <div className="space-y-4 bg-white px-5 py-5">
          {/*
            Entity name (e.g. "Omega, Inc. Lead") renders as plain
            text — the old in-body hyperlink + the old footer
            "Open in Salesforce" text-link both competed with the
            primary CTA button below.  Concatenating the three
            `intro*` segments inline preserves the source copy
            exactly while flattening to a single sentence.
          */}
          <p className="text-[14px] leading-5 text-[#242424]">
            {alert.introBefore}
            {alert.introLink}
            {alert.introAfter}
          </p>
          <p className="text-[14px] leading-5 text-[#242424]">
            {alert.detail}
          </p>
          {/*
            Primary "Open in Salesforce" CTA — brand-purple
            (`bg-teams-brand`) inline-flex button with the Fluent
            `Open16Regular` external-link glyph to the right of
            the label.  Replaces the prior small text-link in the
            card footer so the action becomes a single, visually
            prominent affordance instead of two competing links.
            Anchored to the bottom of the body so the CTA reads
            as the conclusion of the alert narrative ("here's the
            news → here's what you can do").
          */}
          <button
            type="button"
            onClick={() => onCtaClick?.(id)}
            className="inline-flex items-center gap-1.5 rounded-md bg-teams-brand px-3 py-1.5 text-[13px] font-semibold leading-5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.08)] outline-none transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <span>{alert.ctaLabel}</span>
            <Open16Regular className="shrink-0" aria-hidden />
          </button>
        </div>

        {/* ── Footer ───────────────────────────────────────────── */
        /* Attribution-only now that the "Open in Salesforce" CTA
           has migrated into the body as a primary button.  Single
           left-aligned span; the prior `justify-between` two-up
           layout collapses to a plain `flex items-center` row. */ }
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
