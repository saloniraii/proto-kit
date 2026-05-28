# Slack Message Copy

## Purpose

Inventory of every user-facing string the prototype emits to Slack, organized by surface. This is where copy-level review happens — voice, tone, consistency, length. Structural contracts (block types, field requirements, validation) live in [`03-slack-payload-catalog.md`](./03-slack-payload-catalog.md).

## How to use this document

- **For review**: scan a section, mark drift or inconsistency. Track decisions in the *Notes* column.
- **For implementation**: when you change a string in code, update this doc in the same PR. The line refs make finding the source easy.
- **For new copy**: add a new row before writing it. Forces you to compare against existing patterns.

## Voice & tone (canonical)

- **Headlines**: `{emoji} {lead-action message} @Owner`. Lead-name first, present-tense verb, no period. Emoji prefix signals payload class:
  - **🚨** Real-Time Signal
  - **🤝** Sync live escalation (webchat-live, live-call)
  - **✉️** Async escalation (email)
- **Suggested actions**: imperative, addressed to the rep, specific. *"Reply to Sarah with a short scheduling proposal..."*
- **State updates**: past tense, owner-as-subject. *"{owner} claimed this escalation."* / *"This escalation expired before claim."*
- **Buttons**: title case, verb-first, ≤3 words. *"Open Inbox"*, *"Ask Slackbot"*, *"Pass"*.
- **AI-disclosure footer**: `_Generated with AI_` in its own context block at the bottom of every AI-generated message.
- **DM voice (Slackbot persona)**: friendly, conversational, contractions OK. *"Looks like you are normally online at this time..."*
- **Ticking SLA copy**: `{N}s remaining` (e.g. `30s remaining`, `60s remaining`).
- **Static-deadline SLA copy**: `_Respond by {time}_` → flips to `_⏰ Past ideal response time_` on expiry.

---

## Real-Time Signals — Payload 1

