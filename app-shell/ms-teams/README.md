# ms-teams — Agentforce Sales in Microsoft Teams prototyping shell

A high-fidelity prototype of the **Microsoft Teams** desktop client (Vite + React 19 + TypeScript + Tailwind v4 + **Fluent UI v9**) with a Salesforce **Agentforce / Coworker** selling experience embedded inside it — in-channel agent chat, a Microsoft Copilot pane, and a Salesforce app tab. It lets designers and PMs explore "CRM power natively inside Teams" without standing up any backend.

> This repo is the **`ms-teams` app shell** consumed by [`proto-kit`](https://git.soma.salesforce.com/scg-design-engineering/proto-kit) for code-based prototyping — the third shell alongside [`lex-slds`](https://git.soma.salesforce.com/scg-design-engineering/lex-slds) and [`slack`](https://git.soma.salesforce.com/scg-design-engineering/slack). It also runs standalone with the steps below.

## Who this is for

- Designers, PMs, and engineers exploring how Salesforce shows up **inside Microsoft Teams** — the "headless experience" direction where CRM data and an Agentforce coworker live in the tool reps already use.
- Anyone who wants a fast, backend-free environment to click through the Teams + Agentforce flows and iterate on them.

## Quick start

```bash
npm install
npm run dev      # dev server at http://localhost:5174
```

Build and preview a production bundle:

```bash
npm run build            # tsc -b + vite build (typechecked)
npm run build:preview    # vite build only — the sub-path-portable bundle proto-kit publishes
npm run preview          # serve the built bundle locally
npm test                 # vitest (guard tests — see "Tests")
npm run lint             # eslint
```

> **Node ≥ 20.** No credentials, VPN, or internal registry required — every dependency is public-npm (`@fluentui/*`, `@tableau/embedding-api-react`, `react`). If `npm install` 404s on `@tableau/api-shared-js`, your machine's global `~/.npmrc` is routing to an internal Nexus proxy; add a project `.npmrc` with `registry=https://registry.npmjs.org/` (see [Troubleshooting](#troubleshooting)).

## What's in here

This isn't a blank shell — it's a working, scripted Agentforce-in-Teams prototype:

- **Full Teams chrome** — title bar + search, the left **app rail** (Activity, Chat, Calendar, OneDrive, Copilot, Calls, Salesforce, Apps), and a main stage, all matched to the Fluent 2 / Teams UI Kit. Entry point is `src/shell/TeamsChrome.tsx`; navigation state lives in `src/shell/nav.ts` + `src/shell/MainStage.tsx`.
- **The Salesforce app inside Teams** (`src/shell/SalesforceAppStage.tsx`) — a Lists / Chat / Tableau / Notifications tab strip. **Lists** is the landing surface; **Chat** is the Agentforce/Coworker conversation.
- **The Agentforce "Coworker" agent** (`src/shell/AgentforceStage.tsx`) — scripted prompts ("Show my top 5 leads", "Pull my open opportunities", "Draft a new opportunity") that render a thinking indicator (`src/shell/agentforceThinking.tsx`) followed by adaptive record cards. Replies are **mocked** by default (`src/lib/agent/mockAgentClient.ts`).
- **Cross-surface flows** — the same agent appears in a Teams channel, the Copilot rail, and the Salesforce app tab; plus record unfurls/mentions, an Activity notification feed, and a Calendar.
- **Tableau embed + unfurl** (optional, off by default) — paste Tableau Cloud links to preview dashboards; see [Optional integrations](#optional-integrations).

### One variant, on purpose

The upstream source (`christy-fair/msteamsintegration`) shipped **six deployed demo variants** (Accenture, Sales Demo, MVP, Closed Pilot, GA, Post-GA) selected by a `DEMO_VARIANT` env var, fronted by a splash "cover page" and an in-app "garage door" variant switcher. **This shell is deliberately collapsed to the single GA / Coworker (`gadesign`) lens** so it behaves like a clean product surface, not a demo-delivery deck. The splash, the variant switcher, the whole `DEMO_VARIANT` machinery, and the experimental "Coworker v2" thinking system were removed during the port (see [For future Claude sessions](#for-future-claude-sessions)).

## Project structure

```
ms-teams/
├── index.html                    ← app entry; base is './' for sub-path hosting
├── vite.config.ts                ← base:'./', react + tailwind + tableau-unfurl dev plugin
├── src/
│   ├── main.tsx  App.tsx         ← React root; App wraps everything in Fluent's teamsLightTheme
│   ├── shell/                    ← the whole prototype (~90 components)
│   │   ├── TeamsChrome.tsx        ← top-level chrome + nav orchestration (the entry to read first)
│   │   ├── nav.ts                 ← app-rail nav ids + routing
│   │   ├── MainStage.tsx          ← routes the selected nav item to its stage
│   │   ├── AppRail.tsx            ← left icon rail
│   │   ├── SalesforceAppStage.tsx ← the Salesforce-in-Teams app (Lists/Chat/Tableau/Notifications)
│   │   ├── AgentforceStage.tsx    ← the Coworker agent conversation + scripted flows
│   │   ├── agentforceThinking.tsx ← the "Agentforce is thinking…" indicator (v1 — the one we keep)
│   │   ├── chatThreads.ts         ← seeded chat/channel data
│   │   └── …                      ← record cards, modals, stages for each surface
│   ├── lib/
│   │   ├── agent/                 ← agent client: mock by default, real backend via VITE_AGENT_BASE_URL
│   │   └── tableauCloud*.ts       ← Tableau URL parsing / unfurl core
│   ├── assets/                   ← Teams + Salesforce logos, icons
│   └── __tests__/                ← guard tests (see below)
├── scripts/__tests__/            ← build-contract test (no root-absolute assets)
├── AGENTS.md                     ← Figma design sources + branch discipline (read before UI work)
└── CODEOWNERS
```

## How it fits into proto-kit

proto-kit is a monorepo of throwaway prototypes. App shells live under `app-shell/` and switch representation by branch:

- On proto-kit **`main`**, `ms-teams` is a **git submodule** pinned to this repo's `main` (a pointer only — no vendored code).
- On a proto-kit **project branch (`p/<project>`)**, the submodule is converted to a **git subtree** (real, editable files) so a prototype can diverge freely.

The only contract proto-kit relies on is one script: **`build:preview`** must emit a **sub-path-portable `dist/`** (assets referenced relatively, via `base: './'`), because proto-kit publishes every shell under a nested URL like `…/proto-kit/<project>/<rev>/ms-teams/`. A build with root-absolute asset URLs (`/assets/…`) would 404 there — the [`scripts/__tests__/no-absolute-assets.test.mjs`](scripts/__tests__/no-absolute-assets.test.mjs) guard exists to prevent exactly that regression. proto-kit consumes `lex-slds`, `slack`, and `ms-teams` uniformly — it only needs each shell's `dist/`, never how it was produced.

You don't publish from this repo. **Publishing lives only in proto-kit** (its `publish-preview` flow) — this shell ships no `deploy` script and no `gh-pages` dependency.

## Contributing

1. **Branch off `main`.** Keep `main` as the clean, canonical GA/Coworker shell.
2. **Match the design source before large visual changes.** The canonical Figma frames (Teams UI Kit file key + node ids) are in [`AGENTS.md`](AGENTS.md); prefer the Figma MCP `get_design_context` over ad-hoc guesses.
3. **Stay single-variant.** Do not reintroduce the `DEMO_VARIANT` switcher, a splash/cover page, or per-variant gating — the shell is intentionally one lens. Add features to the GA/Coworker surface directly.
4. **Keep the build contract green.** `npm run build:preview` must succeed and produce a `./`-relative `dist/`. Run `npm test` — the guard tests below must stay green.
5. **No secrets in the client.** Agent keys and Tableau tokens belong in env + a dev proxy, never committed.
6. **Open PRs against this repo's `main`.** To land a new pin into proto-kit, bump the `app-shell/ms-teams` submodule on a proto-kit `bootstrap/*` branch (see proto-kit's `docs/workflows/`), don't push proto-kit changes from here.

### Tests

`npm test` runs [vitest](https://vitest.dev). The suite is intentionally small and **characterization-focused** — it locks the stripped end-state so it can't silently regress:

- `src/__tests__/boot-surface.test.tsx` — the app boots to the Teams surface with **no splash** and **no demo-links header**.
- `src/__tests__/single-variant.test.ts` — the `demoVariant.ts` machinery is gone (single-variant invariant).
- `src/__tests__/coworker-v1-only.test.tsx` — the v1 thinking bubble ships; `agentforceThinkingV2` does not.
- `scripts/__tests__/no-absolute-assets.test.mjs` — the built `dist/` has zero root-absolute asset URLs (the proto-kit build contract). Run `npm run build:preview` first.

## Optional integrations

**Live agent backend** — replies are mocked by default. Set `VITE_AGENT_BASE_URL` to a backend exposing `POST /chat` with `{ "messages": [...] }` → `{ "role": "assistant", "content": "..." }`. Keep production keys server-side.

**Tableau Cloud embed + unfurl** (off by default) — paste Tableau Cloud view links (`/t/{site}/views/{workbook}/{view}`) on an allowlisted host; prototype links like `https://tableau.next/metric/...` work offline against hardcoded mock content in `src/shell/tableauMockExamples.ts`.
- `VITE_TABLEAU_EMBED_ENABLED=true` — load live `<tableau-viz>` embeds (requires Connected App auth on your Tableau site).
- `VITE_TABLEAU_ALLOWED_HOSTS` — comma-separated hosts (optional `*.suffix.com`); if unset and embed is on, `*.online.tableau.com` is accepted unless `VITE_TABLEAU_TRUST_CLOUD_HOSTS=false`.
- `npm run dev` serves `GET /api/tableau/unfurl?url=` (path-derived titles, no PAT). The static `preview` build has no API route.

## Fonts

UI targets **Segoe UI** (present on Windows); on macOS the stack falls back to system UI fonts.

## Troubleshooting

- **`npm install` fails with a 404 on `@tableau/api-shared-js@1.277.0`.** That package is a *bundled* dependency of `@tableau/embedding-api` (shipped inside its tarball), not published standalone. The failure only happens when npm tries to re-resolve it against a broken registry — i.e. your global `~/.npmrc` points at an internal Nexus proxy. Fix: create a project `.npmrc` with `legacy-peer-deps=true` and `registry=https://registry.npmjs.org/`, then reinstall. A clean public-npm install resolves the whole tree.
- **Avatar shows initials instead of a photo.** The seller avatar references a Figma-exported asset URL that expires; it degrades to initials by design. (Tracked for cleanup — inline the asset or drop it.)

## For future Claude sessions

Rapid-context breadcrumbs — read these before deep work:

- **Read [`AGENTS.md`](AGENTS.md) first** for the canonical Figma sources (Teams UI Kit file key `8GWf5snLniyveqeJ4oOn0v`, node `10320:831825`) and branch discipline.
- **Entry point for the code:** `src/shell/TeamsChrome.tsx` → `MainStage.tsx` → per-surface stages. The Agentforce/Coworker logic is in `AgentforceStage.tsx` + `agentforceThinking.tsx`.
- **Provenance:** forked (full history) from `christy-fair/msteamsintegration` — **not** `christy-fair/264teamsintegration`, which is an empty redirect stub. The port to this repo (W-23069580) stripped it from a 6-variant demo deck to a single GA/Coworker shell.
- **"Coworker" = a July-2026 rebrand of the Agentforce agent** (virtual-teammate framing), not a separate product. The June MVP was branded "Agentforce."
- **What was removed and must not return** (the single-variant invariant): `src/shell/demoVariant.ts` (the `DEMO_VARIANT`/`showFor` machinery), `src/shell/DemoLinksMenu.tsx` (the garage-door variant switcher), `src/shell/CoverPageModal.tsx` + `scripts/write-landing-page.mjs` (the splash), `src/shell/agentforceThinkingV2.tsx` (experimental "Coworker v2" thinking), and `VARIANT_DIVERGENCES.md`. The `build:<variant>` / `build:all` / `deploy` scripts were also removed.
- **Known dead code slated for a follow-up cleanup** (compiles, harmless, unreferenced): `src/shell/AgentforceOpportunityRecordDetailCard.tsx` (orphaned when the MVP branches were folded) and the permanently-`false` "armed" path in `SalesforceAppStage.tsx`. A handful of comments still cite the deleted `VARIANT_DIVERGENCES.md`.
- **proto-kit git workflow is NOT defined here.** Per proto-kit's `CLAUDE.md` rule #8, this repo's `AGENTS.md`/`.cursor` guide *UI building*, not branch/PR rules — those live in proto-kit's root `CLAUDE.md` and `docs/workflows/`.
