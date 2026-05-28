# Slack Payload Catalog

## Purpose

Define canonical Slack payload shapes for escalation and signal workflows so each use case maps to one approved presentation pattern.

This document is runtime-focused. It tells builders exactly which payload shape to use, what fields are required, and which channels are valid. The visual contract for each payload is anchored to a specific Figma node — adjust the node, adjust this doc.

## Scope

Applies to Slack notifications sent by the prototype for:

- async escalation events (email, SMS)
- multi-item async queue notifications
- lifecycle updates (claimed, completed, SLA expired)
- meeting-booked outcomes (Payload 1 celebratory variant)
- real-time signal alerts
- AI-drafted approval queues
- personalization prompts (DMs)

## Shared Runtime Contract

All payloads should carry:

- `payload_id` (one of `payload-1`, `payload-2`, `payload-3`)
- `routing_rule_id` (must match an entry in `04-slack-routing-rules.md`)
- `use_case_id`
- `escalation_id` or `batch_id`
- `priority`
- `status`
- `target_channel`
- `timestamp`

### Shared visual elements

These appear across multiple payloads. When present, follow the same spec:

- **Sender + timestamp**: `Salesforce` (Black weight, 15px) + `APP` badge + timestamp (12px, secondary gray).
- **Title + Mention** (headline section):
  - Format: `🚨 {message} @{Owner}`
  - The `@{Owner}` token is a yellow-highlighted mention pill (`#FFFBD7` background, `#1264A3` blue text). In Block Kit, `<@USERID>` renders the highlight automatically.
  - Owner mention is omitted when the alert is unassigned.
- **Citation markers**: inline `(N)` references after content that cites a numbered source. Two are reserved by convention: `(1)` after the metadata row's last item points to a sentiment/topic source; `(2)` inside the Summary body points to the AI agent transcript or trigger event. Citation tokens render in `#1264A3` blue.
- **Object Attachment** (Lead unfurl):
  - **Status: deferred to Salesforce integration.** The bordered, rounded "Quote Unfurl" card in the Figma is Slack's native link-unfurl rendering — it cannot be reproduced with legacy message `attachments` or with Block Kit primitives alone. Slack only renders that chrome when it auto-unfurls a real URL (via OpenGraph metadata) or when an app responds to a `link_shared` event with `chat.unfurl`.
  - **In this prototype**: the Object Attachment is omitted. The lead is referenced only as an inline link in the metadata row (`*Lead:* <crm_url|Sarah Chen>`).
  - **In production**: the Salesforce-Slack integration owns the unfurl. When a real Salesforce Lead URL (`*.lightning.force.com/.../Lead/...`) appears in the message, the integration's `link_shared` handler responds with the bordered Lead card matching this Figma node. No payload-level wiring is needed from this catalog beyond ensuring the Lead URL is present on its own line in the message.
  - **Visual fallback today**: the metadata row's `*Lead:* <link|Name>` field carries enough context for triage. Lead-focused UI fidelity returns once the integration is in place.

## Payload 1 — Full Alert

### Figma source of truth

- File: `c3UctcWQDnTLKFeV7tbsgv`
- Node: `14004:99620`
- URL: https://www.figma.com/design/c3UctcWQDnTLKFeV7tbsgv/Sales-Engagement---Slack--M-S---ASE-?node-id=14004-99620

### Use for

- First-push real-time signal alerts (positive reply, pricing page visited, link clicked)
- First push for assigned seller handling on async/sync escalations
- Meeting-booked celebratory lead-feed cards (no SLA variant)
- Any first-push notification where the recipient must triage with full context

### Default destinations

- `#escalations` (assigned escalations)
- `Lead Feed` (`C0B25U5UB7C`) — real-time signals, meeting-booked outcomes, approval carousels

### Delivery

- `chat.postEphemeral` to assigned user when an owner is targeted
- `chat.postMessage` for unassigned/public posts

### Required visible blocks

