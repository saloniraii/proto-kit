# Slack Routing Rules

## Purpose

Define deterministic mapping from use case events to Slack payload, destination channel, and delivery method.

If multiple rules could match, precedence decides the winner.

## Rule Precedence (Highest to Lowest)

1. Lifecycle overrides (`expired`, `claimed`, `completed`)
2. Outcome overrides (`meeting_booked`)
3. Explicit user action outcomes (`claim`, `pass`, `ask_slackbot`)
4. Multi-item async notifications
5. Single-item assigned notifications
5. Rebroadcast/fallback policies

## Rule Matching Policy

- First matching rule wins.
- Exactly one payload is selected per event.
- If no rule matches, do not send and log `routing_rule_not_found`.
- Every send must include `routing_rule_id` and `payload_id`.
- `payload_id` must be one of `{payload-1,payload-2,payload-3}`.

## Required Trigger Coverage

Any new trigger/action path must be added to this table before merging.
If a trigger is not listed here, it is out of policy and should not send.

## Canonical Event Input (Normalized)

Every event entering routing should be normalized to:

- `event_type`
- `use_case_id`
- `escalation_id` (or `batch_id`)
- `channel_type` (`email`, `sms`, `webchat`)
- `state` and optional `new_state`
- `priority`
- `sla.expired` and `sla.rebroadcast_count`
- `outcome`
- `message_ts` (if update candidate)

## Routing Table

| Rule ID | Trigger | Required Conditions | Payload | Channel | Delivery | Notes |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| R-001 | Initial assigned escalation notification | `event_type=escalation_created` AND `state=pending` | Payload 1 | `#escalations` | `chat.postEphemeral` | Assigned user only. |
| R-002 | Multi-async escalation email notification | `event_type=async_escalation_batch` AND `item_count>1` | Payload 2 | `#escalations` | `chat.postMessage` | Queue summary card. |
| R-003 | Claim action | `action_id=claim_live_lead` | Payload 2 | same as source | ephemeral update + `chat.postMessage` | Convert to claimed state and post visible Payload 2 in same channel. |
| R-004 | Pass action | `action_id=pass_live_lead` | Payload 2 + broadcast | same as source | ephemeral update + `chat.postMessage` | Post public `@here` broadcast and visible Payload 2 state card. |
| R-005 | Ask Slackbot action | `action_id=ask_slackbot_live_lead` | Payload 1 action flow | N/A | `views.open` modal | Modal-based helper for static-hosted demos. |
| R-006 | Escalation lifecycle update | `new_state IN {expired, claimed, completed}` | Payload 3 | `#escalations` | `chat.update` then fallback `chat.postMessage` | Lifecycle always overrides base notification rules. |
| R-007 | First SLA miss rebroadcast | `new_state=expired` AND `sla.rebroadcast_count=0` | Payload 1 + Payload 2 | same as source | `chat.postMessage` | Broadcast + visible expired state card. |
| R-008 | Meeting booked from AI agent | `outcome=meeting_booked` | Payload 2 | `Lead Feed` (`C0B25U5UB7C`) | `chat.postMessage` | Completed state card in lead feed channel. |
| R-009 | Grouped async email assignment | `event_type=async_escalation_batch` AND `item_count>1` | Payload 3 | `#escalations` | `chat.postMessage` | Uses native `carousel` with per-card actions. |
| R-010 | Meeting booked celebratory lead-feed card | `trigger_type=meeting-booked` | Payload 1 | `Lead Feed` (`C0B25U5UB7C`) | `chat.postMessage` | No SLA logic. CTA: `Meeting Prep`, `Ask Slackbot`. |
| R-011 | Real-time signal alert | `trigger_type=real-time-signal-alert` AND `signal IN {positive_reply, pricing_page, link_clicked}` | Payload 1 | `Lead Feed` (`C0B25U5UB7C`) | `chat.postMessage` (always — owner mention in headline indicates ownership) | Lead Feed routing. CTA: `Open Inbox`, `Ask Slackbot`, `Pass`. SLA per signal: Positive Reply 4h with static-deadline expiry flip; Pricing Page (live) 2 min ticking with AI handoff at expiry; Link Clicked no SLA. See payload catalog SLA matrix. |
| R-012 | Email approval carousel | `trigger_type=email-approvals` AND `item_count>=1` | Payload 1 (carousel variant) | `Lead Feed` (`C0B25U5UB7C`) | `chat.postMessage` | Per-card actions: `Approve & Send`, `Review`, `Deny`. Review opens edit modal. |
| R-013 | Personalization DM prompt | `trigger_type=set-online-prompt` | Payload 2 (DM variant) | DM (resolved per recipient) | `conversations.open` then `chat.postMessage` | Sent as Slackbot via `username` + `icon_emoji` overrides. Multi-recipient delivered in parallel. CTA: `Yes`, `No`. |

## State Transition Guardrails

Allowed transitions:

- `pending -> claimed`
- `claimed -> completed`
- `pending -> expired`
- `expired -> claimed` (optional recovery path)

If a transition is invalid, do not send and log `invalid_state_transition`.

## Idempotency and Deduplication

To prevent duplicate messages, use:

- `idempotency_key = event_id + escalation_id + (new_state or state)`

If key already processed, skip send and log `duplicate_event_skipped`.

## Delivery Fallback Rules

For Payload 3 lifecycle updates:

1. If `message_ts` exists, try `chat.update`.
2. If update fails (`message_not_found`, `channel_not_found`, or similar), fallback to `chat.postMessage`.
3. Always record delivery attempt result in telemetry.

For Payload 1 assigned escalations:

1. Initial post uses `chat.postEphemeral` for assigned user only.
2. `pass` triggers public `@here` broadcast to `#escalations`.
3. SLA timeout posts public broadcast if still pending.

For Payload 2:

1. Always include `View` (opens `salesforce.com` or configured URL).
2. Always include `Ask Slackbot` (modal flow).
3. Auto-post thread summary whenever Payload 2 is created.

For Payload 3 grouped async emails:

1. Use native Slack `carousel` + `card` blocks.
2. Per-card actions are `Draft Reply` and `Pass`.
3. `Pass` applies to the selected card/escalation only.
4. Auto-post thread summary whenever Payload 3 is created.

## Telemetry Expectations

Record at minimum:

- `routing_rule_id`
- `payload_id`
- `target_channel`
- `delivery_method`
- `delivery_ok`
- `delivery_error` (if any)
- `idempotency_key`

## Runtime Enforcement Recommendation

Before any Slack API send:

1. ensure route resolved to `routing_rule_id`
2. ensure resolved `payload_id` in `{payload-1,payload-2,payload-3}`
3. block send if either value is missing

## Open Decisions

- Rebroadcast cap after first SLA miss (recommended initial cap: 2 total broadcasts).
- Whether meeting-booked should also mirror into `#escalations`.
- Whether SMS and email should diverge in action sets for Payload 1.

## Related

- `docs/strategy/03-slack-payload-catalog.md`
- `docs/strategy/02-slack-payload-policy.md`
- `docs/use-cases/UC-005-async-escalation-notification.md`
