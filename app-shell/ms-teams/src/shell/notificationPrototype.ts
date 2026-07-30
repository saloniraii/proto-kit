import type { SalesforceOpportunityCard } from './chatTypes'
import type { SalesListLead } from './salesforceSalesData'

export type NotificationSurface = 'activity' | 'salesforce' | 'chat'
export type StatusVariant = 'off-track' | 'at-risk' | 'on-track'

/** Adaptive card body — Figma 2831:80902 (Salesforce chat). */
export type TableauSalesforceCardPayload = {
  cardTitle: string
  cardSubtitle: string
  kpiValue: string
  statusBadge: string
  statusVariant: StatusVariant
  goalPercent: string
  goalSuffix: string
  timeRangeLabel: string
  timeRangeValue: string
  suggestedQuestion: string
}

export type TableauNotification = {
  /**
   * Discriminator — `'tableau'` denotes a Tableau Next KPI alert
   * unfurl. Set explicitly so the union {@link AppNotification} can
   * distinguish the two demo alert flavors at type level.
   */
  kind: 'tableau'
  id: string
  createdAt: number
  sourceLabel: string
  snippet: string
  surfaces: NotificationSurface[]
  read: { activity: boolean; salesforce: boolean }
  /** Salesforce chat bubble above the card (Figma 2831:80902). */
  chatBubble: { headline: string; body: string }
  tableauCard: TableauSalesforceCardPayload
}

/**
 * Sales-Cloud "you have N new leads" alert. Shares the activity-feed
 * chrome with {@link TableauNotification} but renders a leads table
 * adaptive card instead of the Tableau KPI card, and seeds the
 * Salesforce → Sales tab with a matching banner + new-leads stripe at
 * the top of the listview.
 */
export type SalesLeadsNotification = {
  kind: 'salesLeads'
  id: string
  createdAt: number
  sourceLabel: string
  snippet: string
  surfaces: NotificationSurface[]
  read: { activity: boolean; salesforce: boolean }
  chatBubble: { headline: string; body: string }
  /** Leads to render in the adaptive card body — clicking a row opens the Lead detail panel. */
  leads: SalesListLead[]
}

/**
 * Salesforce app "Welcome" message posted by the Salesforce bot
 * the moment the user finishes the Admin Setup → Teams install
 * flow (clicks **Open** on the success view of {@link
 * TeamsAppInstallModal}).
 *
 * Surfaces are always `['activity', 'salesforce']` — Activity gets
 * the message in its feed (rendered by {@link
 * SalesforceWelcomeChatGroup}), and Salesforce's app gains a one-
 * shot Chat tab where the same group renders as a stand-alone
 * conversation.  No chat / Omega delivery — Teams personal-app
 * bot messages are scoped to the app surface, not the user's
 * 1:1 chat list.
 */
/**
 * Discriminator for the Salesforce "welcome / setup" chat-bubble
 * progression rendered inside the Salesforce app's Chat tab.  The
 * three kinds form a 3-step setup story:
 *
 *   1. `install`        — fires when the Salesforce app is added in
 *                         Teams (post-install welcome card with the
 *                         "Finish setup in Salesforce" CTA).
 *   2. `loginPrompt`    — appended by the "Timelapse • Setup in Go
 *                         Complete" demo button; reads as "Welcome
 *                         to Salesforce — log in to finish setup",
 *                         CTA is "Log in to Salesforce".
 *   3. `loginComplete`  — appended after the SalesforceLoginModal
 *                         completes; reads as "You're all set!"
 *                         with a CTA pair ("Ask Agentforce" /
 *                         "Manage notifications").
 *
 * All three render through {@link SalesforceWelcomeChatGroup},
 * which picks the right glyph row / CTA layout based on the
 * kind.  The discriminator also lets the host route a single
 * `onCtaClick(notif)` callback to the right downstream action
 * (open Figma / open login modal / no-op) without a parallel
 * callback per bubble.
 */
export type SalesforceWelcomeKind = 'install' | 'loginPrompt' | 'loginComplete'

export type SalesforceWelcomeNotification = {
  kind: 'salesforceWelcome'
  welcomeKind: SalesforceWelcomeKind
  id: string
  createdAt: number
  sourceLabel: string
  snippet: string
  surfaces: NotificationSurface[]
  read: { activity: boolean; salesforce: boolean }
  /** Card body — bold headline + paragraph + optional CTA label(s). */
  welcome: {
    headline: string
    body: string
    /**
     * Optional primary CTA label.  Present on `install`
     * ("Proceed to User Setup") and `loginPrompt`
     * ("Log in to Salesforce").  Omitted on `loginComplete`
     * so the "You're all set!" bubble reads as a static
     * confirmation message without any actions — the welcome
     * thread already carries the prior bubble's CTAs and a
     * trailing static confirmation reads cleanest with no
     * additional buttons to act on.
     */
    ctaLabel?: string
    /**
     * Optional secondary CTA label, rendered as a ghost button to
     * the right of the primary.  Today no welcome variant uses
     * this slot; reserved for future bubbles that need a
     * companion CTA.
     */
    secondaryCtaLabel?: string
  }
}

/**
 * "MVP Salesforce Notification" — a Salesforce alert card piped
 * into both the Activity feed and the Salesforce app's MVP-mode
 * `Notifications` tab.  Matches the reference screenshot's
 * 3-section card design:
 *
 *   ┌─────────────────────────────────────────────┐
 *   │ ☁︎  [headline]                          time │  ← gray header
 *   ├─────────────────────────────────────────────┤
 *   │ {introBefore}{introLink}{introAfter}        │  ← white body
 *   │                                              │
 *   │ {detail}                                    │
 *   ├─────────────────────────────────────────────┤
 *   │ Data provided by Salesforce   {ctaLabel} ↗  │  ← gray footer
 *   └─────────────────────────────────────────────┘
 *
 * Body copy is split so the entity reference (e.g. "Omega, Inc.
 * Lead") can render as a brand-blue inline link without dropping
 * dangerouslySetInnerHTML into the renderer.
 */