1. **Headline** — `section` with `🚨 {message}` and optional `@{Owner}` mention pill.
2. **Metadata row** — `context` block (caption-size text). Each field is a bold label + value pair, with vertical dividers between fields:
   - Order: `*Lead:* {value}  |  *Session:* {value}  |  *Topic:* {value}  |  *Sentiment:* {value} ({citation})`
   - Field labels (`*Lead:*`, `*Session:*`, etc.) render bold in secondary gray (`#454447`, 13px).
   - Lead value renders as a link to the CRM record in highlight blue (`#1264A3`); other values render in secondary gray (`#454447`).
   - The `(1)` citation marker attaches to the last field (Sentiment by default).
   - All fields are required; use `—` for unknown values.
3. **Summary** — `section` block, mrkdwn formatted as a blockquote (`>` prefix on every line):
   - First line: `*Summary*`
   - Body: single paragraph of summary text, optionally ending with the `(2)` citation marker.
   - **Recommended**: up to 3 bulleted highlights following the body, each prefixed with `> • `. Bullets make multi-signal AI-generated content more scannable and are the preferred form. The canonical Figma form omits bullets, so they remain optional — but recipients triage faster when key takeaways are pulled out as bullets, so include them when content supports it.
4. **Actions** — `actions` block with the canonical 3-button slot (in this order):
   - **Primary** (green): the recommended action. Label varies per use case.
   - **Secondary**: `🤹 Ask Slackbot` — opens the same modal across all use cases.
   - **Danger** (red): `Pass` — declines/passes the alert.
   The slot is required when the recipient must respond. Omit only for purely informational variants (e.g. meeting-booked celebratory).
5. **Object Attachment** — *deferred*. See the shared spec note: the Lead unfurl is delivered by the Salesforce-Slack integration via `chat.unfurl` when a real Lead URL is present in the message. This prototype does not emit a stand-in attachment; the metadata row's linked `*Lead:* <crm_url|Name>` field is the only lead reference.

### Optional blocks

- **SLA timer** — `context` block beneath the action row, in three rendering modes:
  - **Ticking countdown** — caption-size copy `{N} {unit} to accept` updated every few seconds via `chat.update`. Use for short SLAs (≤ 1 hour) where a live tick communicates urgency. Examples: sync escalation channels (`60s`), Pricing Page Live signal (`2 min`).
  - **Static deadline with expiry flip** — caption-size copy `_Respond by {time}_` (e.g. `Respond by 3:00 PM PT`) on initial post; a single `chat.update` at the deadline replaces it with `_⏰ Past ideal response time_`. Buttons remain functional after the flip. Use for medium SLAs (1–24 hours) where ticking would be noise. Example: Positive Reply Real-Time Signal (`4h`).
  - **Behavioral SLA, no visible timer** — alert renders without a timer block; the SLA enforces silently (e.g. async-channel rebroadcast at 48h). Use when the SLA shapes routing/broadcast behavior but a visible deadline would distract.
  - **Omit** once the message is claimed, regardless of mode.
  - **Omit** entirely when the use case has no SLA — Link Clicked Real-Time Signal, meeting-booked celebratory cards, Approval Carousel cards.

### Primary action label by use case

| Use case | Primary button label |
| :-- | :-- |
| Real-time signal (unclaimed) | `Open Inbox` |
| Live escalation (unclaimed) | `Claim` |
| Meeting booked (celebratory) | `Meeting Prep` (no Pass; Ask Slackbot only) |
| Approval Carousel (variant) | `Approve & Send` per card; per-card `Review` and `Deny` replace Ask Slackbot/Pass within each card |

The Ask Slackbot and Pass buttons are constant across the canonical primary slot uses. Per-card actions in the carousel variant are an explicit override of the standard slot, scoped to one card at a time.

### Carousel variant

When the trigger requires multiple parallel approval items (e.g. AI-drafted email queue):

- Replace the single `actions` block with a `carousel` block.
- Each card uses the headline + metadata + summary triplet at smaller scale, with per-card actions.
- Object Attachment is deferred per the shared spec — same handling as the standard Payload 1, with each card carrying its own linked lead reference inline.

### Required metadata

