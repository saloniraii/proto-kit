# Agent Instructions for Slack Prototype

This file defines implementation guidance for AI-assisted changes in this prototype, with emphasis on **payloads**, **UI design fidelity**, and **safe iteration patterns**.

## Scope

- Applies to files in `app-shell/slack/`.
- Primary goal: maintain a high-fidelity Slack-like experience for the sales-agent demo flows.
- Default behavior: preserve current UX unless a change request explicitly asks for redesign.

## Core Principles

- Keep changes **modular** and channel/platform scoped where possible.
- Prefer **incremental enhancements** over broad rewrites.
- Reuse existing components before introducing new primitives.
- Keep interactions deterministic for demo reliability.
- Use only **fictitious data** in UI payloads and examples.

## Payload Guidance

Use explicit, typed payloads for all simulated event flows.

### 1) Channel Message Payloads

For channel-specific custom messages (for example `my-lead-escalations`), include:

- sender metadata (`name`, optional sender tag like `APP`)
- message timestamp
- rich content body sections (headline, metadata row, summary, actions)
- references/markers (`[1]`, `[2]`) as plain text unless interactive behavior is requested

Recommended shape:

```ts
type EscalationMessagePayload = {
  sender: { name: string; tag?: string; avatarSrc: string };
  timestamp: string;
  headline: string;
  mention?: string;
  meta: {
    lead: string;
    session: string;
    topic: string;
    sentiment: string;
  };
  summary: {
    text: string;
    bullets: string[];
  };
  actions: { primary: string; secondary: string };
  timerLabel?: string;
};
```

### 2) Notification Payloads

For desktop-style notifications:

- keep payload minimal and explicit
- include a target route/action
- support clickable transition into Slack context

Recommended shape:

```ts
type DesktopNotificationPayload = {
  appLabel: string;
  title: string;
  body: string;
  timestampLabel: string;
  target: {
    platform: 'slack';
    channelId: string;
  };
};
```

### 3) Lead Record Payloads

For side panel details, use `LeadDetailData` (existing type) and keep fields stable:

- `name`, `company`
- lifecycle values (`status`, `statusColor`, `owner`)
- provenance (`leadSource`, `createdDate`)
- optional context (`notes`, `email`, `title`, etc.)

## Design Guidance

### 0) Native Slack UI mandate (required)

All Slack-surface UI in this prototype must look and feel native to Slack:

- Use Slack-like typography scale and rhythm (avoid oversized marketing-style type in channel/thread views).
- Match Slack spacing density, row height, border radii, and divider behavior.
- Follow Slack interaction affordances (hover, focus, active, pressed, selected).
- Prefer Slack-like composition patterns (message kit, thread panel, Block Kit-style sections/actions).
- Keep controls and metadata compact; primary reading text should feel like standard Slack message body.
- If uncertain, optimize for "indistinguishable from Slack app shell" over custom visual expression.

Definition of done for visual fidelity:

- At a glance, the view should read as a Slack surface, not a custom web page.
- No unusually large text blocks in message/thread/list surfaces unless intentionally part of authored message content.
- Buttons, pills, and table/list rows should follow Slack density and hierarchy.

### 1) Fidelity

- Match Slack-like spacing and hierarchy closely.
- Keep typography and spacing token-based.
- Favor subtle visual polish (contrast, hover, depth) over decorative effects.

### 2) Tokens and Styling

- Use existing `--dt_*` tokens.
- Avoid hardcoded px/hex values unless no token exists and it is necessary for visual parity.
- Prefer CSS modules for component styling.
- Avoid large inline style objects for reusable surfaces; prefer co-located CSS modules for consistency/reviewability.

### 3) Layout Safety

- Prevent viewport bleed:
  - use bounded heights for platform containers
  - avoid negative offsets that can clip composer/footer
- Keep message composer and bottom content stable under resize.

### 4) Interaction Rules

- Name/@mention clicks should open profile panel when expected by channel behavior.
- Work-item cards can open channel-specific side panels.
- Cross-platform transitions should go through shared context state (not ad hoc globals).

## Modularity Pattern

For channel-specific experiences, follow this structure:

- `*-header.tsx`
- `*-messages.tsx`
- `*-composer.tsx`
- `*-space.tsx` (orchestrator)
- optional scoped side panel wrappers (`*-lead-panel.tsx`)

This keeps Slack-wide components reusable while enabling isolated iteration per channel.

## QA Checklist (Before Completion)

- Build succeeds (`npm run build:preview`).
- No lint errors in changed files.
- Platform switch behavior still works.
- Notification click routes to intended Slack channel.
- Composer remains fully visible (no bottom bleed).
- Message area aligns correctly above composer.
- Profile panel and lead panel behaviors do not conflict.
- New/updated Slack surfaces pass a visual sniff test for native Slack fidelity (font scale, spacing, density, controls).

## Out of Scope

- Real backend integration
- Live Slack API/event hooks
- Production auth/session handling

This prototype is intentionally deterministic and mock-data driven.