export type SalesforceMvpAlertNotification = {
  kind: 'salesforceMvpAlert'
  id: string
  createdAt: number
  sourceLabel: string
  snippet: string
  surfaces: NotificationSurface[]
  read: { activity: boolean; salesforce: boolean }
  /** Card content — 3-section layout (header / body / footer). */
  alert: {
    /** Bold headline rendered in the gray header section. */
    headline: string
    /** Plain text rendered before the blue entity link. */
    introBefore: string
    /** Entity label rendered as an inline brand-blue link. */
    introLink: string
    /** Plain text rendered after the entity link (e.g. "!"). */
    introAfter: string
    /** Secondary body paragraph. */
    detail: string
    /** Footer CTA label (rendered as a blue text-link, not a button). */
    ctaLabel: string
  }
}

/**
 * "Opportunity closing this week" Activity-bell alert — drives
 * Scene 1 of the Accenture-only "Julie Sweet's Sweet Day"
 * walkthrough.  Card chrome lifted from the
 * {@link SalesforceMvpAlertNotification} reference (gray header
 * → white body → gray attribution footer) but the body slot
 * carries:
 *   - A 2-column record-summary grid identifying the
 *     opportunity (name / account / stage / amount / close
 *     date).
 *   - An inline close-date editor pre-seeded with a "+2 weeks"
 *     pushed value, plus a Save affordance that visually
 *     confirms the update (no downstream patch persistence —
 *     this surface stays read-only outside the walkthrough).
 *   - A "Log a task" secondary CTA that opens the shared
 *     {@link NewRecordModal} with the Task object pre-selected.
 *
 * Renderer lives in `OpportunityCloseAlertChatGroup.tsx`.
 */
export type OpportunityCloseAlertNotification = {
  kind: 'opportunityCloseAlert'
  id: string
  createdAt: number
  sourceLabel: string
  snippet: string
  surfaces: NotificationSurface[]
  read: { activity: boolean; salesforce: boolean }
  alert: {
    /** Headline rendered in the gray card header (e.g. "Opportunity closing this week"). */
    headline: string
    /** Short paragraph beneath the header explaining the urgency. */
    detail: string
    /**
     * Pre-formatted "Mmm d, yyyy" date suggested as the
     * deferred close date.  Rendered as the default value of
     * the inline close-date editor — picked once at factory
     * time (current date + 14 days) so the demo doesn't drift
     * across re-renders.
     */
    suggestedNewCloseDate: string
  }
  /** Opportunity featured in the card body — usually the Acme Q4 Expansion fixture. */
  opportunity: SalesforceOpportunityCard
}

/**
 * Decorative Activity-bell feed entry — populates the left rail
 * with a believable mix of Teams notifications so the rail reads
 * like a real inbox (multiple Salesforce alerts, Teams-native
 * apps like Insights / Power Apps / Planner, plus channel/chat
 * activity rows).  Powers the Jun 24 Activity-feed rail rework
 * (see {@link createDemoActivityFeedSeed}).
 *
 * Discriminated by `appKind`:
 *   - `'salesforce'` — square Salesforce connector tile (same
 *                       icon as the existing MVP-alert chip);
 *                       carries the standard `headline` + `body`
 *                       + `time` payload.
 *   - `'app'`        — square colored rounded-tile with a single
 *                       letter glyph (mimics Insights, Power Apps,
 *                       Planner, Loop, Forms, Approvals, etc.).
 *                       `tintClass` is a Tailwind bg + text combo
 *                       so the chrome stays self-contained.
 *   - `'channel'`    — round colored letter avatar mirroring the
 *                       Chat-rail Channels list (`bg-emerald-100
 *                       text-emerald-700`, `bg-orange-100
 *                       text-orange-700`, etc.); carries `actor`
 *                       + `action` so the rail row reads like
 *                       "Megan replied in Engineering".
 *
 * All variants share the same `surfaces: ['activity']` scope —
 * the rows live in the Activity rail only.  No downstream
 * routing / walkthrough wiring; clicking a row jumps the right-
 * pane scroll to the matching context block and triggers a 6 s
 * pale-yellow highlight (see `ActivityStage.tsx`).
 */
/**
 * Single prior message stacked above a {@link
 * FakeActivityNotification}'s main card in the right pane.
 * Used by the Jun 24 thread-history follow-up so each activity
 * notification reads as the latest beat in a believable Teams
 * conversation / Salesforce alert history.
 *
 * The rendering treats the array as chronologically ascending
 * (oldest first, newest last); the notification's own headline
 * + body always render as the final, highlighted bubble in the
 * thread.
 */
export type FakeActivityPriorMessage = {
  /** Display label for the sender of this prior message — actor
   *  name for channel/chat threads, system / app label for app
   *  or Salesforce alert histories. */
  sender: string
  /** Relative time string ("2 h ago", "Yesterday 9:00 AM"); rendered as-is. */
  time: string
  /** Body text rendered in the bubble.  Plain text only — no
   *  inline links or formatting. */
  body: string
  /** Optional single-letter glyph rendered in a round avatar
   *  on the bubble (defaults to the main notification's avatar
   *  when absent — used by channel threads where each prior
   *  speaker has their own avatar circle, while app + Salesforce
   *  threads share the main app/SF tile across every bubble). */
  senderInitial?: string
}

