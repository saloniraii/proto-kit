# Stage 2 quality report — validating-slds

- Project: `try-with-soma`
- Generated: 2026-07-08T21:54:47.990Z

---

# SLDS Quality Audit — `try-with-soma` (app-shell/app)

**Scope:** `app-shell/app/src/modules/**` — 49 files (12 CSS, 18 HTML, 19 JS), 3,115 lines
**Complexity:** Large (7+ files, 500+ lines) — score reflects absolute issue count across the whole surface, not per-component severity
**Hooks index:** used for invented-hook (T051) detection

## Executive Summary

| | |
|---|---|
| **Automated Grade** | **F (41/100)** |
| **Manual Review Gate** | Advisory |
| **Final Recommendation** | **Failing** — driven by linter volume, not by structural breakage |

The failing grade comes almost entirely from the **Linter Compliance** category, whose formula (`100 - violations × 10`) zeroes out past 10 total violations — this repo has 17, all warnings, 0 errors. Nothing found is a hard blocker; it's an accumulation of hardcoded values, missing hook fallbacks, and a few class overrides spread across 12 style files.

## Scores by Category

| Category | Weight | Score | Grade |
|---|---|---|---|
| Linter Compliance | 30% | 0 | F |
| Theming | 20% | 0 | F |
| Accessibility | 20% | 70 | C |
| Code Quality | 15% | 82 | B |
| Component Usage | 15% | 97 | A |
| **Overall** | | **41** | **F** |

## Linter Findings (17 warnings, 0 errors)

| Rule | Count | Files |
|---|---|---|
| `slds/no-hardcoded-values-slds2` | 10 | `builder.css`(×3), `home.css`, `iconTest.css`, `app.css`(×2), `themeSwitcher.css`, `globalHeader.css`, `panel.css` |
| `slds/no-slds-class-overrides` | 3 | `app.css` (`.slds-section`, `.slds-section__title`, `.slds-button-group`) |
| `slds/no-slds-var-without-fallback` | 2 | `globalShell.css`, `themeSwitcher.css` (`--slds-g-shadow-2`/`-4`) |
| `slds/no-slds-private-var` | 1 | `globalHeader.css` (`--_slds-c-globalheader-color-background`) |
| `slds/no-slds-namespace-for-custom-hooks` | 1 | `homeIntro.css` (`--slds-g-line-height-1` used as if it's an official hook) |

## Supplementary Findings

**Critical (14)**
- 6 files use `--slds-g-*` hooks without fallback values (theming breaks in environments without hook support) — `contactDetail.css`, `home.css`, `iconTest.css`, `globalShell.css`, `themeSwitcher.css` (×2), `globalHeader.css` (×4)
- 1 invented hook: `--slds-g-line-height-1` in `homeIntro.css:19` does not exist in `hooks-index.json` — likely a naming-pattern guess
- 3 `<lightning-icon>` without `alternative-text` in `page/iconTest/iconTest.html` (lines 29, 42, 55) — see note below, treated as advisory

**Warnings (10)**
- 2 high z-index values (9051, 9052) in `themeSwitcher.css`
- 3 background/foreground hook pairing gaps (`globalHeader`, `globalNavigation`, `homeIntro`) — file-level check, verify per-selector
- 1 native `<button>` in `globalNavigation.html:43` instead of `lightning-button`
- 4 dynamic `slds-*` class manipulations in `shell/app/app.js` (dark-mode toggle via `classList.add/remove/toggle`)

## Manual Review (Step 3)

| Area | Finding | Classification |
|---|---|---|
| Empty states | `contactDetail.html` has a correct "Contact not found" illustration state (`lwc:else`, `slds-illustration`) | Pass |
| Empty states | `contacts.html` datatable has no explicit "no results" message when search filters to zero rows | Advisory |
| Loading/error states | All data is synchronous mock data (`data/contacts`) — no async fetch, so no spinner/error-surfacing exists anywhere | Advisory (revisit once real data wiring lands) |
| Modal blueprint | `demoModal` and `builderSettingsModal` correctly extend `lightning/modal` with header/body/footer slots, per this repo's `AGENTS.md` convention | Pass |
| Icon alt text (iconTest.html) | The 3 missing `alternative-text` icons sit in a dev-only icon browser where the icon name is already shown as adjacent visible text (`icon.label`) — decorative in context, and `iconTest` is a test/demo page (edge-case rule: lower the bar for test/demo components) | Advisory, not blocking |

**Gate outcome: Advisory** — nothing found makes the app non-functional or structurally wrong; the issues are theming robustness and hook hygiene, not broken UX.

## Checklist (fixable items, most impact first)

- [ ] Add fallback values to the 6 files using `--slds-g-*` hooks without one (`slds/no-slds-var-without-fallback` + T002 findings)
- [ ] Replace the invented `--slds-g-line-height-1` hook in `homeIntro.css:19` with a real hook or a namespaced custom one (`--try-with-soma-g-line-height-1`)
- [ ] Remove/replace hardcoded `100%`/`px` values flagged by `no-hardcoded-values-slds2` (10 occurrences)
- [ ] Stop overriding `.slds-section`, `.slds-section__title`, `.slds-button-group` in `app.css` — namespace custom classes instead
- [ ] Fix the private var usage in `globalHeader.css:2` (`--_slds-c-...`)
- [ ] Optional: add `alternative-text=""` to the 3 icons in `iconTest.html` for correctness even though risk is low
- [ ] Optional: add an empty-state message to `contacts.html` when search yields 0 rows
- [ ] Optional: swap the native `<button>` in `globalNavigation.html:43` for `lightning-button` if not intentionally inside a custom blueprint

This is a fix list, not a rebuild — most of it is mechanical hook/fallback cleanup. Want me to hand this off to `uplifting-components-to-slds2` to apply the fixes?
