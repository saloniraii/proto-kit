# lex-slds — Salesforce Lightning Experience prototyping shell

A local, **zero-platform** environment for prototyping Salesforce (Lightning Experience) UIs with **real platform primitives** — **LWC** (Lightning Web Components), **SLDS 1 & 2**, **lightning-base-components**, and synthetic shadow DOM — on a fast **Vite** dev loop. Built on the **SLDS 2 Starter Kit** (forked from `a-guevara/design-system-2-starter-kit`) and grown into a multi-edition CRM-console prototype.

> This repo is the **`lex-slds` app shell** consumed by [`proto-kit`](https://git.soma.salesforce.com/scg-design-engineering/proto-kit) for code-based prototyping. It also runs standalone with the steps below.

## Who this is for

- Designers, PMs, and engineers prototyping Salesforce UIs locally — before or alongside platform work.
- Anyone who wants a dev environment that behaves like Salesforce (synthetic shadow, global SLDS styles, Lightning Base Components) so the work **ports to Core with minimal rework**.

## Quick start

```bash
npm install      # installs deps and syncs SLDS agent skills (postinstall)
npm run dev      # dev server at http://localhost:5173
```

Build and preview a production bundle:

```bash
npm run build            # node prebuild-icons + vite build
npm run preview          # serve the build locally
npm run build:preview    # sub-path-portable build (hash routing) for static hosting
```

> **Node ≥ 20.** Global SLDS styles resolve from `@salesforce-ux/design-system` (SLDS 1) and `@salesforce-ux/design-system-2` (SLDS 2 / Cosmos) via Vite; see `src/build/slds-loader.js`. Icons for `<lightning-icon>` are generated on `dev`/`build` by `scripts/prebuild-icons.mjs`.

## What's in here

This isn't just a blank shell — it's a working multi-edition CRM prototype you can learn from and extend:

- **Five apps, two chrome modes** — **Standard** and **Service Console** (horizontal context bar) plus three Suite editions — **Starter**, **Pro Suite**, **Freemium** (vertical Suite rail). Defined in `src/apps.config.js`; an App Launcher switches between them. Each app declares its `variant`, `shell`, `edition`, and page list.
- **CRM object pages** — Accounts, Contacts, Leads, Opportunities, and Cases, each with a list page and a detail page built on a shared `ui-record-detail-shell`; plus Home (tiles + spotlight), Quotes, Reports, and Dashboards.
- **Edition gating & freemium teasers** — `src/build/editionGates.js` defines per-edition feature availability and upgrade paths; a family of `ui-*` teasers (locked tabs, page unlock bars, upgrade banners/modals, unlock popovers, welcome mat) demo paywall/upgrade flows without standing up real entitlements.
- **Agentforce / Einstein docked panel** — a LEX docked sidebar (`src/modules/shell/panel/`) hosting an Agentforce landing ("Turn on Agentforce") and Einstein quick actions (demo stubs).
- **Theming** — light/dark and **SLDS 1 / SLDS 2** switching (SLDS 2 is the default), via `src/modules/shell/themeSwitcher/`.
- **Client-side routing** — declarative routes with path params (e.g. `/contacts/:id`) over the History API; no full-page reload.

## Project structure

```
lex-slds/
├── src/
│   ├── modules/
│   │   ├── shell/      # App chrome (shell-*): app/, globalShell/, panel/, themeSwitcher/
│   │   ├── chrome/     # Suite chrome primitives (chrome-*): verticalNav, verticalNavItem
│   │   ├── force/      # Production-shaped primitives (force-*): baseCard
│   │   ├── page/       # Route-level views (page-*): accounts, contacts, opportunities, home, …
│   │   ├── ui/         # Reusable building blocks / SLDS blueprints (ui-*): relatedListCard, recordDetailShell, upgrade*, …
│   │   └── data/       # Plain modules / fixtures, imported as data/* (not LWC tags)
│   ├── build/          # Build wiring (not app UI): generated icons, shims, slds-loader.js
│   ├── apps.config.js  # The 5 apps: variant, shell, edition, pages
│   ├── routes.config.js# Route table (path, component, navPage, navLabel, navIcon, navHighlight)
│   ├── router.js       # Client-side router (History API)
│   └── index.js        # Entry: synthetic shadow → initSldsFromStorage() → mount shell-app
├── scripts/
│   ├── prebuild-icons.mjs   # AOT-compiles LWC icon templates (run on dev/build)
│   └── sync-afv-skills.mjs  # Syncs forcedotcom/afv-library SLDS skills on npm install
├── mcp.json            # Salesforce DX MCP config (auto-picked-up by Claude Code / Cursor)
├── AGENTS.md           # Agent guidelines (SLDS skill + linter workflow, conventions)
├── vite.config.js
└── package.json
```

### Component namespaces

Folder-based namespaces under `src/modules/` define each LWC's tag prefix:

| Folder | Tag prefix | Use for |
|---|---|---|
| **shell/** | `shell-*` | App-shell wiring only (e.g. `shell-app`, `shell-global-shell`, `shell-panel`). |
| **chrome/** | `chrome-*` | Suite chrome primitives (e.g. the vertical nav rail). |
| **force/** | `force-*` | Production-shaped primitives that mirror Core (e.g. `force-base-card`). |
| **page/** | `page-*` | Route-level views, one per URL (e.g. `page-contacts` → `/contacts`). |
| **ui/** | `ui-*` | Reusable building blocks and SLDS blueprint implementations (e.g. `ui-related-list-card`). |
| **data/** | — | Plain modules (fixtures), imported as `data/<name>`. Not LWC tags. |

Add new components under **page/** or **ui/**. Keep app-shell wiring in **shell/**. Don't add a `lightning/` folder under `src/modules`, and don't add files under `src/build/lightning-icon/shims/` except the checked-in icon overrides.

## Adding to the app

**Add a page:** create `src/modules/page/<name>/` (→ `page-<name>`), add a route in `src/routes.config.js`, then import and register the component in `src/modules/shell/app/app.js` (`ROUTE_COMPONENTS`). `src/router.js` needs no edits. For a child route under an existing tab (e.g. `/contacts/:id`), use `navHighlight: '<parentNavPage>'` instead of `navPage`.

**Add a reusable component:** create `src/modules/ui/<name>/` and use it as `<ui-<name>>`.

**Modals:** extend `LightningModal` from `lightning/modal`; copy `src/modules/ui/demoModal/` as your starting point (header/body/footer slots, open via `MyModal.open({ size, label })`). Don't hand-roll raw `slds-modal` markup.

**Forms:** use Lightning Base Component inputs (`lightning-input`, `lightning-combobox`, `lightning-radio-group`, `lightning-textarea`, `lightning-select`) — not raw `<input>`/`<select>`/`<textarea>`.

## AI tooling (Claude Code, Cursor, Copilot)

This repo is set up so an AI assistant produces **SLDS-correct** code instead of improvising CSS:

- **`mcp.json`** auto-configures the [Salesforce DX MCP server](https://www.npmjs.com/package/@salesforce/mcp) (`code-analysis` + `lwc-experts` toolsets, plus the `guide_design_general` and `guide_figma_to_lwc_conversion` tools). No setup — it runs via `npx` on demand. Use it selectively for LWC-framework / platform questions.
- **`AGENTS.md`** is the contract: **read `.agent/skills/afv-library/applying-slds/SKILL.md` before any UI work**, follow the LBC → blueprint → styling-hook → custom-CSS hierarchy, and **run the SLDS linter on every changed file**.
- **afv-library SLDS skills** (`applying-slds`, `uplifting-components-to-slds2`, `validating-slds`) are synced from [`forcedotcom/afv-library`](https://github.com/forcedotcom/afv-library) into `.agent/skills/` on `npm install` (gitignored). Refresh with `npm run skills:sync`. An in-repo `repo-setup` skill bootstraps a GitHub remote for non-technical users.

## Linting & formatting

```bash
npm run lint:slds      # SLDS linter over src/modules/** and src/styles/global.css
npx slds-linter lint <path>   # lint a single changed file
npm run format         # prettier --write .
```

> `lint:slds` deliberately excludes `src/styles/coreapp-canonical/` — that directory is byte-for-byte vendored production CSS used as a fidelity reference, so its inherited deprecation warnings are expected and not actionable here.

## SLDS 1 and SLDS 2

**SLDS 2** is the default. `src/index.js` awaits `initSldsFromStorage()` from `src/build/slds-loader.js` before mounting LWC, so the correct theme paints on first frame (including when a saved preference selects SLDS 1). The loader injects `<link rel="stylesheet" data-slds="…">` elements and toggles the active sheet via the `media` attribute; stylesheet URLs use `new URL(…, import.meta.url)` so Vite emits versioned CSS and rewrites nested `url(...)` references. **SLDS 1 loads lazily** (dynamic `import()` of `src/build/slds/slds1-url.js`) until a theme switch or saved preference requires it.

## Shadow DOM (synthetic vs native)

Uses **Synthetic Shadow DOM** so behavior and styling match the Salesforce platform.

| Feature | Synthetic (default) | Native |
|---|---|---|
| Platform match | Matches Salesforce | Different |
| Global styles | Penetrate components | Blocked |
| DOM queries | Can query inside components | Cannot |
| `shadowRoot` | `null` | `ShadowRoot` |

**Verify:** in the browser console at `http://localhost:5173`, `document.querySelector('shell-app').shadowRoot` returning `null` means synthetic shadow is active. **Switch to native:** set `disableSyntheticShadowSupport: true` in the LWC plugin options in `vite.config.js`.

## Building & sharing a preview

`npm run build:preview` produces a **sub-path-portable** static `dist/` — **hash-based routing** (so refreshes and deep links survive on a static host) and relative asset paths (so it runs under any sub-path). This repo **builds but does not publish** — there is no `deploy` script. When run as the `lex-slds` shell inside proto-kit, publishing is handled by proto-kit's `publish-preview` flow. To publish standalone: `npx gh-pages -d dist` after `npm run build:preview`, then **Settings → Pages → Deploy from a branch → `gh-pages`**.

> `npm run dev`/`build` use normal path URLs; `build:preview` enables hash URLs (`…/#/contacts`) for static hosting. Path-only bookmarks (no hash) will 404 on a static host.

## Tech stack

`lwc` · `@lwc/synthetic-shadow` · `lightning-base-components` · `@salesforce-ux/design-system` (SLDS 1) · `@salesforce-ux/design-system-2` (SLDS 2 / Cosmos) · `vite` (pinned to `^7` — `vite-plugin-lwc@4.1.0` is incompatible with Vite 8) · `vite-plugin-lwc` · `@salesforce-ux/slds-linter`.

## References

- [Lightning Design System](https://lightningdesignsystem.com)
- [Lightning Web Components](https://developer.salesforce.com/docs/component-library/overview/components)
- [LWC (OSS) / vite-plugin-lwc](https://github.com/salesforce/lwc)
- See `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md` for contribution and reporting guidelines.
