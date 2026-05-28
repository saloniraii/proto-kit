# Slack Payload Policy

## Purpose

Define enforceable runtime rules so every Slack notification uses an approved payload design.
This policy is implementation-facing and must be applied in code and reviews.

## Scope

Applies to every outbound Slack message posted by this prototype from all entry points:

- use case page triggers
- webchat/agent-driven escalation flows
- rebroadcast and lifecycle transitions
- meeting-booked and lead-feed outcomes

## Non-Negotiable Rule

Every runtime Slack message must map to one and only one approved payload:

- `payload-1`
- `payload-2`
- `payload-3`

Ad-hoc message layouts are not allowed.

## Required Implementation Pattern

1. **Central dispatcher**
   - Trigger/action routes to a payload id (`payload-1|2|3`) before send.
2. **Canonical builders**
   - Slack blocks must be built through approved payload builders only.
3. **Variant builders**
   - Variants of an approved payload (e.g. Payload 1 carousel for approvals, Payload 2 DM for personalization) must reuse the same payload id and call into the same canonical builder.
4. **No direct bypass**
   - Do not construct custom runtime block layouts inline in trigger handlers.
5. **Routing coverage**
   - Every trigger path must appear in `04-slack-routing-rules.md`.
6. **Catalog alignment**
   - Builder shape/content must align with `03-slack-payload-catalog.md`, including the Figma node referenced for each payload.

## Allowed Runtime Fields

Runtime Slack messages may include only:

1. event header
2. use case title
3. priority
4. status
5. target destination
6. concise description (if needed)
7. user-relevant context (lead/account, reason, SLA, summary, sentiment)
8. action controls (buttons/links)
9. lifecycle state context (if applicable)
10. inline source citation markers (`(N)` notation defined in `03-slack-payload-catalog.md`)
11. object attachments (Lead unfurl) for record-anchored messages

## Disallowed Runtime Fields

The following fields are **not** allowed in runtime messages:

- `Variants`
- internal implementation notes
- debug fields
- planning-only metadata
- owner assignment notes intended for builders only

## Runtime Block Order

Preferred order:

1. Header
2. Key fields (priority/status/target)
3. Context
4. Actions
5. Footer/State

## Validation Rules (Pre-Send)

Before posting, payloads should be validated:

1. Reject payload if disallowed labels are present.
2. Reject payload if planning metadata keys are included in visible text blocks.
3. Log a warning/error when policy violations are detected.
4. Reject payload if `payload_id` is missing or not in `{payload-1,payload-2,payload-3}`.
5. Reject payload if no routing rule id is attached to the send context.
6. Reject Payload 1 if any of headline, metadata row, or summary is missing. Object Attachment (Lead unfurl) is deferred to the Salesforce-Slack integration and is not enforced at the prototype level.
7. Reject Payload 2 if headline is missing. State message and actions are situational; Object Attachment is deferred per Payload 1.
8. Reject Payload 3 if the carousel contains zero cards.

### Current Disallowed Label Guard

- `Variants:`

## Presentation vs Planning Split

- Planning-only details (for example variants lists) should stay on the Use Cases page.
- Runtime Slack messages should include only information a real end-user needs to act.

## Documentation Ownership Rules

- `README.md`: top-level contributor entrypoint and process checklist.
- `02-slack-payload-policy.md`: governance and hard constraints.
- `03-slack-payload-catalog.md`: payload contracts and visible block requirements.
- `04-slack-routing-rules.md`: deterministic trigger/action -> payload mapping.

When behavior changes, update all affected docs in the same PR.

## Ownership

- UX owns message clarity and scannability.
- Engineering owns payload enforcement and validation.

## Related

- `docs/strategy/00-slack-experience-foundation.md`
- `docs/strategy/03-slack-payload-catalog.md`
- `docs/strategy/04-slack-routing-rules.md`
