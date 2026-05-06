# Slack App-Shell — Rebel Alliance Motif

**Date:** 2026-05-05
**Branch:** `rev/shawns-awesome-project/sbutterfield/slack-star-wars`
**Owner:** sbutterfield@salesforce.com
**Status:** Design approved, ready for implementation plan

## Purpose

Retheme the Slack app-shell prototype's color palette from stock Slack (gray + aubergine + lagoon accents) to a "Rebel Alliance" Star Wars motif — heroic, warm, dark-space-blue base with rebel-orange accents. Light and dark mode both updated. No component code changes; the entire retheme lives in the design token file.

## Scope

### In scope
- New primitive color palettes added to `app-shell/slack/src/styles/tokens.css`:
  - `--color-rebel-space-*` (12 shades, 0–100) — deep navy palette, base and surface role
  - `--color-rebel-orange-*` (12 shades, 0–100) — rebel-orange accent palette, highlight-1 role
  - `--color-rebel-sand-*` (12 shades, 0–100) — warm cream palette, light-mode background and dark-mode high-contrast text role
- Semantic token remaps in light mode (lines ~196–258) to point at new primitives
- Semantic token remaps in dark mode (lines ~263–326) to point at new primitives
- No existing primitives renamed; no existing primitives deleted

### Out of scope
- High-contrast mode (token file has a `TODO` placeholder for this — we leave it alone)
- Component code changes
- Typography, spacing, radius, or shadow changes
- Icon color changes
- Any file outside `app-shell/slack/src/styles/tokens.css`

## Design rationale

### Why add primitives instead of renaming
Renaming `--color-ocean-*` to `--color-rebel-blue-*` would be a breaking change for any future `git subtree pull` from the upstream app-shell, and would touch dozens of component files that reference the renamed primitive. Adding a parallel palette is fully reversible — flip the semantic tokens back to `--color-ocean-70` and the Rebel palette stays dormant.

### Why both light and dark mode
The Slack shell already has both modes wired up via `@media (prefers-color-scheme: dark)`. Retheming only one would produce a broken-looking app the moment the user's OS theme differed.

### Why keep the semantic-state primitives (jade, flamingo, sunflower)
Green = success, red = danger, yellow = warning are near-universal conventions. The motif change is most effective when it swaps the *chrome* (base, surface, accent) but leaves semantic-state colors alone. Jabba-yellow for warnings is decorative but accessibility-hostile.

### Why three new palettes instead of two
The mockup uses three distinct chrome roles that don't map cleanly to just base+accent:
1. **Near-black navy** (rebel-space) for sidebar in light mode AND background in dark mode
2. **Warm cream** (rebel-sand) for background in light mode AND high-contrast text in dark mode
3. **Rebel orange** (rebel-orange) for accents (active channel, mentions, primary button) in both modes

Collapsing these into two palettes forces awkward dual-purpose colors (e.g., "is this the sidebar dark or the text light?"). Three focused palettes is cleaner.

## The palettes

Each follows the existing 12-shade convention (`-0` lightest through `-100` darkest). Hex values chosen to approximate perceptually-even spacing (not a computed gradient — eyeball tuned for usability at each step).

### `--color-rebel-space-*` (deep navy)
| Shade | Hex | Role |
|-------|-----|------|
| 0 | `#E6EBF2` | Subtle blue-gray tint (light mode surface-highlight) |
| 5 | `#C9D3E0` | |
| 10 | `#A3B3C7` | |
| 20 | `#7A8FA9` | |
| 30 | `#5A7291` | |
| 40 | `#3F597C` | |
| 50 | `#2C4668` | |
| 60 | `#1F3A5F` | |
| 70 | `#152642` | Light-mode sidebar background |
| 80 | `#0F1E35` | |
| 90 | `#0A1628` | Dark-mode base-primary (deep space) |
| 100 | `#050B14` | Dark-mode sidebar (deeper still than main bg) |

### `--color-rebel-orange-*` (rebel-orange accent)
| Shade | Hex | Role |
|-------|-----|------|
| 0 | `#FFF1E8` | Mention/alert background tint (light mode) |
| 5 | `#FFDFCD` | |
| 10 | `#FBC9AE` | |
| 20 | `#F6AE87` | |
| 30 | `#F09966` | |
| 40 | `#F4A261` | Dark-mode primary accent (active channel, button bg) |
| 50 | `#E8844C` | Light-mode primary accent |
| 60 | `#D4621E` | Pressed state / strong-accent text |
| 70 | `#B24F0F` | |
| 80 | `#8F3E07` | |
| 90 | `#6C2F04` | |
| 100 | `#4A2002` | |

