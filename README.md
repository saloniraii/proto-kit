# slack — Slack prototyping app shell

A high-fidelity, **client-only** recreation of the Slack desktop UI for prototyping Slack product ideas fast. **React 19 + TypeScript + Vite + Tailwind v4**, styled entirely with Slack's canonical **`--dt_*` design tokens**, and shipped with a committed **Claude Code tooling layer** (skills, reviewer agents, rules, a hook, and MCP) so AI-assisted edits stay on-token and on-architecture.

> This repo is the **`slack` app shell** consumed by [`proto-kit`](https://git.soma.salesforce.com/scg-design-engineering/proto-kit) for code-based prototyping. It also runs standalone with the steps below.

## Quick start

```bash
npm install
npm run dev        # dev server at http://localhost:5173
```

```bash
npm run build          # tsc -b && vite build (type-checked production build)
npm run build:preview  # sub-path-portable build, skips tsc (previews shouldn't gate on type errors)
npm run preview        # serve the build locally
npm run lint           # eslint
```

New to the repo? **Read [`DESIGNER_GUIDE.md`](./DESIGNER_GUIDE.md)** — the full reference for the MCP servers, skills, rules, agents, design tokens, and component conventions.

## What's in here

- **The Slack desktop shell** — top nav, tab rail, channel sidebar, channel/message views, composer, and a lead detail panel. All client-side, driven by hardcoded mock data — no backend, no persistence.
- **Scripted Slackbot & Skillsbot onboarding** — a click-through CRM-onboarding conversation (welcome → recommended next steps → "tell me about your business" / "build your pipeline" / "research your accounts") with Block-Kit-style rich blocks (Sales Tracker, Email Draft, Account Brief, …). It's **scripted and deterministic** — great for repeatable demos, *not* LLM-backed.
- **Canonical Slack design tokens** — 300+ tokens (≈20 color palettes, light + dark Aubergine) auto-generated from Slack's `slack/design-tokens` repo. Defined as CSS custom properties under `src/styles/design-tokens/`.
- **Feature-based architecture** — components are organized by feature (matching the webapp), not atomic design.

## Claude Code tooling

The reason this shell stays consistent as you (or Claude) build on it. Full details in [`DESIGNER_GUIDE.md`](./DESIGNER_GUIDE.md); in short:

| Kind | What |
|---|---|
| **Skills** (`/`) | `/new-component` (scaffold a component end-to-end), `/figma-to-code` (Figma URL → on-token component), `/css-styleguide` (token + pattern reference) |
| **Agents** (on demand) | `design-token-reviewer` (flags hardcoded color/spacing/type/radius), `component-pattern-reviewer` (file structure, imports, props, architecture) |
| **Rules** (auto, on edit) | `css-modules`, `component-imports`, `component-architecture` — enforce CSS modules + `--dt_*` tokens, absolute imports, and webapp hierarchy patterns |
| **Hook** (auto, on write) | `check-inline-styles.py` warns when a `.tsx` file accumulates inline `style={{…}}` |
| **MCP** | `tinyspeck-design-tokens` + `tinyspeck-icons` (`.mcp.json` via `npx`, or the hosted `design-tokens@slack-claude-code-plugins` plugin) — Claude resolves the exact token/icon by name |

So "make the background the primary hover color" becomes `var(--dt_color-base-pry-hover)`, and "add a pin icon" resolves to the real Slack icon — no guessing.

## Architecture & conventions

- **Components** live in `src/components/<feature>/` (flat by feature: `channel-sidebar`, `message-pane`, `composer`, `slackbot-conversation-view`, …). Design-system primitives live in `src/lib/slack-kit/` (`svg-icon`, `tag`, `button`, `tooltip`, …).
- **Each component** is a `.tsx` + co-located `.module.css` pair; props interface named `ComponentNameProps`.
- **Styling** is **CSS modules only** with `--dt_*` tokens — no inline styles (except dynamic CSS vars), no hardcoded colors/spacing/type. Hover/active states live in CSS, not JS.
- **Imports** use absolute aliases — `@slack/components/*` and `@lib/slack-kit/*` (defined in `tsconfig` `compilerOptions.paths`, which Vite reads natively) — never `../../` across component boundaries; CSS-module imports stay relative.
- **Design tokens** are in `src/styles/design-tokens/`: `global.css` (light + palettes), `dark.css` (dark overrides), plus `breakpoints.css`, `fonts.css`, `theme.css`. **Generated — don't hand-edit.**

### Before you commit

- [ ] No inline `style={{}}` (except dynamic CSS vars)
- [ ] Colors / spacing / typography use `--dt_*` tokens
- [ ] Each component has a `.tsx` + `.module.css` pair
- [ ] Imports use `@slack/components` / `@lib/slack-kit` (not relative `../`)
- [ ] Hover/active states in CSS
- [ ] `npx tsc --noEmit` passes; visually checked at `localhost:5173`

## Visual specs

`visual-specs/` holds Figma-exported reference PNGs (nav bar, sidebar, view header, composer, conversation, Slackbot conversation, detail/entity spec sheets) with an `INDEX.md` cataloging each and its key measurements — ground-truth targets for fidelity checks.

**Figma sources:** [Foundations Kit](https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit) · [Desktop Kit](https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/%E2%9C%85-Desktop---Slack-Kit) · [Slack Icons](https://pages.slack-github.com/slack/icons/)

## Building & sharing a preview

`npm run build:preview` produces a **sub-path-portable** bundle (relative asset paths, base overridable via `VITE_BASE_PATH`) and **skips the `tsc` type-check** so a preview always renders even with in-progress type errors (the full `npm run build` stays type-checked). This repo **builds but does not publish** — there is no `deploy` script. When run as the `slack` shell inside proto-kit, publishing is handled by proto-kit's `publish-preview` flow.

## Slackbot AI (optional)

The Slackbot panel works in **demo mode** out of the box (scripted replies, no network). To enable live AI replies:

1. Get a key from https://eng-ai-model-gateway-oidc.sfproxy.devx-preprod.aws-esvc1-useast2.aws.sfdc.cl/ (SSO → Generate Key)
2. `cp .env.example .env` and paste your `sk-` key
3. Connect to Salesforce VPN
4. `npm run dev`

See `.env.example` for full details.

## Tech stack

`react@19` · `react-dom@19` · `typescript` · `vite@8` · `tailwindcss@4` · `classnames` · `react-markdown` · `eslint`. Client-only — no backend or datastore. Optional LLM via Salesforce's internal gateway (dev proxy only).