Source: [`app.py:705-795`](../../app.py#L705-L795) (seed data), [`app.py:798-913`](../../app.py#L798-L913) (builder).

### Positive Reply

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline | `🚨 Sarah Chen replied with high intent @Owner` | |
| Metadata: Lead | `Sarah Chen` (linked to CRM) | |
| Metadata: Session | `8 min` | |
| Metadata: Topic | `Pricing Inquiry` | |
| Metadata: Sentiment | `Interested (1)` | |
| Summary detail | `Sarah replied 'Very interested in learning more about your pricing tiers.' on the Q4 Enterprise Features campaign.` | |
| Summary bullet 1 | `Replied within 2 hours of the email send.` | |
| Summary bullet 2 | `Explicitly asked about pricing tiers.` | |
| Summary bullet 3 | `Insight: Reference Acme's Q4 expansion plans when proposing times.` | |
| SLA active | `_Respond by {time}_` (e.g. `Respond by 3:00 PM PT`) | 4h SLA, static-deadline mode |
| SLA expired | `_⏰ Past ideal response time_` | |
| Suggested action (claimed footer) | `Reply to Sarah with a short scheduling proposal while interest is hot — offer two specific times this week.` | |
| Primary button | `Open Inbox` | |
| Secondary button | `🤹 Ask Slackbot` | |
| Danger button | `Pass` | |
| AI footer | `_Generated with AI_` | |

### Pricing Page Visited

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline | `🚨 Marcus Johnson is on the Enterprise pricing page @Owner` | |
| Metadata: Lead | `Marcus Johnson` (linked) | |
| Metadata: Session | `12 min` | |
| Metadata: Topic | `Pricing Page` | |
| Metadata: Sentiment | `Evaluating (1)` | |
| Summary detail | `Marcus visited the pricing page 3 times in the last 24 hours after engaging with the Q4 Enterprise Features campaign.` | Tense mismatch with the planned "live on the page right now" reframe (deferred follow-up). |
| Summary bullet 1 | `Visited the pricing page 3x in 24 hours.` | |
| Summary bullet 2 | `Spent >2 minutes on the Enterprise tier.` | |
| Summary bullet 3 | `Insight: Lead with ROI calculator — TechFlow's stack matches our top conversions.` | |
| SLA | (none today; planned 2-min ticking countdown when reclassified) | |
| Suggested action | `Send a follow up email to Marcus offering to have a meeting to discuss the product and pricing.` | |
| Primary button | `Open Inbox` | Will become `Start Chat` when reclassified as Live Escalation. |
| AI footer | `_Generated with AI_` | |

### Link Clicked

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline | `🚨 Emma Watson clicked the case study link @Owner` | |
| Metadata: Lead | `Emma Watson` (linked) | |
| Metadata: Session | `5 min` | |
| Metadata: Topic | `Case Study` | |
| Metadata: Sentiment | `Curious (1)` | |
| Summary detail | `Emma clicked 'View Case Study' link in the 'See how we helped similar companies' product email.` | |
| Summary bullet 1 | `Clicked the case study link within minutes of open.` | |
| Summary bullet 2 | `Returned to the case study page twice this week.` | |
| Summary bullet 3 | `Insight: Global Solutions' industry matches the case study customer — lead with that parallel.` | |
| SLA | (none — Link Clicked has no SLA per spec) | |
| Suggested action | `Send Emma a personalized note referencing the case study and offer a 15-minute walkthrough.` | |
| Primary button | `Open Inbox` | |
| AI footer | `_Generated with AI_` | |

---

## Live Escalations — Payload 1

Source: [`app.py:344-475`](../../app.py#L344-L475) (live ephemeral), [`app.py:920-1000`](../../app.py#L920-L1000) (escalation builder).

### Webchat Live (sync, 60s SLA)

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline (initial) | `🤝 Jordan Miller wants to chat now @Owner` | |
| Status field | `Needs Someone` | |
| Session field | `9 min` | |
| Topic field | `New Lead Requests Seller` | |
| Sentiment field | `Frustrated` | |
| Summary | `<@Owner> Jordan Miller (jmiller@acmo.com) is evaluating Acme Corp for a team of 50 at a non-profit organization. They are asking about non-profit discounts and custom pricing, and have a December decision date.` | `acmo.com` retained intentionally per copy review. |
| Bullets | `Clicked Security 2.0 3x this week.` / `Explicitly asked for a "human quote."` / `Insight: Mention our Auto-Audit feature (replaces manual work).` | |
| Primary button | `Accept & Open` | |
| Secondary button | `Details` | |
| Danger button | `Pass` | |
| AI footer | `_Generated with AI_` | |
| Countdown (last 30s) | `:rotating_light: {N}s remaining` | |

### Live Call (sync, 60s SLA)

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline (initial) | `🤝 Jordan Miller is on the line @Owner` | |

### Email Async (48h SLA)

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline (initial) | `✉️ Jordan Miller emailed about pricing @Owner` | |

### Broadcast (60s SLA expired)

| Element | String | Notes |
| :-- | :-- | :-- |
| Headline | `🤝 Jordan Miller wants to chat now @here` | |
| Status field | `Needs Someone` | |
| Topic field | `Requests Seller` | |
| Sentiment field | `Opportunistic (1)` | |
| Buttons | `Takeover` / `View` / `Pass` | |
| Footer (last 30s) | `:rotating_light: {N}s remaining` | |

---

## Lifecycle / Payload 2 State Cards

Source: [`app.py:1155-1218`](../../app.py#L1155-L1218).

### Title (`_payload2_state_title`)

| State | String |
| :-- | :-- |
| Claimed | `✅ Escalation In session with {owner}` |
| Expired | `⌛ Escalation expired before claim` |
| Passed | `↪ Escalation passed and rebroadcasted` |
| Completed | `✅ Escalation completed by {owner}` |

### Description (`_payload2_state_description`) — past tense, owner-as-subject

| State | String |
| :-- | :-- |
| Claimed | `{owner} claimed this escalation. Check the thread for updates.` |
| Expired | `This escalation expired before claim. Check the thread for updates.` |
| Passed | `{owner} passed this escalation for broader visibility. Check the thread for updates.` |
| Completed | `{owner} completed this escalation. Check the thread for updates.` |

### Status footer

| State | String |
| :-- | :-- |
| Claimed / Expired / Passed / Completed | `Status: {Label}` (no AI tag — separate context block follows) |

### AI footer (separate context block)

| Element | String |
| :-- | :-- |
| AI footer | `_Generated with AI_` |

### Buttons

| Button | String |
| :-- | :-- |
| Primary | `View` |
| Secondary | `🤹 Ask Slackbot` |

---

## Approvals — Email Carousel

Source: [`app.py:3056-3145`](../../app.py#L3056-L3145).

### Header

| Element | String |
| :-- | :-- |
| Header section | `✉️ *Email Approvals*` |
| Description | `Your AI agent drafted *3 emails* for high-intent leads. Review each draft and approve, request changes, or deny.` |
| Fallback text | `✉️ 3 AI email drafts ready for approval` |

### Per-card actions

| Button | String |
| :-- | :-- |
| Primary | `Approve & Send` |
| Secondary | `Review` |
| (Danger handled via Review modal) | |

### Review modal

| Element | String |
| :-- | :-- |
| Modal title | `Review Draft` |
| Submit button | `Send` |
| Close button | `Cancel` |
| Deny button (in modal) | `Deny draft` |
| Modal context line | `_Edit and Send to send the email, or use Deny draft to discard._` |

### Approval confirmation (post-Approve)

| Element | String |
| :-- | :-- |
| Channel post text | `✅ Sent draft to {lead} ({email})` |
| Channel post body | `✅ *Email sent to <mailto:{email}|{lead}>* — _{subject}_` |
| Context line | `Approved by @{user}` |

### Edited send confirmation (post-Review-Send)

| Element | String |
| :-- | :-- |
| Channel post text | `✅ Sent edited draft to {lead} ({email})` |
| Channel post body | `✅ *Email sent to <mailto:{email}|{lead}>* — _{subject}_` |
| Context line | `Sent by @{user} (edited in review)` |

### Deny confirmation

| Element | String |
| :-- | :-- |
| Modal title (after deny) | `Draft Denied` |
| Modal body | `🗑️ *Draft denied* — {lead} will not receive this email.` |
| Modal close | `Close` |

---

## Approvals — Set Online DM (Personalization)

Source: [`app.py:3183-3245`](../../app.py#L3183-L3245).

### Initial DM

| Element | String |
| :-- | :-- |
| Sender (cosmetic override) | `Slackbot` (with `:slack:` icon) |
| Fallback text | `Set your Omni status to online?` |
| Body | `👋 Hi! Looks like you are normally online at this time and currently set to offline in Omni. Would you like me to set you online?` |
| Primary button | `Yes` |
| Danger button | `No` |

### Yes follow-up

| Element | String |
| :-- | :-- |
| Replacement message | `✅ You're now set online in Omni. I'll route inbound chats to you.` |

### No follow-up

| Element | String |
| :-- | :-- |
| Replacement message | `Got it — I'll keep you offline in Omni for now.` |

---

## Related

- [`02-slack-payload-policy.md`](./02-slack-payload-policy.md) — governance and validation rules
- [`03-slack-payload-catalog.md`](./03-slack-payload-catalog.md) — structural contracts and Figma references
- [`04-slack-routing-rules.md`](./04-slack-routing-rules.md) — trigger → payload → channel mapping