### `--color-rebel-sand-*` (warm cream)
| Shade | Hex | Role |
|-------|-----|------|
| 0 | `#FDFAF1` | |
| 5 | `#FBF4E3` | Light-mode base-primary (cream background) |
| 10 | `#F5EBD3` | Dark-mode content-primary (aged-paper text) |
| 20 | `#EADBB8` | |
| 30 | `#D9C28E` | |
| 40 | `#C9A876` | Dark-mode content-secondary (channel list text) |
| 50 | `#B08F5E` | |
| 60 | `#8B6F47` | |
| 70 | `#6B5434` | |
| 80 | `#4E3C23` | |
| 90 | `#332614` | |
| 100 | `#1C140B` | |

## Semantic remap

### Light mode
| Token | Before | After | Rationale |
|---|---|---|---|
| `--base-primary` | `var(--color-white)` | `var(--color-rebel-sand-5)` | Main background = warm cream |
| `--base-secondary` | `var(--color-gray-0)` | `var(--color-rebel-sand-0)` | Slightly lighter cream for secondary surface |
| `--base-tertiary` | `var(--color-gray-5)` | `var(--color-rebel-sand-10)` | Subtle contrast tier |
| `--base-inverse-primary` | `var(--color-gray-100)` | `var(--color-rebel-space-70)` | Sidebar background = navy |
| `--base-highlight-1` | `var(--color-lagoon-0)` | `var(--color-rebel-orange-0)` | Mention-bar background tint = orange |
| `--base-inverse-highlight-1` | `var(--color-ocean-70)` | `var(--color-rebel-orange-50)` | Active channel bg = rebel orange |
| `--surface-highlight-1` | `rgba(54,197,240,0.13)` | `rgba(232,132,76,0.13)` | Orange tint for hover/selection surfaces |
| `--container-primary` | `var(--color-white)` | `var(--color-rebel-sand-5)` | Matches base-primary |
| `--container-secondary` | `var(--color-gray-0)` | `var(--color-rebel-sand-0)` | Matches base-secondary |
| `--content-primary` | `var(--color-gray-100)` | `var(--color-rebel-space-90)` | Body text = deep navy (not pure black) |
| `--content-secondary` | `var(--color-gray-70)` | `var(--color-rebel-space-50)` | Secondary text |
| `--content-tertiary` | `var(--color-gray-60)` | `var(--color-rebel-space-40)` | Tertiary text |
| `--content-highlight-1` | `var(--color-ocean-70)` | `var(--color-rebel-orange-60)` | Link/accent text = orange-dark (AA contrast on cream) |
| `--content-inverse-primary` | `var(--color-white)` | `var(--color-rebel-sand-10)` | Text on navy sidebar = aged-paper cream |
| `--content-inverse-secondary` | `var(--color-gray-20)` | `var(--color-rebel-sand-40)` | Secondary text on sidebar |
| `--outline-highlight-1` | `var(--color-ocean-70)` | `var(--color-rebel-orange-50)` | Focused input border = orange |
| `--outline-highlight-1-secondary` | `rgba(14,157,211,0.20)` | `rgba(232,132,76,0.20)` | Focus ring fade |
| `--outline-primary` | `var(--color-gray-50)` | `var(--color-rebel-space-30)` | Default border = muted navy |

**Unchanged in light mode** (jade/flamingo/sunflower primitives kept for semantic state): `--base-highlight-2` (success), `--base-highlight-3` (warning), `--base-important` (danger), `--surface-highlight-2`, `--surface-highlight-3`, `--surface-important`, `--content-highlight-2`, `--content-highlight-3`, `--content-important`, and all corresponding inverse/outline tokens for those three roles.