- `escalation_id` (or `batch_id` for grouped pushes)
- `channel_type` (`webchat`, `email`, `sms`, `signal`, `approval`)
- `sla_deadline_ts` (omit for non-SLA contexts)
- `reason_codes`
- `assigned_user_id` (if any)
- `source_citations` (array describing each `(N)` marker's source URL or event id)

### Header and annotation rules

- Headline includes assigned user mention only when an owner is targeted.
- Do not show destination Slack channel name in the title.
- Citation markers `(N)` are required when the metadata or summary references AI-derived insight; omit when the data is direct from CRM.

### SLA rules

- SLA timer starts at first Payload 1 post.
- Per-use-case SLA matrix:

| Use case | SLA | Timer mode | On expiry |
| :-- | :-- | :-- | :-- |
| Sync escalation (webchat-live, live-call) | 60 seconds | Ticking countdown | Public `@here` broadcast in source channel; convert to Payload 2 expired card |
| Async escalation (email, SMS) | 48 hours | Behavioral, no visible timer | Rebroadcast to channel; convert to Payload 2 expired card |
| Real-Time Signal: Positive Reply | 4 hours | Static deadline with expiry flip | Label flips to `_⏰ Past ideal response time_`; no broadcast, buttons remain live |
| Real-Time Signal: Pricing Page Live | 2 minutes | Ticking countdown | Pass to AI agent (mocked: convert to Payload 2 "AI Agent took over" state card) |
| Real-Time Signal: Link Clicked | None | None | N/A |
| Meeting booked (celebratory) | None | None | N/A |

## Payload 2 — State Card

### Figma source of truth

- File: `c3UctcWQDnTLKFeV7tbsgv`
- Node: `14004:99622`
- URL: https://www.figma.com/design/c3UctcWQDnTLKFeV7tbsgv/Sales-Engagement---Slack--M-S---ASE-?node-id=14004-99622

### Use for

- Post-claim conversion from Payload 1 (claimed state card)
- Post-pass or expired conversion from Payload 1
- Completed lifecycle card
- Multi-async escalation queue summary
- Personalization DM prompts (DM variant)

### Default destinations

- `#escalations` (lifecycle conversions)
- Same channel as the originating Payload 1 (in-place state replacement)
- DMs (personalization variant)

### Delivery

- `chat.postMessage` for public state conversions
- `response_url` with `replace_original: true` when converting an existing Payload 1 message in place
- `chat.postMessage` to a DM channel for the personalization variant; `conversations.open` first to obtain the DM channel id

### Required visible blocks

1. **Headline** — same `🚨 {message} @{Owner}` pattern as Payload 1.
2. **State message** — `section` with one short paragraph describing the new state (e.g. *"This conversation was not accepted and has been broadcasted. See thread for details."*). Plain mrkdwn — no bold label, no blockquote bar, no bullets.
3. **Actions** — canonical 2-button slot: `Open` (secondary) and `🤹 Ask Slackbot` (secondary). No primary or destructive buttons in the canonical state-card. Omit the entire `actions` block when the card is purely informational.
4. **Object Attachment** — same deferred treatment as Payload 1 (see shared spec). Lead reference, when needed, lives inline in the state-message text.

### Removed compared to Payload 1

- Metadata row (Lead/Session/Topic/Sentiment context line).
- Summary blockquote with bullets.
- SLA timer.
- Primary green button and danger red button (state cards are post-action, so no primary CTA).

### Canonical state set

The Figma defines a single canonical state representing **Claimed / Expired / Ended** with the same `Open` + `Ask Slackbot` action set. The state-message paragraph is what differentiates them at runtime:

| State | Example state message |
| :-- | :-- |
| Claimed | *"Claimed by @{user}. See thread for the conversation summary."* |
| Expired / Passed | *"This conversation was not accepted and has been broadcasted. See thread for details."* |
| Completed | *"Conversation completed. See thread for outcome and notes."* |

### Documented overrides

The canonical 2-button slot may be overridden for specific use cases. Each override must reuse the Payload 2 builder (same payload id, headline, state message) and document its action set in this catalog:

| Variant | Action elements | Notes |
| :-- | :-- | :-- |
| Take Over (passed/expired) | `Take Over` (primary), `View Thread` | Only when passing/expired requires a re-claim CTA. |
| Personalization DM (Set Online) | `Yes` (primary), `No` (danger) | DM variant — Slackbot branding via `username` + `icon_emoji`. |

### DM personalization variant

When the trigger is a 1:1 prompt (e.g. Set Online):

- Resolve a DM channel for each recipient via `conversations.open` (loop for multi-recipient).
- Override `username` to `Slackbot` and `icon_emoji` to `:slack:` so the message appears as Slackbot. Requires the `chat:write.customize` bot scope.
- Headline emoji may be replaced with a softer marker (e.g. `👋`) when the message is conversational rather than alerting.
- Object Attachment stays deferred per the shared spec; the DM is conversational, not record-anchored.

### Channel behavior

- When Payload 1 converts to Payload 2, post Payload 2 in the same channel.
- Meeting-booked celebratory outcomes route with Payload 1 to `Lead Feed` (`C0B25U5UB7C`) per use-case rule.

### Thread behavior

- Whenever Payload 2 is created from a Payload 1 conversion, auto-post a thread summary message with hidden details from Payload 1 (the original metadata row + summary blockquote).

### Required metadata

- `batch_id` (for multi-async)
- `item_count`
- `highest_priority`
- `earliest_sla_ts`
- `state` (`claimed`, `passed`, `expired`, `completed`, `dm_prompt`)
- `owner_display`

## Payload 3 — Lifecycle Carousel

> **Status: Figma source pending.** This payload has no current Figma node assigned. The contract below reflects the runtime implementation; visual layout will be locked in a follow-up revision.

### Use for

- Grouped async email escalations assigned to the same user
- Multi-item lifecycle updates (e.g. SLA expired across a batch)
- Use cases where each item needs its own actions in a single message

### Default destination

- `#escalations`

### Delivery priority

1. `chat.update` existing escalation message if `message_ts` is available
2. fallback `chat.postMessage` if update is not possible

### Required visible blocks

1. **Header** — assigned user mention + count of new items
2. **Short state line** — one sentence summarizing the state across the batch
3. **Carousel** — one `card` per item
4. **Card actions** — `Draft Reply`, `Pass` (per card)
5. **Footer** — status line (`Status: <state> | Some content ai generated`)

### Card behavior

- Each card contains: title, subtitle (escalated age), and one-line body summary.
- `Draft Reply` opens the same email draft modal flow as a single-email escalation.
- `Pass` applies to that card/escalation only.
- Header, description line, and status text are dynamic by state/use case:
  - `claimed` → in-session copy
  - `expired` → expired copy
  - `passed` → reassignment copy
  - `completed` → completion copy

### Required metadata

- `escalation_id`
- `previous_state`
- `new_state`
- `actor_id` or `actor_name`
- `source_event`
- `group_id` (for grouped async payloads)

## Guardrails

- Never include planning-only labels in runtime payloads (`Variants`, implementation notes, debug labels).
- Keep action labels short and verb-based.
- Include fallback links when interactivity may fail.
- For Payload 1, keep highlights to 3 bullets maximum.
- For Payload 2 DM variant, never include record-specific links unless the DM is explicitly tied to that record.

## Validation Rules (Pre-Send)

Before posting, payloads should be validated:

1. Reject payload if disallowed labels are present (`Variants:`, planning-only metadata).
2. Reject payload if `payload_id` is missing or not in `{payload-1, payload-2, payload-3}`.
3. Reject payload if `routing_rule_id` is missing or unknown.
4. Reject Payload 1 if any of headline, metadata row, or summary is missing. (Object Attachment is deferred to the Salesforce integration and is not enforced at the prototype level.)
5. Reject Payload 2 if headline is missing. State message and actions are situational; Object Attachment is deferred per Payload 1.
6. Reject Payload 3 if the carousel contains zero cards.

## Related

- `docs/strategy/00-slack-experience-foundation.md`
- `docs/strategy/02-slack-payload-policy.md`
- `docs/strategy/04-slack-routing-rules.md`
- `docs/use-cases/UC-005-async-escalation-notification.md`
