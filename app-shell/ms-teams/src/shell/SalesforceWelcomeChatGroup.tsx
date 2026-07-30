import salesforceLogo from '../assets/salesforce/salesforce-logo.png'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import teamsIconColor from '../assets/teams-icon-color.png'
import {
  formatSalesforceChatTimestamp,
  type SalesforceWelcomeNotification,
} from './notificationPrototype'

type Props = {
  notification: SalesforceWelcomeNotification
  /**
   * Click on the primary CTA button.  Hosts read
   * `notification.welcomeKind` to dispatch the right action
   * (install → open Salesforce Go in a new tab, loginPrompt →
   * open the Salesforce Login modal, loginComplete → no-op /
   * scroll-to-Agentforce).
   */
  onCtaClick?: (notification: SalesforceWelcomeNotification) => void
  /**
   * Click on the secondary "ghost" CTA button.  Only rendered
   * when `notification.welcome.secondaryCtaLabel` is set.
   */
  onSecondaryCtaClick?: (notification: SalesforceWelcomeNotification) => void
  /**
   * When `true`, both CTA buttons render disabled — keeps the
   * bubble visible (so the conversation history reads as
   * "we've already asked you this") but prevents replay of
   * the action.  Used by the End User Setup flow to lock the
   * `loginPrompt` bubble's "Log in to Salesforce" button
   * once the sibling `loginComplete` "You're all set!" bubble
   * has landed in the stream.
   */
  ctaDisabled?: boolean
}

/**
 * Salesforce "Welcome" chat group — post-install bot message
 * rendered both in the Activity feed and the Salesforce app's
 * Chat tab.  Visually mirrors the Tableau-Next install card
 * (Figma reference: attached screenshot from `2026-05-21`): a
 * Salesforce-cloud avatar to the left of a light-gray bubble
 * carrying a small Salesforce ↔ Teams glyph row, a bold
 * headline, a paragraph of body copy, and a brand-purple CTA
 * button.
 *
 * Layout matches {@link SalesforceChatMessageGroup} so a stack
 * of Salesforce alerts + welcome reads as one coherent
 * conversation, with the timestamp pinned above each group.
 */
export function SalesforceWelcomeChatGroup({
  notification,
  onCtaClick,
  onSecondaryCtaClick,
  ctaDisabled,
}: Props) {
  const { welcome, createdAt, welcomeKind } = notification
  /*
   * Buttons row is rendered when either CTA label is set.  The
   * `loginComplete` "You're all set!" bubble now ships with
   * neither label so the bubble reads as a static confirmation
   * message (no actions) — without this gate the renderer
   * would emit an empty button row with awkward spacing.
   */
  const hasAnyCta = Boolean(welcome.ctaLabel || welcome.secondaryCtaLabel)

  /*
   * Glyph row above the headline only makes sense for the
   * `install` bubble — it's the "Salesforce connecting to
   * Microsoft Teams" visual cue that introduces the integration.
   * The `loginPrompt` + `loginComplete` follow-ups read as
   * conversational bot replies, so the headline leads directly
   * (no glyph row above it).
   */
  const showGlyphRow = welcomeKind === 'install'

  /*
   * `whitespace-pre-line` so factory copy can use `\n\n` to
   * break the "You're all set!" body into a paragraph + a
   * separate "Need a hand?" follow-up line that matches the
   * Tableau-Next screenshot's layout.
   */
  return (
    <div className="w-full max-w-[720px]">
      <p className="mb-3 text-sm leading-5 text-[#797775]">
        {formatSalesforceChatTimestamp(createdAt)}
      </p>
      <div className="flex min-w-0 gap-2">
        {/* Salesforce app speaker avatar — full-bleed SF Connector
            tile.  Earlier this slot wrapped a small cloud icon in
            a white square with a gray border; the wrapper has
            been stripped so the canonical app-icon asset reads
            as the avatar itself, matching every other Salesforce
            app surface (install modal hero, Apps catalogue,
            notification rail, MVP alert header, channel rail).
            Stays consistent across all three welcome variants so
            the bubble reads as one ongoing thread from
            "Salesforce". */}
        <img
          src={sfConnectorAppIcon}
          alt=""
          aria-hidden
          draggable={false}
          className="mt-0.5 size-8 shrink-0 select-none object-contain"
        />

        <div className="min-w-0 flex-1">
          <div className="rounded-lg bg-[#f5f5f5] px-4 py-3.5">
            {showGlyphRow ? (
              /*
                Left side uses the canonical Salesforce cloud lockup
                PNG (same `salesforce-logo` asset the
                {@link SalesforceAppStage} header renders) so the
                brand mark is consistent with the app surface the
                user is about to land on.  Right side uses the
                full-color Microsoft Teams icon asset
                (`teams-icon-color`) to match the official Teams
                brand mark.  Row sits at ~22-24px so it comfortably
                caps the headline below.
              */
              <div className="flex items-center gap-2.5" aria-hidden>
                <img
                  src={salesforceLogo}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="h-[22px] w-auto shrink-0 select-none object-contain"
                />
                <SwapArrowsGlyph />
                <img
                  src={teamsIconColor}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="h-[22px] w-auto shrink-0 select-none object-contain"
                />
              </div>
            ) : null}

            <p
              className={`${showGlyphRow ? 'mt-3' : ''} text-sm font-bold leading-5 text-[#242424]`}
            >
              {welcome.headline}
            </p>
            <p className="mt-1 whitespace-pre-line text-sm font-normal leading-5 text-[#242424]">
              {welcome.body}
            </p>

            {hasAnyCta ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {welcome.ctaLabel ? (
                  <button
                    type="button"
                    onClick={() => onCtaClick?.(notification)}
                    disabled={ctaDisabled}
                    className="inline-flex items-center justify-center gap-1.5 rounded bg-[#4548a5] px-4 py-1.5 text-[13px] font-semibold leading-5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors hover:bg-[#3b3e8f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4548a5] disabled:cursor-default disabled:opacity-60 disabled:hover:bg-[#4548a5]"
                  >
                    <span>{welcome.ctaLabel}</span>
                    {/*
                      Trailing chevron — appears only on the install
                      CTA ("Proceed to User Setup") so the row reads as
                      a forward-progression hand-off into the next
                      step.  loginPrompt / loginComplete bubbles use a
                      static button without the chevron.
                    */}
                    {welcomeKind === 'install' ? (
                      <svg
                        viewBox="0 0 16 16"
                        className="size-3.5 shrink-0"
                        fill="none"
                        aria-hidden
                      >
                        <path
                          d="m6 3 5 5-5 5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                  </button>
                ) : null}
                {welcome.secondaryCtaLabel ? (
                  <button
                    type="button"
                    onClick={() => onSecondaryCtaClick?.(notification)}
                    disabled={ctaDisabled}
                    className="inline-flex items-center justify-center rounded border border-[#c9c9c9] bg-white px-4 py-1.5 text-[13px] font-semibold leading-5 text-[#242424] shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand disabled:cursor-default disabled:opacity-60 disabled:hover:bg-white"
                  >
                    {welcome.secondaryCtaLabel}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

function SwapArrowsGlyph() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-4 shrink-0 text-[#605e5c]"
      fill="none"
      aria-hidden
    >
      <path
        d="M3.5 7h11l-2.5-2.5M16.5 13h-11l2.5 2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