export type FakeActivityNotification = {
  kind: 'fakeActivity'
  id: string
  createdAt: number
  sourceLabel: string
  snippet: string
  surfaces: NotificationSurface[]
  read: { activity: boolean; salesforce: boolean }
  /** Headline rendered as the bold first line of the rail chip + the right-pane card title. */
  headline: string
  /** Body paragraph rendered below the headline in the right-pane card. */
  body: string
  /** Optional 1–3 prior messages rendered above the main bubble
   *  in the right-pane thread.  Omit to keep the card a single-
   *  message reader. */
  priorMessages?: FakeActivityPriorMessage[]
  /** Avatar discriminator + payload — drives both the rail row and the right-pane card icon. */
  avatar:
    | { appKind: 'salesforce' }
    | {
        appKind: 'app'
        /** Display name surfaced in the right-pane card footer (e.g. "Insights", "Power Apps"). */
        appName: string
        /** Single capital letter or short glyph rendered inside the square tile. */
        appLetter: string
        /** Tailwind class string for the tile's bg + text colors (e.g. "bg-blue-100 text-blue-700"). */
        tintClass: string
      }
    | {
        appKind: 'channel'
        /** Channel / team name surfaced in the row subtitle + card footer. */
        channelName: string
        /** Single capital letter rendered inside the round avatar. */
        channelLetter: string
        /** Tailwind class string for the avatar bg + text colors. */
        tintClass: string
        /** Actor name rendered in the right-pane card body (e.g. "Megan Bowen"). */
        actor: string
        /** Action verb phrase (e.g. "replied to your post", "reacted to your message", "mentioned you"). */
        action: string
      }
}

/** Discriminated union of every alert surfaced by the prototype. */
export type AppNotification =
  | TableauNotification
  | SalesLeadsNotification
  | SalesforceWelcomeNotification
  | SalesforceMvpAlertNotification
  | OpportunityCloseAlertNotification
  | FakeActivityNotification

type VariantTemplate = Omit<TableauNotification, 'id' | 'createdAt' | 'read' | 'kind'>

const DEMO_VARIANTS: VariantTemplate[] = [
  {
    sourceLabel: 'Tableau Next',
    snippet: 'Adjusted Net New ARR off track — West Region Q2.',
    surfaces: ['activity', 'salesforce', 'chat'],
    chatBubble: {
      headline: 'Adjusted Net New ARR (Quarter to date, West Region) off track to meet goal.',
      body: 'The current value ($4.1M) is off track to meet goal ($5M)',
    },
    tableauCard: {
      cardTitle: 'Adjusted Net New ARR',
      cardSubtitle: 'Quarter to date, West Region',
      kpiValue: '$4.1M',
      statusBadge: 'Off track',
      statusVariant: 'off-track',
      goalPercent: '82%',
      goalSuffix: ' of goal',
      timeRangeLabel: 'Time Range',
      timeRangeValue: 'Current quarter',
      suggestedQuestion: 'What was Net New ARR last quarter?',
    },
  },
  {
    sourceLabel: 'Tableau Next',
    snippet: 'Pipeline Coverage below 4x threshold — North America.',
    surfaces: ['activity', 'salesforce', 'chat'],
    chatBubble: {
      headline: 'Pipeline Coverage (North America, Enterprise) is at risk of missing the 4x target.',
      body: 'Current pipeline coverage (3.2x) is below the 4x target for Q2 close.',
    },
    tableauCard: {
      cardTitle: 'Pipeline Coverage',
      cardSubtitle: 'Current Quarter, North America',
      kpiValue: '3.2x',
      statusBadge: 'At risk',
      statusVariant: 'at-risk',
      goalPercent: '80%',
      goalSuffix: ' of target',
      timeRangeLabel: 'Time Range',
      timeRangeValue: 'Current quarter',
      suggestedQuestion: 'Which deals are most likely to close this quarter?',
    },
  },
  {
    sourceLabel: 'Tableau Next',
    snippet: 'Win Rate dropped below 30% benchmark — Enterprise.',
    surfaces: ['activity', 'salesforce', 'chat'],
    chatBubble: {
      headline: 'Win Rate (Enterprise segment, Q2 YTD) has dropped below the 30% benchmark.',
      body: 'Current win rate (24%) is 6 points below target, driven by competitive losses.',
    },
    tableauCard: {
      cardTitle: 'Win Rate Q2 YTD',
      cardSubtitle: 'Year to date, Enterprise Segment',
      kpiValue: '24%',
      statusBadge: 'Off track',
      statusVariant: 'off-track',
      goalPercent: '80%',
      goalSuffix: ' of benchmark',
      timeRangeLabel: 'Time Range',
      timeRangeValue: 'Year to date',
      suggestedQuestion: 'What are the top reasons for competitive losses this year?',
    },
  },
  {
    sourceLabel: 'Tableau Next',
    snippet: 'Average Deal Size on track — Commercial segment ahead of goal.',
    surfaces: ['activity', 'salesforce', 'chat'],
    chatBubble: {
      headline: 'Average Deal Size (Commercial segment) is on track to exceed the Q2 goal.',
      body: 'Current average deal size ($85K) is ahead of the $80K quarterly target.',
    },
    tableauCard: {
      cardTitle: 'Average Deal Size',
      cardSubtitle: 'Quarter to date, Commercial',
      kpiValue: '$85K',
      statusBadge: 'On track',
      statusVariant: 'on-track',
      goalPercent: '106%',
      goalSuffix: ' of goal',
      timeRangeLabel: 'Time Range',
      timeRangeValue: 'Current quarter',
      suggestedQuestion: 'Which product lines are driving deal size growth?',
    },
  },
  {
    sourceLabel: 'Tableau Next',
    snippet: 'Quota Attainment at 67% — East Region needs attention.',
    surfaces: ['activity', 'salesforce', 'chat'],
    chatBubble: {
      headline: 'Quota Attainment (East Region) is off track with 8 weeks remaining in Q2.',
      body: 'Average attainment across East Region reps is 67%, vs. the 80% mid-quarter target.',
    },
    tableauCard: {
      cardTitle: 'Quota Attainment',
      cardSubtitle: 'Q2 Mid-Quarter, East Region',
      kpiValue: '67%',
      statusBadge: 'Off track',
      statusVariant: 'off-track',
      goalPercent: '84%',
      goalSuffix: ' of mid-quarter target',
      timeRangeLabel: 'Time Range',
      timeRangeValue: 'Current quarter',
      suggestedQuestion: 'Which reps in East Region are furthest behind quota?',
    },
  },
  {
    sourceLabel: 'Tableau Next',
    snippet: 'New Logo Acquisition at risk — APAC below Q2 target.',
    surfaces: ['activity', 'salesforce', 'chat'],
    chatBubble: {
      headline: 'New Logo Acquisition (APAC) is at risk of missing the Q2 target of 20 new logos.',
      body: 'Only 12 new logos closed so far with 6 weeks remaining in Q2.',
    },
    tableauCard: {
      cardTitle: 'New Logo Acquisition',
      cardSubtitle: 'Quarter to date, APAC',
      kpiValue: '12',
      statusBadge: 'At risk',
      statusVariant: 'at-risk',
      goalPercent: '60%',
      goalSuffix: ' of Q2 target',
      timeRangeLabel: 'Time Range',
      timeRangeValue: 'Current quarter',
      suggestedQuestion: 'Which APAC opportunities are most likely to close this quarter?',
    },
  },
]