### Dark mode
| Token | Before | After | Rationale |
|---|---|---|---|
| `--base-primary` | `var(--color-gray-5)` | `var(--color-rebel-space-90)` | Main background = deep space |
| `--base-secondary` | `var(--color-gray-5)` | `var(--color-rebel-space-80)` | Secondary surface slightly lifted |
| `--base-tertiary` | `var(--color-gray-10)` | `var(--color-rebel-space-70)` | Tertiary surface lifted more |
| `--base-inverse-primary` | `var(--color-gray-10)` | `var(--color-rebel-space-100)` | Sidebar = deepest black-navy |
| `--base-highlight-1` | `var(--color-lagoon-0)` | `var(--color-rebel-orange-0)` | |
| `--base-inverse-highlight-1` | `var(--color-lagoon-20)` | `var(--color-rebel-orange-40)` | Active channel on deepest bg |
| `--surface-highlight-1` | `rgba(3,102,150,0.25)` | `rgba(244,162,97,0.20)` | Orange tint surface |
| `--container-primary` | `var(--color-gray-10)` | `var(--color-rebel-space-80)` | Containers sit above base |
| `--container-secondary` | `var(--color-gray-10)` | `var(--color-rebel-space-70)` | Lifted containers |
| `--content-primary` | `var(--color-gray-100)` | `var(--color-rebel-sand-10)` | Body text = aged cream on dark |
| `--content-secondary` | `var(--color-gray-70)` | `var(--color-rebel-sand-40)` | Secondary text |
| `--content-tertiary` | `var(--color-gray-60)` | `var(--color-rebel-sand-50)` | Tertiary text |
| `--content-highlight-1` | `var(--color-lagoon-60)` | `var(--color-rebel-orange-40)` | Link/accent text = lighter orange for dark-bg contrast |
| `--content-inverse-primary` | `var(--color-gray-100)` | `var(--color-rebel-sand-10)` | |
| `--content-inverse-secondary` | `var(--color-gray-70)` | `var(--color-rebel-sand-40)` | |
| `--content-inverse-highlight-1` | `var(--color-lagoon-60)` | `var(--color-rebel-orange-40)` | |
| `--outline-highlight-1` | `var(--color-lagoon-60)` | `var(--color-rebel-orange-40)` | |
| `--outline-highlight-1-secondary` | `rgba(48,126,192,0.20)` | `rgba(244,162,97,0.20)` | |
| `--outline-primary` | `var(--color-gray-50)` | `var(--color-rebel-space-40)` | |

**Unchanged in dark mode** (same semantic-state exclusions as light mode): `--base-highlight-2/3`, `--base-important`, `--surface-highlight-2/3`, `--surface-important`, `--content-highlight-2/3`, `--content-important`, and all corresponding inverse/outline tokens for those three roles.

## Success criteria

1. `npm run dev` starts the app without errors after the change
2. Loading the app in a browser shows: cream-background main area, navy sidebar, orange active-channel pill, orange mentions bar, navy-colored body text
3. Flipping OS theme to dark mode shows: deep-space-navy main area, near-black sidebar, orange active-channel pill, cream-colored body text
4. Success pills (✓), warning chips, and error states retain their original green/yellow/red colors — the motif did NOT leak into semantic-state roles
5. No existing primitive CSS custom properties were renamed or deleted
6. `git diff` shows changes confined to `app-shell/slack/src/styles/tokens.css`

## Risk / things to watch

- **Accessibility contrast.** The light-mode orange `#E8844C` on cream `#FBF4E3` passes AA for large text but may not pass AA for body text. Since the orange is only used as accent (not body), this is acceptable — but if a component somewhere is using `--content-highlight-1` as body text, it'll fail contrast. Mitigation: the `-60` shade (`#D4621E`) is reserved for body-text accent cases.
- **Dark mode `--content-primary` was already surprising.** The stock tokens had `--content-primary: var(--color-gray-100)` (near-black) in BOTH light AND dark mode — a bug or deliberate inversion of the token graph. We fix this in our retheme by giving dark mode a light text color (`--color-rebel-sand-10`). If the upstream later fixes this differently, a `git subtree pull` might conflict here. Acceptable risk — this branch is a prototype, not a long-lived fork.
- **Reversibility.** To back out the change: replace the semantic-token RHS values with their originals. The primitive palette additions can stay (dead-code) until cleaned up. Keeping the primitives means a future contributor can re-enable the theme via a single CSS file swap.

## Reference

- Slack tokens file: [app-shell/slack/src/styles/tokens.css](../../../app-shell/slack/src/styles/tokens.css)
- Slack app CLAUDE.md (upstream, non-authoritative for git): [app-shell/slack/CLAUDE.md](../../../app-shell/slack/CLAUDE.md)
- Brainstorm mockup: `.superpowers/brainstorm/4903-*/content/rebel-mockup.html` (not committed)
