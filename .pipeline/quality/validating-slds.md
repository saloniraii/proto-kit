# Stage 2 quality report — validating-slds

- Project: `adam-wants-another-slack-demo`
- Generated: 2026-07-08T20:14:14.158Z

---

## SLDS validation — not applicable

This project doesn't use SLDS. `app-shell/slack` is a Slack-desktop recreation styled entirely with Slack's own `--dt_*` design tokens (confirmed: zero `slds-*` classes, zero `var(--slds-*)` usage across all 153 source files). Running the SLDS linter would be a false signal — there's nothing for it to check. I ran the platform-agnostic **quality audit** instead, scored against this repo's own documented contract (CSS modules + `--dt_*` tokens only, no inline styles except dynamic vars, hover in CSS) in `app-shell/slack/CLAUDE.md` and `.claude/rules/css-modules.md`.

## Quality Report — `app-shell/slack`

**Verdict: WARN** — no dimension below 5, but Well-Crafted and Accessible fall short of the pass threshold.

| Dimension | Score | Evidence |
|---|---|---|
| Useful | 8 | Clear, coherent goal (Slack UI prototyping + scripted CRM onboarding demo); README/CLAUDE.md scope it honestly as deterministic/non-LLM. |
| Usable | 7 | Interaction patterns (tabs, composer, sidebar) are conventional and Slack-familiar; navigation is understandable without help. |
| Reliable | 6 | No loading/empty/error states anywhere except one hardcoded string (`skillsbot-conversation-view.tsx:94`, "this flow is coming soon"). Acceptable for a client-only mock-data prototype, but state communication is effectively absent. |
| Coherent | 7 | Feature-based structure is consistently applied; token usage is coherent where followed, but the split between disciplined CSS-module components and inline-styled ones (see findings) creates two different authoring patterns in the same codebase. |
| Well-Crafted | 5 | The repo's own "before you commit" checklist (no inline styles, tokens only) is violated in ~15 non-demo component files; 3 raw hex colors bypass the token system; 477 hardcoded px values across 39 of 51 CSS files. |
| Accessible | 6 | Good patterns exist (`tab-rail.tsx` ARIA tabs, `composer.tsx` toolbar roles, focus-visible on some interactive elements) but applied inconsistently — one custom `role="button"` div has no keyboard handler, hover/focus outline is explicitly suppressed on the shared `UnstyledButton` primitive, and 5 `<img>` tags ship without meaningful alt text. |

### Findings

**Critical**
- `src/lib/slack-kit/button/unstyled-button.module.css:20-24` — `.root:hover, .root:focus, .root:active { outline: none; }` strips the focus indicator on the base button primitive used across the app (via `IconButton`, `day-divider-jumper`). Impact: keyboard users lose all visual focus feedback on every button built from this primitive, unless a page-specific CSS override restores it (only 2 of the ~15+ consumers do, per `tab-rail.css`/`App.css`). Fix: replace with `:focus-visible` outline suppression only for mouse-focus, keep a visible focus ring for keyboard.
- `src/components/channel-sidebar/row-modules/section-heading/section-heading.tsx:24-31` — `role="button"` on a `<div>` with `onClick={onToggle}` but no `tabIndex` and no `onKeyDown`. Impact: keyboard users cannot expand/collapse sidebar sections at all — this is a complete keyboard dead-end for that control. Fix: use a real `<button>` (matching the working pattern already used in `thread-replies.tsx:26-29`), or add `tabIndex={0}` + Enter/Space key handling.

**Major**
- Inline styles outside the (unused) `demo/` scaffolding: 138 occurrences across ~14 files (`App.tsx`, `detail-panel.tsx`, `skill-entity.tsx`, `slackbot-blocks.tsx`, `slackbot-conversation-view.tsx`, `work-object-entity.tsx`, `prompt-card.tsx`, `tooltip.tsx`, `base-avatar.tsx`, `mockMessages.tsx`, etc.) — direct violation of this project's own enforced rule ("CSS Modules only... no inline `style={{}}` except for truly dynamic values"). Impact: the stated hook (`check-inline-styles.py`) and rule exist precisely to prevent this drift; it's already happened at scale. Fix: migrate to CSS modules per the existing convention; keep only genuinely dynamic values (e.g., computed positions) inline.
- 5 `<img>` tags with empty or non-descriptive `alt`: `top-nav/slackbot-ai-button.tsx:27` (`alt=""`), `work-object-entity/work-object-entity.tsx:75` (`alt=""`) — both are avatar images conveying identity, so empty alt hides that information from screen reader users. Impact: assistive-tech users can't tell whose avatar is shown. Fix: use the associated name/label as `alt`, matching the correct pattern already in `tab-rail/user.tsx:44` (`alt="User avatar"`) and `app-avatar-header.tsx:32` (`alt={name}`).
- 3 raw hex colors bypassing the token system: `message-kit/containers/background.module.css:16,19` (`#fcf4cb` highlight-flash animation) and `tab-rail/tab-rail.css:435` (hardcoded fallback in a `var()`). Impact: these values won't respond to the dark-mode token overrides in `src/styles/design-tokens/dark.css`, so the highlight-flash color will look wrong in dark theme. Fix: define/use a `--dt_color-*` highlight token instead.

**Minor**
- 477 hardcoded px values spread across 39 of 51 non-token CSS files (spacing, font-size, border-radius) — this is a pattern, not isolated cases. Impact: undermines the "design tokens for every value" contract and increases maintenance cost when tokens change. Fix: sweep for `--dt_static_space-*`/`--dt_static_type-size-*`/`--dt_static_radius-*` equivalents; a `design-token-reviewer` pass (agent already exists per `DESIGNER_GUIDE.md`) would catch this systematically.
- No loading, error, or empty states implemented anywhere in the 153 files. For this project's own stated scope (client-only, mock-data, deterministic demo) this is intentional and low-risk, but if the prototype is ever extended toward simulated async behavior, there's currently zero pattern to follow.

### Cross-cutting pattern

The repo has a well-specified, enforced-in-theory styling contract (CLAUDE.md, `.claude/rules/css-modules.md`, a PostToolUse hook) — but enforcement hasn't caught existing drift. The violations cluster in "feature" components (detail panel, slackbot conversation, work-object entity) rather than the `slack-kit` design-system primitives, suggesting the rules apply well to new primitive work but erode under time pressure on feature screens.

### Recommendations (priority order)

1. Fix the `UnstyledButton` focus-outline suppression — one-line CSS change, affects every button in the app.
2. Add keyboard support to `section-heading.tsx`'s `role="button"` div, or swap it for a real `<button>`.
3. Fix the two empty-`alt` avatar images.
4. Run a `design-token-reviewer` agent pass over the 14 files with inline styles to migrate them into CSS modules.
5. Sweep hardcoded px values into `--dt_static_space-*`/`--dt_static_type-size-*` tokens — lower urgency, high volume.