export const DEMO_VARIANT_COUNT = DEMO_VARIANTS.length

export function unreadCountForSurface(
  items: AppNotification[],
  surface: 'activity' | 'salesforce',
): number {
  return items.filter((n) => n.surfaces.includes(surface) && !n.read[surface]).length
}

export function formatNotificationTime(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** Figma: "Salesforce 3/15/26 8:26 AM" */
export function formatSalesforceChatTimestamp(ts: number): string {
  const d = new Date(ts)
  const date = d.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric', year: '2-digit' })
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  return `Salesforce ${date} ${time}`
}

export function createDemoTableauNotification(
  variantIndex: number,
  overrides?: Partial<TableauNotification>,
): TableauNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `n-${Date.now()}`
  const variant = DEMO_VARIANTS[variantIndex % DEMO_VARIANT_COUNT]
  return {
    kind: 'tableau',
    ...variant,
    id,
    createdAt: Date.now(),
    read: { activity: false, salesforce: false },
    ...overrides,
  }
}

/**
 * Build the post-install "Welcome to Salesforce" message that the
 * Admin Setup → Teams flow drops on both the Activity feed and
 * the Salesforce app's Chat tab the moment the user clicks
 * **Open** on the install success view.
 *
 * Single-recipient by design — addressed to the active seller
 * persona ("Geeta") so the demo reads as a personalized welcome
 * from the Salesforce bot, not a generic system toast.
 */
export function createDemoSalesforceWelcomeNotification(): SalesforceWelcomeNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `sfw-${Date.now()}`
  return {
    kind: 'salesforceWelcome',
    welcomeKind: 'install',
    id,
    createdAt: Date.now(),
    sourceLabel: 'Salesforce',
    snippet: 'Welcome to Salesforce! Get started by exploring your records.',
    surfaces: ['activity', 'salesforce'],
    read: { activity: false, salesforce: false },
    welcome: {
      headline: 'Welcome to Salesforce, Geeta!',
      body: "You're all set. Salesforce is now connected to Microsoft Teams — pin record tabs into any chat, get live alerts in Activity, and ask Agentforce for help on opportunities, leads, and accounts without leaving Teams.",
      ctaLabel: 'Proceed to User Setup',
    },
  }
}

/**
 * Step 2 of the Salesforce setup progression — fired by the
 * "Timelapse • Setup in Go Complete" demo button rendered above
 * the Salesforce app's Chat tab.  Asks the user to authenticate
 * Salesforce against the user's Microsoft account; CTA opens
 * {@link SalesforceLoginModal}.
 *
 * Lives on `surfaces: ['salesforce']` only — Activity feed badges
 * already lit from the install card above and shouldn't re-light
 * just because the demo is advancing.
 */
export function createSalesforceLoginPromptNotification(): SalesforceWelcomeNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `sfw-login-${Date.now()}`
  return {
    kind: 'salesforceWelcome',
    welcomeKind: 'loginPrompt',
    id,
    createdAt: Date.now(),
    sourceLabel: 'Salesforce',
    snippet: 'Welcome to Salesforce — log in to finish setup.',
    surfaces: ['salesforce'],
    /*
     * Seed both reads to `true` so the initial landing experience
     * (cover-page → Agentforce Top 5 Leads) does NOT light up
     * either the AppRail's Salesforce icon badge or the
     * SalesforceAppStage's Chat-tab badge.  The login prompt
     * bubble + CTA still render inside the Salesforce chat thread;
     * we just don't pre-flag them as "unread" — the seller is
     * supposed to discover the surface organically via the GA
     * narrative rather than via a red dot on app-launch.
     *
     * Downstream demo flows (Setup-in-Teams, alert deliveries,
     * etc.) explicitly clear `read.*` on the notifications they
     * seed when they want a badge to appear.
     */
    read: { activity: true, salesforce: true },
    welcome: {
      headline: 'Welcome to Salesforce!',
      body: 'Access your Salesforce records right here in Teams. To get started, Salesforce needs a few permissions from your Microsoft account.',
      ctaLabel: 'Log in to Salesforce',
    },
  }
}

