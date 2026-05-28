# Slack Payload Editing Playbook

This guide explains exactly where to edit content, formatting, and buttons for each Slack use case in this prototype.

If message copy/format is inconsistent across use cases, start here.

## 1) Architecture In Plain English

The system has 3 layers:

1. **Use case UI (`use-cases.html`)**
   - Defines visible cards and buttons in the browser.
   - Maps each use case card ID to a backend `trigger_type`.
2. **Routing contract (`app.py`)**
   - Validates every `trigger_type` against `PAYLOAD_ROUTING_MAP`.
   - Enforces that each send uses only `payload-1`, `payload-2`, or `payload-3`.
3. **Payload builders + Slack actions (`app.py`)**
   - Builders define exactly what appears in Slack (copy, sections, buttons, context rows).
   - Interactivity handler defines what each button does.

If you only change one layer (for example, only changing a use case card title), Slack payload content may still come from backend builders and look unchanged.

## 2) Source Of Truth By Editing Need

### A) Change copy/format in Slack messages

Edit payload builder functions in `app.py`:

- `"_build_live_lead_ephemeral_blocks"` -> payload-1 live/webchat/call style
- `"_build_real_time_signal_alert_blocks"` -> real-time signal cards
- `"_build_webchat_escalation_blocks"` and `"_build_webchat_broadcast_blocks"` -> escalation + broadcast variants
- `"_post_meeting_booked_payload1_message"` -> meeting-booked payload-1
- `"_build_payload2_blocks"` -> payload-2 lifecycle/outcome cards
- `"_build_payload3_blocks"` -> payload-3 grouped/async cards
- `"_build_email_approval_blocks"` -> email-approval carousel cards

### B) Change which payload a use case uses

Edit:

- `PAYLOAD_ROUTING_MAP` in `app.py`
- `triggerTypeForUseCase(...)` in `use-cases.html`
- `docs/strategy/04-slack-routing-rules.md` table

All 3 should stay in sync.

### C) Change button labels/order/styles

Edit button objects in payload builders (`"type": "button"` sections) in `app.py`.

Then confirm action behavior exists in `_handle_slack_interactivity`:

- e.g. `claim_live_lead`, `pass_live_lead`, `ask_slackbot_live_lead`, `takeover_broadcast`, `generate_email_draft`, etc.

If you add a new `action_id` in UI without adding handling logic, button clicks will not behave correctly.

## 3) Why Formatting Seems Inconsistent

This project has multiple payload builders and multiple trigger paths (use-case page, webchat, broadcast, lifecycle updates).  
A format tweak in one builder does not automatically apply to others.

Typical mismatch pattern:

- You update payload-1 in one function.
- Another use case uses payload-2 or payload-3 (or a different payload-1 variant function).
- Slack output looks "old" for that path.

Fix: identify the specific builder used by that trigger, then update all sibling builders that should share the pattern.

## 4) Safe Workflow For Edits

Use this checklist each time:

1. Pick a single use case to change.
2. Confirm its `trigger_type` in `use-cases.html` (`triggerTypeForUseCase`).
3. Confirm routing contract in `PAYLOAD_ROUTING_MAP`.
4. Edit the correct payload builder in `app.py`.
5. If buttons changed, verify `_handle_slack_interactivity` supports each `action_id`.
6. Restart local server and send a **new** Slack message (old messages may not reflect new format).
7. Repeat for other use cases that should share the same visual pattern.

## 5) Quick Map: Use Case Card -> Backend Trigger

Defined in `use-cases.html` (`triggerTypeForUseCase`):

- `live-webchat-escalation-notifications` -> `webchat-live`
- `live-call-escalation-notifications` -> `live-call`
- `async-escalation-notification` -> `email-async`
- `async-batch-escalation-notification` -> `async-batch`
- `queue-broadcast` -> `queue-broadcast`
- `fallback` -> `fallback`
- `meeting-booked-handoff` -> `meeting-booked`
- `qualified-handoff` -> `qualified-handoff`
- `real-time-signals` -> `real-time-signal-payload2`
- `soft-escalation` -> `soft-escalation`
- `vip-account-known-match` -> `vip-known-account`
- `email-escalated-ai-reply` -> `email-escalated-ai-reply`

## 6) Recommended Editing Strategy

If your goal is "consistent content and formatting across all use cases":

1. Define one canonical shape per payload family in `docs/strategy/03-slack-payload-catalog.md`.
2. Make each builder conform to that shape (especially payload-1 variants).
3. Keep copy constants shared where possible (header pattern, summary heading, button order).
4. Treat `app.py` payload builders as runtime truth; treat docs as policy truth.

## 7) Related Docs

- `README.md`
- `docs/strategy/02-slack-payload-policy.md`
- `docs/strategy/03-slack-payload-catalog.md`
- `docs/strategy/04-slack-routing-rules.md`

