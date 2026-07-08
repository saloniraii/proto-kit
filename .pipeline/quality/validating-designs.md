# Stage 2 quality report — validating-designs

- Project: `try-with-soma`
- Generated: 2026-07-08T21:59:28.534Z

---

Good — `<main>`, `<nav>`, and `<h1>` are used appropriately. Now compiling the full quality report.

## Design Quality Report — try-with-soma (SLDS2 Starter Kit prototype)

**Verdict: WARN** — Usable and Accessible fall below 7; nothing below 5.

### Dimension scores

| Dimension | Score | Evidence |
|---|---|---|
| **Useful** | 7 | Home page demonstrates the component library well; Contacts list → detail flow is a coherent record-browsing pattern. Builder page is scaffolding only (empty canvas, no-op Save/Save As) — fine for a starter kit, but nothing to evaluate yet. |
| **Usable** | 6 | Contacts list actions (New, Import, Add to Campaign, Send Email, row Edit) are all inert — no handlers, no disabled state, no indication they're placeholders. Delete has no confirmation despite `patterns.md` requiring friction for destructive actions. `contactDetail.js:40-42` (Edit/Clone/menu items) are dead buttons too. |
| **Reliable** | 7 | State is predictable (search, sort, follow-toggle all work correctly). No loading/error/empty states are modeled anywhere (contacts list has no empty-state markup if `getAllContacts()` returned `[]`), but since data is static/synchronous this is a minor gap, not a live-data reliability risk. |
| **Coherent** | 7 | Terminology and layout patterns (page-header variants, button-groups, card-based sections) are consistent across Contacts/ContactDetail/Home. One inconsistency: `contacts.html` list actions and `contactDetail.html` record actions render fully wired-looking button groups with zero behavior — this creates a coherence gap between what looks actionable and what is. |
| **Well-Crafted** | 7 | Clean use of Lightning Base Components throughout, consistent spacing via SLDS utility classes, sensible grid layout in `contactDetail.css:5-9`. Minor rough edges: `globalNavigation.html:104` has a TODO comment left in shipped markup ("Workspace tab strip will live here in a follow-up pass"), and several unused/no-op click handlers (`builder.js:40-42` empty `handleSave`/`handleSaveAs`). |
| **Accessible** | 6 | No critical WCAG blockers found, but several gaps: `globalHeader.html:56-63` avatar `alternative-text="Austin Guevara"` is hardcoded placeholder data exposed to screen readers as if real; `contacts.html` search field lives inside `pageHeader` with a real label (good), but the list's bulk action buttons (New/Import/etc.) lack any `title` attribute for icon-adjacent affordance context beyond their text label (minor); `contactDetail.html:81-87` timeline icons pass `item.type` as `alternative-text`, which is a raw enum value ("call", "email") rather than a human-readable description of the action. |

### Findings

- **[major]** `app-shell/app/src/modules/page/contacts/contacts.html:22-25` and `contactDetail.html:22-24,30-32` — Bulk/record action buttons (New, Import, Add to Campaign, Send Email, Edit, Delete, Clone, Log a Call, Create Task) have no click handlers and no `disabled` attribute. **Impact:** users click and nothing happens, with no signal it's a placeholder — this is the classic "dead button" usability failure (patterns.md: primary actions must produce visible feedback). **Fix:** either wire a stub handler that shows a toast ("Not available in this prototype") or add `disabled` + a tooltip explaining why.

- **[major]** `app-shell/app/src/modules/page/contacts/contacts.js:96-104` — `handleRowAction` deletes a contact from `this.data` with zero confirmation. **Impact:** irreversible data loss with one click, violating the destructive-action friction rule (patterns.md: "Medium severity: simple confirmation" minimum). **Fix:** add a confirm step (native `lightning/confirm` or an undo toast) before removing the row.

- **[minor]** `app-shell/app/src/modules/ui/globalHeader/globalHeader.html:56-63` — Avatar `alternative-text="Austin Guevara"` and `src="/images/avatar1.jpg"` are hardcoded fake-but-specific identity data baked into shared shell chrome. **Impact:** screen reader users are told a specific named person is logged in, which is misleading placeholder content in what should be generic app-shell scaffolding. **Fix:** use a generic label like "Current user" or make this shell-level content data-driven per the project's mock-data pattern.

- **[minor]** `app-shell/app/src/modules/ui/globalNavigation/globalNavigation.html:104` — Leftover implementation comment ("Workspace tab strip will live here in a follow-up pass") in production markup for the Console variant's secondary nav. **Impact:** none functionally, but signals unfinished work; Console variant's tab strip is effectively empty. **Fix:** either finish the workspace tab strip or track it as a known gap outside the markup.

- **[minor]** `app-shell/app/src/modules/page/contactDetail/contactDetail.js:17-21` — Timeline `alternative-text={item.type}` passes raw values ("call", "email", "event") to screen readers as the icon's accessible name, rather than a descriptive label ("Call logged", "Email activity"). **Impact:** AT users get terse, jargon-like announcements instead of meaningful context (accessibility.md: icon-only elements need a full accessible name, not an enum key). **Fix:** map `type` to a readable label before binding to `alternative-text`.

- **[minor]** `app-shell/app/src/modules/page/builder/builder.js:40-42` — `handleSave()` / `handleSaveAs()` are empty no-ops behind visually "live" brand/neutral buttons. **Impact:** same dead-button issue as Contacts, in the Builder shell. **Fix:** stub with a toast or disable until implemented.

- **[polish]** SLDS linter (`npx @salesforce-ux/slds-linter lint src`) reports 22 warnings, 0 errors — mostly `no-hardcoded-values-slds2` (raw `100%`/`1400px`/`100px` values that should be styling hooks, e.g. `builder.css:4,24,36`, `panel.css:4`, `home.css:6`, `themeSwitcher.css:15`, `app.css:32,43`) and `no-slds-class-overrides` (`global.css:7-23`, `app.css:60-73` overriding `slds-button`, `slds-section`, etc. directly instead of namespacing). None are blocking but should be cleaned up per the project's own SLDS skill guidance in `AGENTS.md`.

### Cross-cutting patterns

1. **Placeholder buttons without disabled/feedback state** shows up in both Contacts (list + record actions) and Builder (Save/Save As) — this is the single biggest usability gap and likely the first thing a reviewer would notice clicking around.
2. **SLDS hardcoded-value warnings** are scattered but consistent — a single `--fix` pass plus manual review of the class-override warnings would clear most of the linter output.

### Recommendations (priority order)

1. Add a confirmation step before contact deletion (major, quick fix).
2. Give every non-functional button either a stub handler with toast feedback or a `disabled` state + explanatory title (major, affects Contacts and Builder).
3. Fix the avatar's hardcoded name/alt text and the timeline's raw `type` as `alternative-text` (minor accessibility polish).
4. Run `npx @salesforce-ux/slds-linter@latest lint src --fix` and manually resolve the remaining class-override warnings.
5. Remove or complete the Console workspace-tab-strip TODO comment in `globalNavigation.html`.