/**
 * Step 3 of the Salesforce setup progression — appended after
 * {@link SalesforceLoginModal} reports success.  Mirrors the
 * spec's "You're all set!" screenshot — static confirmation
 * bubble (bold headline + body paragraph + "Need a hand?"
 * follow-up line), with no CTAs of its own.  The prior
 * `loginPrompt` bubble in the thread carries the "Log in to
 * Salesforce" affordance (auto-disabled by
 * {@link SalesforceAppStage} once this bubble lands), so a
 * trailing actions row on the success message would just
 * compete with that earlier CTA without adding navigation
 * value — the seller orients themselves via the Salesforce
 * app's tab strip from here on out.
 *
 * Lives on `surfaces: ['salesforce']` only for the same reason
 * as the loginPrompt above.
 */
export function createSalesforceLoginCompleteNotification(): SalesforceWelcomeNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `sfw-allset-${Date.now()}`
  return {
    kind: 'salesforceWelcome',
    welcomeKind: 'loginComplete',
    id,
    createdAt: Date.now(),
    sourceLabel: 'Salesforce',
    snippet: "You're all set! Salesforce authentication was successful.",
    surfaces: ['salesforce'],
    read: { activity: true, salesforce: false },
    welcome: {
      headline: "You're all set!",
      body: 'Your Salesforce authentication was successful. Start using the Salesforce app to access records, get live alerts in Activity, and ask Agentforce a question about your pipeline without leaving Microsoft Teams.\n\nNeed a hand? Just type "Help" or ask Agentforce a question about your data to get started.',
    },
  }
}

/**
 * Build the MVP Salesforce notification used by the
 * `Alerts • MVP Salesforce Notifications` demo link.  Always
 * arrives unread on the Activity feed so the AppRail bubble
 * lights immediately and the new `Salesforce Notifications` tab
 * inside Activity has a card to render.
 *
 * Copy mirrors the dark-themed Salesforce notification screenshot
 * from the requirements (high-impact opportunity-stage-change
 * alert from "Amanda Sales"), re-skinned to the prototype's light
 * theme by {@link SalesforceMvpAlertChatGroup}.
 */
export function createDemoSalesforceMvpAlertNotification(): SalesforceMvpAlertNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `sfa-${Date.now()}`
  return {
    kind: 'salesforceMvpAlert',
    id,
    createdAt: Date.now(),
    /*
     * `sourceLabel` is what the NotificationFeedRail surfaces as
     * the small caption under the title.  Trimmed to just
     * "Salesforce" (Jul 8 12:12 AM PST) so every Salesforce-
     * kind activity rail card reads the same terse app-name
     * source ("Salesforce"), matching the other Salesforce-
     * source rows in this file (`fakeActivity` Salesforce seed
     * lines 526 / 556 / 606, close alerts line 745, welcome
     * bubbles lines 817 / 841 / 865 / 889).  See
     * VARIANT_DIVERGENCES.md row 48.
     */
    sourceLabel: 'Salesforce',
    /* Subtitle rendered in the rail row under the bold headline,
       ellipsized at the row edge. */
    snippet: 'The new Omega, Inc. Lead is worth tracking — large enterprise opportunity in the NE USA.',
    /* Surfaced on both feeds so the Salesforce app's MVP-mode
       `Notifications` tab also lights up alongside Activity. */
    surfaces: ['activity', 'salesforce'],
    read: { activity: false, salesforce: false },
    alert: {
      headline: 'A Lead has been assigned to you',
      introBefore: 'You have been assigned the new ',
      introLink: 'Omega, Inc. Lead',
      introAfter: '!',
      detail:
        'Omega is a major enterprise of 10k+ employees in the NE USA. The target close date for this opportunity is Q3 3036.',
      ctaLabel: 'Open in Salesforce',
    },
  }
}

/**
 * Build a "you have N new leads" sales notification from a freshly
 * generated batch of demo leads. Surfaces both Activity (with the
 * leads-table adaptive card) and Salesforce (banner + leads stripe at
 * the top of the listview).
 */
export function createDemoSalesLeadsNotification(
  leads: SalesListLead[],
): SalesLeadsNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `sl-${Date.now()}`
  const count = leads.length
  return {
    kind: 'salesLeads',
    id,
    createdAt: Date.now(),
    sourceLabel: 'Sales Cloud',
    snippet: `You have ${count} new Leads.`,
    surfaces: ['activity', 'salesforce'],
    read: { activity: false, salesforce: false },
    chatBubble: {
      headline: `You have ${count} new Leads`,
      body: 'Review and follow up before they go cold.',
    },
    leads,
  }
}

/**
 * Build the Accenture-only "Opportunity closing this week"
 * Activity-bell alert that anchors Scene 1 of "Julie Sweet's
 * Sweet Day".  Pushed by the host when the walkthrough enters
 * the `opp-close-alert` scene (see
 * {@link TeamsChrome}'s scene helper).
 *
 * `suggestedNewCloseDate` is computed as today + 14 days using
 * the same `Mmm d, yyyy` formatting the rest of the prototype
 * relies on — keeps the inline-edit pre-fill aligned with the
 * Opportunity card's date column so the save preview reads
 * believably.
 */
