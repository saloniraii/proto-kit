# Slack Experience Foundation

## Purpose

Define the shared UX and content foundation for the Slack Agent experience so all use cases feel consistent, scannable, and actionable.

This file is the source of truth for:
- naming and connected app framework details
- design principles
- message anatomy
- status/priority language
- environment targeting conventions

Use case-specific logic belongs in `docs/use-cases/UC-*.md`.

## Experience Name and Voice (Connected App in Slack)

- **Framework:** implement a new connected app in the org
- **Working name for connected app:** `Salesforce`
- **Icon for connected app:** use the Salesforce cloud logo
- **Agent persona (default):** `Alex` (helpful, concise, operationally clear)
- **Tone:** calm, direct, low-jargon, action-oriented
- **Primary audience:** sellers and queue managers operating under SLA pressure

### Voice Rules

- Lead with what happened, then what action is needed.
- Prefer short labels over long prose.
- Avoid marketing language in operational messages.
- Use explicit next-step verbs: `Accept`, `Reply`, `Pass`, `Escalate`, `Reassign`.

## Core Design Principles

1. **Scannable first**  
   A user should understand priority, status, and required action in under 3 seconds.

2. **Action over explanation**  
   Every high-priority message should contain a clear primary action.

3. **State is explicit**  
   Every use case should map to a visible lifecycle state.

4. **Consistency across use cases**  
   Shared interaction patterns should be reused, not reinvented.

5. **Graceful fallback**  
   If a rich interaction fails (modal/button/interactivity), provide a fallback link/path.

## Message Anatomy Standard

All Slack runtime messages should follow this order.
Never show anything in the message that is not intended for a real user to see (for example, do not show `Variants`).

1. **Header:** event type (for example, `Live Escalation`, `Async Escalation`)
2. **Key fields:** lead/account, priority, SLA, reason
3. **Context block:** compact summary and signal evidence
4. **Action row:** primary action first, secondary actions after
5. **State footer/context:** current state + timestamp

### Required Fields by Default

- Use case name
- Priority (`P0`-`P3`)
- Status (`Complete`, `In Progress`, `Flagged`, `Not Started`) for prototype boards
- Lead/account identifier (if available)
- Trigger reason(s)

## Priority and Status Conventions

### Priority Definitions

- **P0:** must support current workflow outcomes; blocks demo confidence if missing
- **P1:** high-value follow-on capability; important but not blocking baseline
- **P2:** enrichment/optimization capability
- **P3:** backlog/future exploration

### Status Definitions

- **Complete:** wired and demonstrably functional in intended environment
- **In Progress:** partially wired or pending one major dependency
- **Flagged:** blocked by decision/dependency/policy risk; reason required
- **Not Started:** not implemented

### Flagged Rule

Any `Flagged` item must include a one-line **Flagged reason**.

## Environment Targeting Conventions

Use cases can target one of two launch destinations:

- **Open Slack Farm:** run against the connected Slack farm called `Slackfarm 1130`
- **Open Fake Slack Proto:** run in contained prototype environment for scripted demos

When rendering use case tiles:
- show target as a badge
- make target the primary open action
- keep `Push to Slack` as a separate explicit action

## Card/Tiles Standard (Use Cases Page)

Each use case tile should include:

- title
- one-line description
- priority badge
- status badge
- target badge
- optional variants list (nested)
- optional flagged reason block
- primary action (`Open Slack Farm` or `Open Fake Slack Proto`)
- secondary action (`Push to Slack`)

Default sort order:
1. Priority
2. Status
3. Alphabetical by title

## Reusable Interaction Patterns

Shared patterns are defined in `docs/strategy/01-workflow-patterns.md` (to be created).

At minimum, all future use cases should align to:
- notification lifecycle pattern
- SLA + expiration pattern
- broadcast + fallback pattern
- pass/reassign pattern

## Collaboration Workflow

- Keep global rules in this file.
- Keep per-use-case implementation behavior in `UC-*` files.
- Update status/priority in use-case index and tile dataset together.
- Log cross-cutting decisions in `docs/strategy/decision-log.md` (recommended).
- Keep payload definitions in `docs/strategy/03-slack-payload-catalog.md`.
- Keep event-to-payload routing in `docs/strategy/04-slack-routing-rules.md`.

## Out of Scope

- backend API details
- code-level implementation specifics
- environment secrets/setup commands

Those belong in engineering docs.
