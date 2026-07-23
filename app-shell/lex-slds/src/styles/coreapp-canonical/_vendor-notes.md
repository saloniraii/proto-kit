# coreapp-canonical/

Production CSS vendored verbatim from the `core-2206/core-260-public` monorepo
on `gitcore.soma.salesforce.com` (ref `p4/260-patch_at_head`, synced 2026-05-06).

These files carry "Company Confidential" headers from Salesforce. They are
copied here as the visual source-of-truth for the prototype's Pro Suite chrome
replica. The prototype lives inside `scg-design-engineering` and does NOT
publish to gh-pages; the vendored CSS stays internal.

## Modifications applied during sync

For each Aura component CSS file (`.THIS`-using), we apply this transform:

1. Strip `.THIS` selectors. Aura compiles `.THIS` to the component root; LWC
   has no equivalent. Each vendored file expects the consuming LWC component
   to add a wrapper class matching the file name (e.g.
   `coreapp-canonical/userProfileCardTrigger.css` → consumer adds
   `class="coreapp-userProfileCardTrigger"` on host element). The vendored
   file replaces `.THIS` with `.coreapp-<componentName>` so the rules scope
   correctly.
2. Strip `@if(!isDesktop) { ... }` blocks entirely (mobile-only rules).
3. Strip `@if(isDesktop) { ... }` wrappers, keeping the inner CSS.
4. Strip `@if(wcagResizeReflowSC) { ... }` wrappers, keeping the inner CSS.
5. Leave Aura `t(...)` token shorthand in place where it appears as the
   *deepest* fallback inside a `var()` chain. Browsers parse it as an unknown
   function call and the var() chain resolves the SLDS 2 token *before*
   reaching `t()`, so it's effectively inert. Documented per file when this
   path is taken.
6. Leave `@sldsValidatorAllow` / `@sldsValidatorIgnore` annotation comments
   in place — they're parsed as plain comments by the browser.

## Re-sync procedure

When production CSS evolves and we need to re-pull:

1. For each file, `mcp__plugin_codesearch_codesearch__blob` against the
   noted source path at the latest ref.
2. Re-apply the modifications above.
3. Update the file header comment with the new ref + sync date.
4. Diff against the existing vendored file before committing.

## File index

| Vendored file | Source path |
|---|---|
| `header.css` | `core/ui-global-components/components/one/header/header.css` |
| `userProfileCardTrigger.css` | `core/ui-global-components/components/one/userProfileCardTrigger/userProfileCardTrigger.css` |
| `appNavBar.css` | `core/ui-global-components/modules/one/appNavBar/appNavBar.css` |
| `verticalNav.css` | `core/ui-easy-components/modules/runtime_sales_easy/verticalNav/verticalNav.css` |
| `verticalNavWrapper.css` | `core/ui-easy-components/components/runtime_sales_easy/verticalNavWrapper/verticalNavWrapper.css` |
| `verticalNavAppItem.css` | `core/ui-easy-components/modules/runtime_sales_easy/verticalNavAppItem/verticalNavAppItem.css` |
| `easyHomeDesktopTemplate.css` | `core/ui-easy-components/components/runtime_sales_easy/easyHomeDesktopTemplate/easyHomeDesktopTemplate.css` |
| `homeDigestWrapper.css` | `core/ui-easy-components/components/runtime_sales_easy/homeDigestWrapper/homeDigestWrapper.css` |
| `homeDigestInternal.css` | `core/ui-easy-components/modules/runtime_sales_easy/homeDigestInternal/homeDigestInternal.css` |
| `spotlightLibraryCard.css` | `core/ui-easy-components/modules/runtime_sales_easy/spotlightLibraryCard/spotlightLibraryCard.css` |
| `spotlightTile.css` | `core/ui-easy-components/modules/runtime_sales_easy/spotlightTile/spotlightTile.css` |
| `freemiumWelcomeMat.css` | `core/ui-easy-components/modules/runtime_sales_easy/freemiumWelcomeMat/freemiumWelcomeMat.css` |
| `index.css` | (barrel — `@imports` all the above) |

## Deliberately NOT vendored

- `webtemplate.css` (22KB splash + chrome blueprint) — most of its useful rules
  are duplicated by the smaller component-specific files we already have.
  The splash/loader animations, mascot SVGs, and `splashPage-*` markup
  patterns aren't needed for the prototype. Pull in piecemeal if a specific
  splash visual becomes required.
- `easyTrialBanner.css` — trial banner cut from the prototype design per user
  direction.