export function createOpportunityCloseAlertNotification(
  opportunity: SalesforceOpportunityCard,
): OpportunityCloseAlertNotification {
  const id = globalThis.crypto?.randomUUID?.() ?? `oca-${Date.now()}`
  /*
   * Compute a fresh "closing in 4 days" date relative to the
   * current wall clock instead of leaning on the fixture's
   * static `closeDate` string.  Keeps the walkthrough's "closing
   * this week" framing honest across demo sessions — no matter
   * when the prototype is opened, the alert always reads as a
   * deal due 4 days from now (and the inline-edit "push it out
   * +14 days" stays a believable 18-day deferral on top of
   * that).
   *
   * The fixture-side `closeDate` is intentionally overridden on
   * the notification's `opportunity` clone so the record-summary
   * embedded card surfaces the same fresh date the detail copy
   * cites; otherwise the body would show "Jun 19, 2026" while
   * the headline talks about a different week.
   */
  const closing = new Date()
  closing.setDate(closing.getDate() + 4)
  const dynamicCloseDate = closing.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const pushed = new Date()
  pushed.setDate(pushed.getDate() + 14)
  const suggestedNewCloseDate = pushed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const opportunityWithFreshCloseDate: SalesforceOpportunityCard = {
    ...opportunity,
    closeDate: dynamicCloseDate,
  }

  return {
    kind: 'opportunityCloseAlert',
    id,
    createdAt: Date.now(),
    sourceLabel: 'Salesforce',
    snippet: `${opportunity.name} is forecast to close this week.`,
    /*
     * Cross-surface: the close-date alert lights up both the
     * Activity bell rail badge AND the Salesforce app rail badge
     * (Jun 22 Accenture redesign) so the seller can see it from
     * either route into the deal.  Reading it on Activity also
     * marks it read on Salesforce (see `handleAppRailSelect` in
     * `TeamsChrome` for the auto-mark-on-visit wiring), so the
     * Salesforce badge drops in lock-step the moment the user
     * lands on Activity.
     */
    surfaces: ['activity', 'salesforce'],
    read: { activity: false, salesforce: false },
    alert: {
      headline: 'Opportunity closing this week',
      detail: `${opportunity.name} is forecast to close on ${dynamicCloseDate}.`,
      suggestedNewCloseDate,
    },
    opportunity: opportunityWithFreshCloseDate,
  }
}

/**
 * Build the canonical 12-row Activity-bell decorative feed
 * (Jun 24 rework).  Returns a hand-curated mix of:
 *
 *   - 4 Salesforce alerts (square SF connector tile)
 *   - 4 Teams-native app alerts (square colored tile +
 *     letter glyph — Insights / Power Apps / Planner / Loop)
 *   - 4 channel / chat activity rows (round colored letter
 *     avatar mirroring the Chat-rail Channels list)
 *
 * Timestamps are spread across the last ~24 hours and stamped
 * once at factory time so the rail reads as a believable inbox.
 * The newest items end up at the bottom of the chronological
 * sort the rail applies; the host sorts by `createdAt` ASC so
 * the most recent alert sits closest to the composer / page
 * fold (mirrors how the existing close-alert is positioned).
 *
 * All entries declare `surfaces: ['activity']` — they only
 * surface in the Activity bell rail + right-pane and never
 * touch the Salesforce app or AppRail badges.  `read.activity`
 * is mixed (some true, some false) so the rail's selected /
 * read affordances both have content to render.
 */
