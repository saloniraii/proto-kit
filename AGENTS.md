# Agent guidelines: Design System 2 Starter Kit

This repository is a **starter template** for prototyping Salesforce-aligned UIs locally. It uses **LWC** (Lightning Web Components), **Vite**, **SLDS** (Salesforce Lightning Design System), and **lightning-base-components**, with synthetic shadow DOM and client-side routing.

---

## Project-specific guidance

### Where to put code

- **Route-level views**: `src/modules/page/<name>/` → tag `page-<name>`. Add a route in `src/routes.config.js`, then import and register the component in `src/modules/shell/app/app.js` (`ROUTE_COMPONENTS`). The router picks up new routes automatically; `src/router.js` does not need editing.
- **Reusable UI / SLDS blueprints**: `src/modules/ui/<name>/` → tag `ui-<name>`. Use inside pages, the shell, or other components.
- **App shell**: `src/modules/shell/<name>/` → tag `shell-`*. Root app, layout, theme, docked panels — not route views (`page-`*) and not reusable components  (`ui-*`).
- **Do not** add components under `src/build/lightning-icon/shims/` except the checked-in icon overrides, or under `src/modules/lightning/`.

### SLDS linter

After you change any `.html` or `.css` file, run the SLDS linter on each file you touched before considering the task complete. Use the local pinned version:

```bash
npx slds-linter lint <path-to-changed-file>     # one file
npm run lint:slds                                # whole project
```

`npm run lint:slds` is scoped to **`src/modules/**`** and **`src/styles/global.css`**. It deliberately excludes **`src/styles/coreapp-canonical/`** because that directory is byte-for-byte vendored production CSS from core (Phase I). Modifying it would defeat the point of the reference copy; deprecation warnings and `--lwc-*` token errors there are expected and not actionable in this repo. If you add a new lint scope to `package.json`, keep `coreapp-canonical/` excluded.

Fix reported issues where possible. If something cannot be fixed, say so briefly.

### Engineering habits

- For UI work, **read `.agent/skills/afv-library/applying-slds/SKILL.md` first**.
- **Prefer Lightning Base Components over hand-rolled SLDS markup.** When a `lightning-*` component exists for what you're building, use it instead of reconstructing the `slds-*` blueprint from memory (e.g. `lightning-button` not `slds-button`, `lightning-icon` not `slds-icon`). For cards, use this repo's **`force-base-card`** primitive (`<force-base-card>`), not raw `slds-card` and not `lightning-card` — Phase M migrated every card to it. Only hand-roll a blueprint when nothing covers the case, and say so when you do.
- Prefer small, single-responsibility LWCs and readable structure.
- Do not use `!important`.
- Do not use inline `style` attributes; use utility classes or the component’s CSS file as appropriate.

### Modals

Extend `lightning/modal`, following `**src/modules/ui/demoModal/`** as the reference (header, body, footer slots; open via `MyModal.open({ size, label })`). Do not build modals from raw `slds-modal` markup.

### Forms

Use Lightning Base Component form elements (`lightning-input`, `lightning-combobox`, `lightning-radio-group`, `lightning-textarea`, `lightning-select`) for all form inputs. Do not use raw `<input>`, `<select>`, or `<textarea>`. Use correct input `type` (e.g., `type="email"`) and `read-only` mode for data display.

### SLDS Agent Skills

SLDS skills live under **`.agent/skills/`**. The **`afv-library/`** subfolder is synced from `forcedotcom/afv-library` on `npm install` (refresh with `npm run skills:sync`).

- **For UI work** (markup, CSS, layout, icons, LBC vs blueprint), **read and follow `.agent/skills/afv-library/applying-slds/SKILL.md` first**. Do not improvise SLDS from memory when a skill exists. Re-read it when you iterate on presentation.
- **`uplifting-components-to-slds2`** — SLDS 1→2 / linter-driven uplift only.
- **`validating-slds`** — audit or scorecard requests only.

| Skill | `SKILL.md` | When to use |
|-------|------------|-------------|
| applying-slds | `.agent/skills/afv-library/applying-slds/SKILL.md` | Default for SLDS-backed UI: blueprints, hooks, utilities, icons, LBC choice. |
| uplifting-components-to-slds2 | `.agent/skills/afv-library/uplifting-components-to-slds2/SKILL.md` | Migration and fixes from SLDS 1 to 2; linter violations and hook/token replacements. |
| validating-slds | `.agent/skills/afv-library/validating-slds/SKILL.md` | Compliance audit or scored quality report, not for implementing or fixing UI. |
| repo-setup | `.agent/skills/repo-setup/SKILL.md` | Set up a GitHub repo: detects host from origin remote, prerequisites, repo creation, initial push. Use when the user mentions saving or backing up their work. |

### LWC troubleshooting

Use the **Salesforce DX MCP** selectively ONLY for **LWC framework and Salesforce-platform** issues (`@api`, `@wire`, lifecycle, events, org-only behavior).

### Static preview build

`npm run build:preview` emits a sub-path-portable `dist/` (hash routing + relative asset paths). This repo **builds but does not publish** — there is no `deploy` script. Publishing `dist/` to a static host is the consumer's responsibility (e.g. `npx gh-pages -d dist` for a standalone push).
