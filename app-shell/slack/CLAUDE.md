# slack — Claude Code project guide

A high-fidelity, **client-only** recreation of the Slack desktop UI for prototyping Slack product ideas. **React 19 + TypeScript + Vite + Tailwind v4** — no backend, no datastore, no LLM. Used as the `slack` app shell in [`proto-kit`](https://git.soma.salesforce.com/scg-design-engineering/proto-kit).

> **Authoritative references — read these first; this file defers to them:**
> - **[DESIGNER_GUIDE.md](./DESIGNER_GUIDE.md)** — the full guide to the MCP servers, skills, rules, agents, design tokens, and component conventions.
> - **`.claude/rules/`** — auto-applied on edit (`css-modules.md`, `component-imports.md`, `component-architecture.md`). These are the *enforced* contract.
> - **[README.md](./README.md)** — overview and getting started.

## Tech stack

- **React 19** + TypeScript · **Vite** · **Tailwind v4**
- Dev server: `npm run dev` → http://localhost:5173
- `npm run build` (type-checked) · `npm run build:preview` (sub-path-portable, skips `tsc`) · `npm run preview` · `npm run lint`

## Architecture — feature-based (NOT atomic design)

- **Feature components** live in `src/components/<feature>/` (e.g. `channel-sidebar/`, `message-pane/`, `composer/`, `slackbot-conversation-view/`). Flat by feature, matching the webapp — there is **no** `atoms/` / `molecules/` / `organisms/` / `templates/`.
- **Design-system primitives** live in `src/lib/slack-kit/` (`svg-icon`, `tag`, `button`, `tooltip`, …).
- Each component is a **`.tsx` + co-located `.module.css` pair**.
- **Files** are kebab-case (`notification-badge.tsx`); **components** PascalCase (`NotificationBadge`); **props interface** `ComponentNameProps` (no `any`).
- **Imports** use absolute aliases — `@slack/components/*` and `@lib/slack-kit/*` (from `tsconfig` `compilerOptions.paths`, which Vite reads natively). Relative imports only for co-located CSS / same-dir siblings — never `../../` across component boundaries.
- **Mock data** lives in `src/data/`. No backend calls.

## Styling contract (enforced by `.claude/rules/` + the hook)

- **CSS modules only.** No inline `style={{}}` except dynamic CSS variables (e.g. an animation delay). A PostToolUse hook (`.claude/hooks/check-inline-styles.py`) warns when a `.tsx` accumulates inline styles.
- **`--dt_*` design tokens for every value** — no hardcoded hex / px / font sizes / weights / radii.
- **Hover / active / focus states in CSS**, not JS event handlers.
- Unsure which token? Ask Claude (design-tokens MCP) or run `/css-styleguide`. Full token tables are in `DESIGNER_GUIDE.md`.

## Design tokens (quick reference)

Tokens live in `src/styles/design-tokens/` (`global.css` = light + palettes + static, `dark.css` = dark overrides) and are **auto-generated from Slack's canonical `slack/design-tokens` repo — do not hand-edit.** Regenerate from upstream to update.

- **Semantic colors:** base `--dt_color-base-pry|sec|ter` (+`-hover`/`-pressed`), surface `--dt_color-surf-*`, container `--dt_color-ctr-*`, content/text `--dt_color-content-pry|sec|ter`, outline/border `--dt_color-otl-*`. Constants `--dt_color-constants-white|black`.
- **Palettes (RGB triplets — wrap in `rgb()`/`rgba()`):** `--dt_color-plt-{palette}-{shade}` across ~20 palettes (gray, tomato, paprika, tangerine, campfire, honeycomb, sunflower, grass, cilantro, mojito, jade, aquarium, lagoon, ocean, indigo, aubergine, sangria, flamingo, rose, horchata) × shades 10–100, e.g. `rgb(var(--dt_color-plt-aubergine-80))`.
- **Type:** `--dt_static_type-size-micro` (12px) → `-headline` (28px); weights `--dt_static_type-weight-base|semibold|bold|black`; families `--font-family-default` / `--font-family-monospace`.
- **Layout:** `--dt_static_space-*` (e.g. `-100` = 16px), `--dt_static_radius-{none|small|base|large|xlarge|rounded}`, `--dt_static_shadow-{sm|base|md|lg|…}`.

> ⚠️ The legacy `--color-*` / `--base-*` / `--content-*` / `--text-*` / `--radius-*` names are **no longer defined** — always use the `--dt_*` tokens above.

## Claude Code tooling

- **Skills:** `/new-component` (scaffold a component end-to-end), `/figma-to-code` (Figma URL → on-token component), `/css-styleguide` (token + pattern reference).
- **Reviewer agents** (on demand, or as part of `/new-component`): `design-token-reviewer`, `component-pattern-reviewer`.
- **MCP:** `tinyspeck-design-tokens` + `tinyspeck-icons` (`.mcp.json` via `npx`, or the hosted `design-tokens@slack-claude-code-plugins` plugin).

See `DESIGNER_GUIDE.md` for how these compose into a quality-gated pipeline.

## Before you commit

- [ ] No inline `style={{}}` (except dynamic CSS vars)
- [ ] All colors / spacing / typography use `--dt_*` tokens
- [ ] Component has a `.tsx` + `.module.css` pair
- [ ] Imports use `@slack/components` / `@lib/slack-kit` (not relative `../`)
- [ ] Hover / active states in CSS
- [ ] `npx tsc --noEmit` passes; visually checked at `localhost:5173`

## What this is / isn't

- **IS:** a high-fidelity Slack UI prototype plus a **scripted (non-LLM)** Slackbot/Skillsbot CRM-onboarding demo — deterministic, repeatable, mock-data-driven.
- **IS NOT:** a real Slack client, a backend/real-time app, or a generic design system.