export function createDemoActivityFeedSeed(): FakeActivityNotification[] {
  const now = Date.now()
  const m = (n: number) => 60_000 * n
  const h = (n: number) => 3_600_000 * n
  const newId = (prefix: string) =>
    globalThis.crypto?.randomUUID?.() ?? `${prefix}-${now}-${Math.random().toString(16).slice(2)}`

  /*
   * Every seed row ships as `read.activity: true` (Jun 24 follow-
   * up — "imagine the rest have already been read").  That keeps
   * the AppRail badge count driven exclusively by the live
   * unread alerts the demo flows push later (e.g. the
   * auto-mounted `opportunityCloseAlert` from the Julie Sweet
   * Scene 1 helper), so the badge reads "1" on Accenture boot
   * instead of summing the seeded fakes into a noisy
   * double-digit count.  The visual treatment of the rail chips
   * themselves doesn't depend on `read.activity` today, so the
   * fakes still look identical to before — they just stop
   * contributing to the bell badge.
   */
  return [
    /* ------------------------- Salesforce ------------------------- */
    {
      kind: 'fakeActivity',
      id: newId('fa-sf'),
      createdAt: now - h(22),
      sourceLabel: 'Salesforce',
      snippet: 'A new Opportunity has been assigned to you.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'New Opportunity assigned: Northwind Foods — Q3 Renewal',
      body: 'You\u2019ve been assigned the Northwind Foods Q3 Renewal opportunity. Forecasted value $245K, close date Sep 30. Open the record to review the Discovery notes from the AE.',
      avatar: { appKind: 'salesforce' },
      priorMessages: [
        {
          sender: 'Salesforce',
          time: 'Yesterday 4:12 PM',
          body: 'Lead Helena Vargas (Northwind Foods) converted to Opportunity. Source: Q3 Field Service webinar.',
        },
        {
          sender: 'Salesforce',
          time: 'Yesterday 4:18 PM',
          body: 'Opportunity \u201cNorthwind Foods \u2014 Q3 Renewal\u201d created at Discovery stage with $245K forecast.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-sf'),
      createdAt: now - h(14),
      sourceLabel: 'Salesforce',
      snippet: 'Pinnacle Industries deal moved to Negotiation.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Stage change: Pinnacle Industries advanced to Negotiation',
      body: 'Pinnacle Industries \u2014 Platform Expansion advanced from Proposal to Negotiation. Close date pulled in 2 weeks to Aug 15. Worth a quick check-in with the AE before the next review.',
      avatar: { appKind: 'salesforce' },
      priorMessages: [
        {
          sender: 'Salesforce',
          time: 'Mon 10:04 AM',
          body: 'Pinnacle Industries \u2014 Platform Expansion advanced to Proposal. Close date Aug 31.',
        },
        {
          sender: 'Salesforce',
          time: 'Yesterday 3:42 PM',
          body: 'New proposal attachment uploaded by the AE. Amount updated to $612K.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-sf'),
      createdAt: now - h(8),
      sourceLabel: 'Salesforce',
      snippet: '5 new Leads landed in your Lead queue.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: '5 new Leads ready for follow-up',
      body: 'Five fresh inbound Leads landed in your queue this morning, all sourced from the Q3 Field Service webinar. Top match: Helena Vargas, VP Operations at Atlas Logistics.',
      avatar: { appKind: 'salesforce' },
      priorMessages: [
        {
          sender: 'Salesforce',
          time: 'Yesterday 5:30 PM',
          body: 'Q3 Field Service webinar wrapped \u2014 12 leads queued for nightly routing.',
        },
        {
          sender: 'Salesforce',
          time: 'Today 6:02 AM',
          body: '7 leads auto-routed to the West region team based on territory rules.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-sf'),
      createdAt: now - h(3),
      sourceLabel: 'Salesforce',
      snippet: 'Weekly forecast roll-up is ready.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Weekly forecast roll-up ready for review',
      body: 'Your weekly pipeline forecast roll-up is ready. Committed +8% vs. last week; Best Case held flat. Review before the Monday sales standup.',
      avatar: { appKind: 'salesforce' },
      priorMessages: [
        {
          sender: 'Salesforce',
          time: 'Mon 8:00 AM',
          body: 'Last week\u2019s forecast roll-up: Committed \u22123%, Best Case +1%.',
        },
        {
          sender: 'Salesforce',
          time: 'Today 2:14 AM',
          body: 'Pipeline coverage recalculated overnight \u2014 ready for the new week\u2019s roll-up.',
        },
      ],
    },

    /* ----------------------- Other Teams apps ----------------------- */
    {
      kind: 'fakeActivity',
      id: newId('fa-app'),
      createdAt: now - h(20),
      sourceLabel: 'Insights',
      snippet: 'How are you feeling today? Log a reflection.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'How are you feeling today?',
      body: 'Take 30 seconds to log a reflection. Tracking your mood across the week helps Insights surface focus-time recommendations that line up with how you actually work.',
      avatar: {
        appKind: 'app',
        appName: 'Insights',
        appLetter: 'I',
        tintClass: 'bg-teal-100 text-teal-700',
      },
      priorMessages: [
        {
          sender: 'Insights',
          time: 'Yesterday 9:00 AM',
          body: 'Yesterday\u2019s reflection: \u201cFocused, mid-week\u201d \u2014 nice steady cadence.',
        },
        {
          sender: 'Insights',
          time: 'Yesterday 4:30 PM',
          body: 'You stayed in focus mode for 2 h 40 m this afternoon \u2014 longest streak of the week.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-app'),
      createdAt: now - h(11),
      sourceLabel: 'Power Apps',
      snippet: 'Your Expense Tracker app is ready to go.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Success! Expense Tracker is ready to go',
      body: 'Your Power App build finished successfully. Expense Tracker is now available to your team \u2014 share it from the Power Apps tab to start collecting submissions.',
      avatar: {
        appKind: 'app',
        appName: 'Power Apps',
        appLetter: 'P',
        tintClass: 'bg-violet-100 text-violet-700',
      },
      priorMessages: [
        {
          sender: 'Power Apps',
          time: 'Yesterday 2:18 PM',
          body: 'Build started for Expense Tracker (v1.4). Compiling connectors\u2026',
        },
        {
          sender: 'Power Apps',
          time: 'Yesterday 2:34 PM',
          body: 'Connector validation passed (SharePoint, Outlook, Power Automate). Bundling app shell\u2026',
        },
        {
          sender: 'Power Apps',
          time: 'Today 6:42 AM',
          body: 'Final QA pass complete \u2014 staging the app for publish.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-app'),
      createdAt: now - h(5),
      sourceLabel: 'Planner',
      snippet: '3 tasks are due today in Q3 Field Launch.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: '3 tasks due today \u2014 Q3 Field Launch',
      body: 'Three tasks in the Q3 Field Launch plan are due by end of day: \u201cPublish enablement deck\u201d, \u201cConfirm rollout cohort A\u201d, and \u201cSchedule retro\u201d. Reassign or close them out before the standup.',
      avatar: {
        appKind: 'app',
        appName: 'Planner',
        appLetter: 'P',
        tintClass: 'bg-sky-100 text-sky-700',
      },
      priorMessages: [
        {
          sender: 'Planner',
          time: 'Mon 8:00 AM',
          body: 'Weekly digest \u2014 8 tasks open across 2 plans assigned to you.',
        },
        {
          sender: 'Planner',
          time: 'Yesterday 9:00 AM',
          body: 'Heads-up: 5 tasks coming due in the next 24 hours.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-app'),
      createdAt: now - h(1),
      sourceLabel: 'Loop',
      snippet: 'Megan updated the Q3 OKRs workspace.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Megan updated the Q3 OKRs workspace',
      body: 'Megan Bowen edited the Q3 OKRs Loop workspace \u2014 two new key results landed under \u201cExpand enterprise wins\u201d and the rollup table is now pivoted by segment.',
      avatar: {
        appKind: 'app',
        appName: 'Loop',
        appLetter: 'L',
        tintClass: 'bg-indigo-100 text-indigo-700',
      },
      priorMessages: [
        {
          sender: 'Loop',
          time: 'Yesterday 11:12 AM',
          body: 'Megan Bowen opened the Q3 OKRs workspace.',
        },
        {
          sender: 'Loop',
          time: 'Yesterday 3:48 PM',
          body: 'Adele Vance left a comment on \u201cExpand enterprise wins\u201d \u2014 2 replies pending.',
        },
      ],
    },

    /* ---------------------- Channels / chats ---------------------- */
    {
      kind: 'fakeActivity',
      id: newId('fa-chan'),
      createdAt: now - h(18),
      sourceLabel: 'Engineering',
      snippet: 'Diego replied in Backend.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Diego replied in Engineering > Backend',
      body: 'Diego Siciliani replied to your thread in #Engineering > Backend: \u201cAgreed \u2014 let\u2019s ship the schema change behind the feature flag and roll it out region-by-region.\u201d',
      avatar: {
        appKind: 'channel',
        channelName: 'Engineering > Backend',
        channelLetter: 'E',
        tintClass: 'bg-emerald-100 text-emerald-700',
        actor: 'Diego Siciliani',
        action: 'replied to your post',
      },
      priorMessages: [
        {
          sender: 'You',
          senderInitial: 'J',
          time: 'Yesterday 10:14 AM',
          body: 'Quick check \u2014 should we ship the schema change behind a flag or do a direct migration?',
        },
        {
          sender: 'Allan Deyoung',
          senderInitial: 'A',
          time: 'Yesterday 10:32 AM',
          body: 'Flag would let us roll back fast if the migration trips a hot index. I\u2019d lean flag.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-chan'),
      createdAt: now - h(9),
      sourceLabel: 'Product Launch 2026',
      snippet: 'Lidia reacted to your post.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Lidia reacted to your post in Product Launch 2026',
      body: 'Lidia Holloway reacted to your post in #Product Launch 2026 > Planning. The launch readiness rollup you shared earlier is gathering signal from the field team.',
      avatar: {
        appKind: 'channel',
        channelName: 'Product Launch 2026 > Planning',
        channelLetter: 'P',
        tintClass: 'bg-orange-100 text-orange-700',
        actor: 'Lidia Holloway',
        action: 'reacted to your post',
      },
      priorMessages: [
        {
          sender: 'You',
          senderInitial: 'J',
          time: 'Yesterday 11:48 AM',
          body: 'Sharing the launch readiness rollup \u2014 fresh from the field team sync.',
        },
        {
          sender: 'Megan Bowen',
          senderInitial: 'M',
          time: 'Yesterday 1:22 PM',
          body: 'Great signal. Open question \u2014 are we ready to publish the segment cut-up?',
        },
        {
          sender: 'Allan Deyoung',
          senderInitial: 'A',
          time: 'Today 7:05 AM',
          body: '+1 on shipping the segment cut-up; field team has been asking for it.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-chan'),
      createdAt: now - h(4),
      sourceLabel: 'Customer Success',
      snippet: 'Joni mentioned you in Updates.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Joni mentioned you in Customer Success > Updates',
      body: 'Joni Sherman tagged you in #Customer Success > Updates: \u201c@you can you share the Acme expansion notes with the CSM team before Friday\u2019s touchpoint?\u201d',
      avatar: {
        appKind: 'channel',
        channelName: 'Customer Success > Updates',
        channelLetter: 'C',
        tintClass: 'bg-amber-100 text-amber-700',
        actor: 'Joni Sherman',
        action: 'mentioned you',
      },
      priorMessages: [
        {
          sender: 'Joni Sherman',
          senderInitial: 'J',
          time: 'Today 9:12 AM',
          body: 'Quick reminder \u2014 the Acme expansion touchpoint moved to Friday 10 AM.',
        },
      ],
    },
    {
      kind: 'fakeActivity',
      id: newId('fa-chan'),
      createdAt: now - m(30),
      sourceLabel: 'Q4 OKR Tracking',
      snippet: 'Miriam replied in Goals.',
      surfaces: ['activity'],
      read: { activity: true, salesforce: false },
      headline: 'Miriam replied in Q4 OKR Tracking > Goals',
      body: 'Miriam Graham replied in #Q4 OKR Tracking > Goals: \u201cLooks great \u2014 I\u2019ll roll this into the leadership review on Friday. Add the segment cut-up before then if you can.\u201d',
      avatar: {
        appKind: 'channel',
        channelName: 'Q4 OKR Tracking > Goals',
        channelLetter: 'Q',
        tintClass: 'bg-violet-100 text-violet-700',
        actor: 'Miriam Graham',
        action: 'replied to your thread',
      },
      priorMessages: [
        {
          sender: 'You',
          senderInitial: 'J',
          time: 'Mon 4:50 PM',
          body: 'Posting the Q4 OKRs draft \u2014 see the rollup table at the bottom.',
        },
        {
          sender: 'Megan Bowen',
          senderInitial: 'M',
          time: 'Yesterday 11:08 AM',
          body: 'Two more KRs landed under \u201cExpand enterprise wins\u201d \u2014 worth pulling into the draft.',
        },
        {
          sender: 'You',
          senderInitial: 'J',
          time: 'Today 7:55 AM',
          body: 'Updated draft with Megan\u2019s KRs \u2014 ready for leadership review.',
        },
      ],
    },
  ]
}
