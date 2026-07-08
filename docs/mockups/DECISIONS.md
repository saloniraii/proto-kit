# Design Explorations & Decisions

This folder contains static HTML mockups created during the design process. Each mockup explores multiple variations of a component or layout. Below is a summary of what was explored and what we shipped.

---

## Taxonomy lockdown — personas & JTBDs (`taxonomy-lockdown.html`)

**Problem:** The new-project form lets designers free-text any persona or JTBD name. Result: "Sales Rep" / "sales rep" / "Senior Sales Rep" all become separate facets the admin page can't manage, and persona/JTBD filters split on every typo. The gallery hero compounds it by merging three sources (hardcoded `CLOUDS[*].personas`, admin-managed taxonomy, and free-text from project rows) — admin can only edit one of those, so the other two render as un-editable ghosts.

**Proposal (two coupled changes):**

1. **Make admin the single source of truth.** One-time idempotent backfill script seeds every `CLOUDS[*].personas` entry plus every existing free-text persona/JTBD into the taxonomy table. Drop the merge in `gallery-page.tsx:644-663`.
2. **Lock down free-text creation.** Replace persona/JTBD form inputs with picker-only UI populated from the canonical list. Add server-side validation rejecting any non-canonical name on `POST /api/projects` and `PUT /api/projects/[slug]`. Add a "Request a new persona/JTBD" button for cases the canonical list doesn't cover.

**Three options explored for the request destination:**

- **A — Slack webhook to `#xf-foundry-taxonomy`.** Lowest friction, ~1 hr build, but loop closure is manual (admin DMs back when done).
- **B — Auto-opens a GitHub issue.** Permanent trail, ~2 hr build, but still requires manual stitching to update the admin page after the issue resolves.
- **C — In-app admin inbox.** New "Pending requests" section above the canonical list on the admin page. Approve = creates the canonical row + notifies the requestor in one click. ~4 hr build, but only path that closes the loop without human stitching.

**Decisions made:**

- **Destination: in-app inbox (Option C).** Only path that collapses approve + create into one click and lets the requestor see their persona appear in the picker without re-asking.
- **Approval rights: gated to research leaders.** Non-leader admins can see the inbox read-only; only research leaders can click Approve / Reject. Open sub-question: how to identify the role programmatically — hardcoded user list, DB flag column, or SSO group.
- **Hardcoded `CLOUDS[*].personas` stays in `legacy-gallery-data.ts`** as documented seed data. No code path reads it after step 2; removing it costs nothing but invites bugs if a forgotten reference exists.

**Still open:**

- Migration of existing free-text names on projects (force-migrate vs grandfather vs auto-clean).
- Casing / near-duplicate cleanup query before lockdown ships.
- What gets shown to a designer whose project has a non-canonical name post-lockdown.

**Effort:** 4-6 hours of focused work in a single PR. Steps 1-2 alone (the original "single source of truth" plan) are 35 min and could ship first to validate.

**Decision:** _Pending — proposal captured, awaiting engineering pickup and resolution of the open sub-questions above._

---

## Orphaned images — root-cause investigation (`orphan-images-investigation.html`)

**Problem:** ~5% of gallery media is currently broken. Some cards render with the browser's broken-image icon; some videos won't play. DB rows are intact — the S3 files behind them are gone. Investigated end-to-end on 2026-06-16 with live DB and bucket access; the mockup leads with a TL;DR + recommended fix order, with the full investigation history below for grounding any specific recommendation.

**Three confirmed bugs:**

1. **Delete blast radius.** Project-delete and version-delete routes (`api/projects/[slug]/route.ts`, `api/projects/[slug]/versions/[versionId]/route.ts`) extract S3 keys from owned link rows and fire `DeleteObjectsCommand` without checking whether other rows still reference the same keys. Reproduced live cross-version using only the gallery's normal "Save as new version" + "Delete version" buttons.
2. **Cross-project URL paste.** The form's `linkVideo` text field accepts any URL with no validation. A designer pasting a colleague-shared Foundry `/api/media?key=...` URL silently creates a video link row pointing at *another project's* S3 key. Confirmed live by reproducing the d9d1d6c6 case; this is the upstream mechanism that produces shared keys, which then bug 1 takes out.
3. **Non-idempotent create flow under H12.** Form's two-step submit (upload, then create-project) leaves no safe retry path when Heroku times out mid-flight. Source of duplicate projects (e.g. Asset Centric View ×2, Workforce Scheduling Admin Settings Prototype ×2) and the 119 unreferenced S3 objects from failed creates.

**Audit numbers:** Initial run found 9% orphan rate (7 of 80 image/video rows). Re-audit later same day: 5% (4 of 79) — Burndown's owner re-uploaded its broken cover via the edit modal, and Slack and Shifts (which contributed 2 orphans via the URL-paste mechanism) was deleted as cleanup. Population churns continuously; what persists is the bug class.

**Open question:** Burndown List's original broken image is not fully explained by any of the named mechanisms (Burndown has only v1 so version-delete refused, no fork relationship, no `linkImage` paste field exists for image-typed rows, owner confirmed they never deleted any project). Owner re-uploaded so it's no longer broken, but the underlying cause is still unknown. Without audit logs we can't say more.

**Recommended fix order (top of mockup, numbered for Kavya):**

1. **Audit logs + retention** — small `console.log` PR on the delete routes and upload route, paired with a Heroku log drain to a retention service (Papertrail or whatever the team already uses). Ship first so step 2 is verifiable and the next mystery solves itself.
2. **Make S3 deletes key-aware + in-render image fallback** — combined PR. Two-route key-aware-delete fix, plus an `<img onError>` fallback so the UI is graceful regardless of data drift. Heals the cards that are broken right now (Shift Worker Slack Experience's three dead videos).
3. **Validate / copy-on-write Foundry URLs in linkVideo** — closes the upstream paste mechanism. S3 server-side `CopyObject` to a fresh key under the new project's namespace.
4. **Pre-signed direct-to-S3 uploads + idempotency keys on POST /api/projects** — eliminates the H12 retry / orphan / duplicate-project class entirely. Largest scope; can land on its own timeline.

**Owner of fixes:** Kavya. Adrian (designer) ran the investigation; Kavya owns the four-step fix plan above and the tooling decision on which retention service to drain logs to.

**Decision:** _Pending — handoff to Kavya._

---

## Gallery card — when there's no image (`gallery-card-no-image.html`)

**Problem:** Today, projects published with only a video upload (or no media at all) render with a pale gradient cover that sits awkwardly between image-led cards in the gallery. The "Unified Monitoring · Sales and Service" card in production is the canonical example — it looks like a loading state that never completed, even though the underlying project has a video.

**Variants explored** (6, sorted by ambition):
- **1 — Server-side video frame on upload** — Upload route grabs a frame at ~10% of duration via `ffmpeg`, saves alongside the video as a sibling JPEG. Card uses the JPEG as cover. Best long-term answer; real content, captured once, scales. Cost: ffmpeg in the upload pipeline, ~30 lines + one-time backfill.
- **2 — Client-side `<canvas>` frame grab** — Hidden `<video>` element seeks to 0.1s, paints onto a `<canvas>`. Zero backend. Cost: every gallery render downloads enough video bytes to paint a frame (MBs per card); CORS on Bucketeer; format support spotty. Don't pick.
- **3 — Live looping `<video autoplay muted loop>` cover** — Maximum visual impact for video-led projects. Cost: data usage on gallery, motion preferences, autoplay rules vary by browser, battery on mobile. Best as opt-in card variant, not default.
- **4 — Designed "video" placeholder card** — Dark background, big play-icon glyph, duration chip. Honest, accessible, predictable. Cost: doesn't show real content; every video-only project looks identical.
- **5 — Prefer first image among project's media** — Cheapest fix. ~3 lines in `findCoverImage()`: filter media to type=image first, then fall back. Most projects probably already have at least one image (Figma export, screenshot). Doesn't help truly video-only projects.
- **6 — Synthetic cover from project metadata** — Cloud color gradient + cloud icon + project title rendered as text. Like a procedural OG image but for the gallery card. Always intentional. Cost: introduces a new visual genre (synthetic vs photo); long titles need auto-sizing.

**Comparison axes:**
- **Backend change:** 1 — yes. 2 — maybe (CORS). 3, 4, 5, 6 — no.
- **Real content shown:** 1, 2, 3 — yes. 4, 6 — no. 5 — when image exists.
- **Effort:** 5 (~15 min) < 4 (~1 hr) < 2 (~30 min, but risky) < 6 (~3 hr) < 1 (~1 day) ≈ 3.
- **Risk:** 4, 5 — none. 6 — visual inconsistency. 2, 3 — high (data, format support, motion).

**Recommendations:**
- **Cheapest immediate win:** 5 (prefer first image) — fixes ~80% of cases for ~zero work.
- **Best paired fix:** 5 + 4 — image when available, designed placeholder when truly video-only.
- **Best long-term answer:** 1 (server-side frame on upload) — converts each video into a thumbnail at upload, real content, scales.
- **Don't pick:** 2 (client-side grab — too costly per render), 3 (live loop — too aggressive as default).

**Decision:** _Pending — awaiting user pick._

---

## Heroku migration drift — diagnosis & rollout fix (`heroku-migration-drift.html`)

**Problem:** Live site at `experience-foundry-5d759c060763.herokuapp.com` throws 500s on every taxonomy and project call. The "New Gallery Item" dialog opens but Job Performers and Clouds never load; submitting the form returns `500 Internal Server Error`. Network panel shows the cascade: `GET /api/taxonomy` × 3, `GET /api/projects`, `POST /api/projects`, all 500.

**Root cause:** Migration drift. Recent admin work (commits `17530d0`, `29fb560`, `5a02b9b`) added new columns to `personas` and `jobs_to_be_done` via Drizzle migrations `0003_cheerful_lady_mastermind.sql` and `0004_lonely_umar.sql` — `description`, `image_key`, `glyph`, `accent_color`. But the Heroku `Procfile` has no `release:` command, so deploys ship the new schema-aware code without applying the matching DB migrations. `listActiveTaxonomy()` selects columns that don't exist in the prod DB; Postgres throws; drizzle bubbles it up; the route returns 500. The same pattern explains the `/api/projects` failures (it joins taxonomy on read; project creation references taxonomy rows the form never received).

**Failure chain visualised:** Client (dialog) → Route handler (`src/app/api/taxonomy/route.ts`) → Query layer (`listActiveTaxonomy()`) → Driver (drizzle + pg) → Postgres throws `column personas.description does not exist`.

**Options explored:**
- **A — One-shot CLI fix.** Kavya runs `heroku run --app experience-foundry-5d759c060763 pnpm db:migrate`. Schema catches up to running code; site recovers in <60s. No PR. Cost: doesn't prevent the bug from happening again next time we add a migration.
- **B — Heroku release phase (recommended permanent fix).** One-line PR adding `release: pnpm db:migrate` to the `Procfile`. Heroku runs the release phase after every successful build, before swapping web dynos. If migrations fail, the deploy is rejected and code never ships ahead of schema. Cost: slightly longer deploys.
- **C — Release phase + CI guard.** Everything in B, plus a GitHub Actions workflow that runs `drizzle-kit check` on every PR — fails the build if generated migrations don't match the schema, or if a PR ships schema code without a matching migration file. Cost: extra CI minutes; no value until B is in place.

**Comparison axes:**
- **Recovers prod today:** A — yes. B, C — only after first deploy.
- **Prevents recurrence:** A — no. B, C — yes.
- **Catches drift in PR review:** A, B — no. C — yes.
- **Time to ship:** A — 1 min. B — 10 min. C — 30 min.
- **Migration-failure containment:** A — manual run, contained by Kavya. B — blocks deploy. C — blocks PR and deploy.

**Recommendation:** Do **A** right now (Kavya runs the CLI command — fixes prod in under a minute), then ship **B** as a small PR — one-line `Procfile` change, reviewer Kavya, merge to main, Heroku auto-deploys with the release phase active. **C** is optional follow-up — overkill for now since drift was rare before; only worth the CI cost if it recurs after B lands.

**Order of operations:**
1. Kavya runs `heroku run --app experience-foundry-5d759c060763 pnpm db:migrate`
2. Verify `/api/taxonomy` returns 200 and the dialog loads Job Performers
3. Open PR: 1-line `Procfile` change adding the release phase
4. Reviewer: Kavya; merge to main; release phase active for all future deploys

**Parked / out of scope:** rollback strategy (drizzle-kit doesn't generate down-migrations), staging environment (none exists; migrations get their first prod run when they hit Heroku), admin UI error states for write 500s, dev-vs-prod schema-path parity (`db:push` locally vs. `db:migrate` in prod).

**Decision:** _Pending — awaiting Kavya to run the CLI; PR for B after._

---

## Teams hero — fitting 12 clouds in one row (`teams-hero-12-clouds.html`)

**Problem:** After adding Revenue Cloud and MuleSoft to the catalog, the Teams mode hero (cloud-tile grid above the "See Cross Cloud work" pill) wraps to 10 + 2 on desktop, leaving the two extra tiles stranded on the left side of the second row. The asymmetry feels lopsided against an otherwise centered hero. User wants to keep the single-row feel on desktop.

**Variants explored** (7, sorted from most surgical to most invasive):
- **A — Wrap centered** — 1-line CSS fix: `justify-content: center` on the wrapped row so the 2 leftover tiles sit centered under the 10. Solves the lopsided look but still admits "we ran out of space."
- **B — Widen container** — Push hero max-width 1280 → ~1500px so all 12 fit without wrapping. Single row preserved. Caps at ~13–14 clouds before the same problem returns.
- **C — Top-10 + "+ 2 more" tile** — Show 10 most-used clouds, replace 11th/12th slots with a single "+ More" tile that expands a drawer below. Scales gracefully past 12. Cost: requires curatorial decision about which 10 are "primary" (could be sorted by usage).
- **D — Pagination dots** — 8 clouds per page with arrow buttons and dot indicators. Tiles stay readable. Hides clouds behind clicks; pagination feels disproportionate for only 4 hidden items.
- **E — Horizontal carousel with edge fade** — Single scrollable row, native scroll on touch/trackpad. Most familiar mobile pattern. Cost: first-time users may not realize there's more; mouse-only desktop users hit friction (suggest hybrid with D's arrow buttons as fallback).
- **F — Primary + secondary tier** — 8 most-trafficked clouds get big tiles; 4 long-tail clouds become pill chips below. Strongest hierarchy. Cost: curatorial call gets political (whose cloud is "secondary"?), and the chip-vs-tile boundary is hard to keep updated.
- **G — Compress tiles by ~18%** — Shrink width 110→92px, icon 48→40px, gap 12→8px so all 12 fit in current container. Simplest fix. Cost: labels feel cramped, longer cloud names truncate, and same problem returns the next time a cloud is added.

**Comparison axes:**
- **Single row preserved:** B, C, D, E, G — yes. A — no. F — sort of.
- **All 12 visible at rest:** A, B, F, G — yes. C, D, E — partial (need interaction).
- **Scales past 12:** A, C, D, E, F — yes. B — caps at ~14. G — caps at current max.
- **No new interaction:** A, B, F, G — none. C, D, E — adds clicks/scroll.

**Recommendations:**
- **Minimum churn for now:** B (widen) — solid until ~14 clouds.
- **If the catalog will keep growing:** C (Top-10 + More).
- **If you want native modern feel:** E (carousel), with D's arrow buttons as a fallback for mouse-only users.
- **If hierarchy matters more than equality:** F (primary + secondary).

**Decision:** _Pending — awaiting user pick from A–G._

---

## Contributors — 8 alternative treatments (`contributors-treatments.html`)

**Problem:** The Contributors section on the project detail page feels small and lifeless — 28px avatars in a 4-column grid with a tiny role pill stacked under each name. The shipped treatment doesn't carry its weight: avatars are too small to recognize people, role pills feel grafted on, and the section reads as a directory dump rather than a meaningful slice of the page.

**Reframe:** The deeper question isn't "make avatars bigger" — it's "what is this section *for*?" Several distinct jobs hide in it: **credit** (recognition), **connection** (Slack reachability), **discovery** (find experts who shipped in this space), **trust** (provenance signals quality). Different treatments emphasize different jobs.

**Treatments explored:**
- **00 Current** — baseline for comparison.
- **01 Big & Quiet** — Same shape, just give it room. 64px avatars, generous spacing, role becomes a corner badge clipped to the avatar. Lowest-risk fix; the size bump alone probably solves "lifeless."
- **02 Editorial Masthead** — Names flow as serif text like a magazine masthead or film credit. Monogram avatars nestle inline with the type. Reads as authorship, not directory. Tonally bold; breaks the otherwise sans-serif system.
- **03 Avatar Mosaic** — Tightly-packed 56px wall, no labels. Names live in tooltips on hover. Role encoded as a colored ring around each avatar. Cast-wall energy, density-first. Cost: hides names behind interaction (a11y/SEO/print concern).
- **04 Role-Grouped Rows** — Group people by role with a colored axis bar per group ("DESIGN", "PM", "ENGINEERING"). Reading top-to-bottom answers "who's the designer?" without scanning. Holds up at any size.
- **05 Bio Cards** — Each contributor is a row card with a 48px avatar, role chip, contextual subtitle ("designed v1, v2"), and a "→ their other work" link. Threads this project to the contributor's body of work elsewhere on the gallery. Doubles each contributor as a discovery surface.
- **06 Trading Cards** — Vertical tiles with role-tinted gradient backdrops; subtle hover lift + tilt. Closer to a social-app card than an org chart. Loud — risks looking gimmicky.
- **07 Slack Presence Ribbon** — Horizontal scrollable row of 72px avatars with Slack online dots, "active 2h ago" timestamps, one-tap "DM →" link. Treats contributors as a current team you can ping right now.
- **08 Photo Collage** — Avatars staggered in a non-grid arrangement, each with a soft role-colored glow halo behind it. Names set in serif italic underneath. Most editorial; absolute positioning is brittle on mobile.

**Strategy framing:**
- **Cheap fix** = 01. Most of the "lifeless" complaint is just sizing. No new data, no new mental model.
- **Interesting fix** = 05 (Bio Cards) or 07 (Presence Ribbon). These change *what the section is for*. 05 turns it into a discovery surface threading projects to people. 07 turns it into a collaboration launchpad.
- **Most expressive, most risky** = 02, 06, 08. They'd shift the tonal feel of the whole detail page, which may or may not be wanted.

**Decision:** _Pending — exploration only, awaiting user direction._

---

## Contributors — actionable variants (`contributors-treatments-actions.html`)

**Problem:** Round-1 surfaced two clear directions — **Big & Quiet** (restraint) and **Trading Card** (personality). Round 2 layers in two new requirements that fundamentally shift what the section is for:

1. **DM in Slack** per contributor — eliminates the "what's their handle?" friction. Already feasible in this app (Slack integration exists).
2. **Filter the gallery by contributor** — *new functionality*. Turns Contributors into a real discovery surface: "show me everything Mara has shipped." Backend would need a `?contributor=<id>` filter on the gallery query.

**Variants explored** (6, split by base × affordance pattern):

- **09 Quiet + Hover Reveal** — Big & Quiet base. Icon buttons rise from the avatar on hover; role pill fades back. Cleanest at rest. Cost: hover-only is broken on touch (needs long-press fallback or graceful degradation to 10 at small breakpoints).
- **10 Quiet + Persistent Links** — Both actions live as small text links beneath the name, always visible. Counts ("11 projects") give the filter teeth. Best balance of restraint + discoverability + touch-friendliness.
- **11 Quiet + Tap Popover** — Same clean grid as 09, but hover/tap opens a mini-profile popover with name, role, project count, and DM/Browse CTA buttons. Treats each person as a thing you can "open." Polished feel; positioning fragile near grid edges.
- **12 Card + Action Footer** — Trading Card base with a glassy footer pinned to each tile. Slack icon on the left, "7 projects →" on the right. Most discoverable Trading Card variant; the footer adds ~36px height per card.
- **13 Card + Flip on Hover** — Most expressive interaction. Card flips like a baseball card to reveal a dark back side with project count, last-active stat, and DM/Browse buttons. Sells the section as alive. Cost: hover-only fully breaks on touch (needs explicit tap-to-flip with back button); risk of feeling gimmicky against a restrained page.
- **14 Card + Count Badge + Hover Actions** — Notification-style count badge always visible on the avatar (signals "body of work" without any hover). Slack/Browse chips reveal on hover beneath the role pill. Quiet rest state, durable signal.

**Comparison axes:**
- **At-rest action visibility:** 10, 12 = always visible. 09, 11, 13, 14 = hover/tap to reveal.
- **At-rest count visibility:** 10, 12, 14 = visible. 09, 11, 13 = hidden until interaction.
- **Touch-friendly:** 10, 11, 12 = yes. 09, 13, 14 = needs touch fallback.
- **Tonal weight:** 09–11 quiet; 14 medium; 12 loud; 13 loudest.

**Recommendations:**
- **Quietest with full functionality:** 10 (Persistent Links) — both actions persistent, counts make filter feel like a real promise.
- **Trading-card energy + everything visible:** 12 (Action Footer).
- **One beautiful interaction:** 13 (Flip) — but only if comfortable adding a touch-tap fallback and accepting some gimmick risk.
- **Sleeper pick:** 14 (Count Badge) — count-as-notification is a quiet, durable signal even before anyone hovers.

**Decision:** _Pending — awaiting user pick from 09–14._

---

## Contributors — mobile sheet patterns (`contributors-treatments-mobile.html`)

**Problem:** Round 2 picked among 6 desktop variants (09–14) for the actionable Contributors section. Mobile fundamentally shifts the calculus and three things change at small screens:

1. **Hover dies.** Variants that hide actions behind hover (09, 13, 14 on desktop) all need a real touch path. They converge on the same answer: tap the avatar → bottom sheet.
2. **Density flips.** 4-column grids collapse to 2-col (sometimes 1-col). Card-based variants (12, 13, 14) get vertically tall.
3. **Slack DMs are *better* on mobile.** A `slack://` deep-link opens the Slack app directly to a DM. On desktop it opens a browser tab. So the DM affordance is *more* valuable on phone, not less.

**Three variants drawn at 375px (iPhone width):**

- **M11 Quiet + Tap-to-Sheet** — Cleanest at-rest screen. 2-col grid of name + avatar with tiny corner role pill. Tapping any avatar lifts a bottom sheet with name, role, project count + last-active, two large CTA buttons (DM in Slack / Browse N projects), and an optional "Recent shipped work" list of 1-2 project thumbnails. The sheet → modal/popover on desktop, so one component covers both surfaces.
- **M12 Card + Action Footer** — 2-col trading-card grid; glassy footer pinned to each tile with Slack icon and "7 →" count link. No interaction needed to act. Ships fastest because nothing new is required, but it's the heaviest mobile screen at 8 contributors (~560px section height) and the gradient repetition reads as decorative noise.
- **M14 Card + Count Badge + Tap-to-Sheet** — Same trading-card grid with always-visible count badge on the avatar (notification-style). Tapping any card lifts the same sheet from M11. Best-of-both-worlds: rest state already signals "body of work," interaction surfaces actions cleanly. Cost: count badge competes a bit with role pill; visually busier than M11.

**Slack deep-link mechanics:** `slack://user?team=<workspaceId>&id=<userId>` opens directly to a DM in the iOS/macOS Slack app. Falls back to `https://app.slack.com/...` if Slack isn't installed. Worth wiring once and reusing across all desktop+mobile variants.

**Decision recommendation:** Introduce the **bottom-sheet pattern** once — it'll be useful elsewhere in the app (work-item details on mobile, filter pickers, mobile menus). Then choose between **M11** (quietest, sheet-only) and **M14** (badge-at-rest, sheet for actions). **M12** is the fast-ship option that requires nothing new but is the heaviest screen.

**Decision:** _Pending — awaiting user pick. Open question: does the gallery need a `?contributor=<id>` filter route to make the count link viable?_

---

## Community Tag Suggestions (`community-tag-suggestions.html`)

**Problem:** Reviewing a peer's project, you can sometimes see attributes the owner didn't claim. The triggering example: a project with every hallmark of a **Headless** work stream that didn't say so. Today there's no graceful path beyond a Slack DM, and that knowledge stays out of the gallery's metadata.

**Scope:** Topic tags only. Streams (Lightning / Mobile / Headless / Slack / Setup) are excluded — they affect browse navigation, so reclassification is owner/admin only.

**Modes explored:**
- **A — Suggest only:** Owner is the sole gatekeeper; suggestions are invisible until approved. Safe but bottlenecked; duplicate suggestions stack invisibly.
- **B — Crowd signal alongside:** Suggestions render next to official tags with a distinct visual (dashed purple chip + count + endorser avatars). Owner promotes with one click. Two-tier truth, owner keeps voice. _**Recommended.**_
- **C — Wiki style:** Anyone adds, anyone removes, audit log. Fastest, weakest authorship signal — doesn't fit the gallery's "this is my project" feel.

**Constraints baked in:**
- Viewers can only attach **existing** tags. "Propose a new tag" routes to admins, not the project owner. Prevents vocabulary drift.
- Suggestion limited to tags that have been used by an owner on at least one other project — the taxonomy itself filters out the meanest "dunk" options.
- Auto-promote at **3 distinct endorsers**, admin-tunable from day one. Owner gets in-app + Slack ping with one-click revert.
- Owner inbox has three actions: **Promote** (move to `project_tags`), **Keep as suggestion** (acknowledged but not committing), **Dismiss** (re-suggestion gets a higher threshold).

**Schema:** One new table — `project_tag_suggestions(id, project_id, version_id, tag_id, status, created_at, resolved_at)` with a `UNIQUE(project_id, version_id, tag_id)` constraint — plus `project_tag_endorsements(suggestion_id, user_id, created_at)`. Zero changes to `project_tags`. Promotion just moves a row out of suggestions and into the existing shape.

**Build plan:** Phase 1 — manual flow only (suggest, endorse, promote/dismiss inbox). Phase 2 — auto-promote + notifications. Phase 3 — admin "trending mismatches" view + new-tag proposal queue.

**Decision:** _Pending — feasibility mockup only, awaiting alignment on Mode B vs. A and the streams-vs-tags split before scoping a PR._

---

## Cloud Detail Desktop Hero Fix (`cloud-detail-desktop-fix.html`)

**Problem:** PR #35 ("Mobile-responsive gallery home", merged 2026-06-10) replaced the desktop two-column cloud-detail hero — title block on the left, Working Artifacts grid on the right — with a single centered column intended for phone. Working Artifacts buttons were intentionally removed pending an admin surface to manage the content. As a side effect, the centered mobile composition (160px icon halo + 80px title + JOB PERFORMERS eyebrow + chips) ended up applied at all breakpoints, so at 1200px+ the desktop hero is ~620px tall with a stranded title and a lot of empty rose-gradient real estate.

**Scope:** Desktop-only. Mobile (<768px) keeps the centered halo composition from #35 — that part is still right; it's only the desktop branch that needs a different layout.

**Options explored:**
- **A — Centered, scaled down:** Same composition, smaller dimensions: icon halo 160 → 96px, title 80 → 56px, hero bottom padding tightened. Smallest diff. Hero ~430px.
- **B — Asymmetric (title left, performers stack right):** Closest to the pre-#35 desktop. Eyebrow + 96px icon + 64px title left-aligned in a 1fr column; "Job Performers" eyebrow + chips stacked vertically in a 320px right column (where Working Artifacts used to live). Reads like a doc chapter header. Hero ~360px.
- **C — Compact horizontal banner:** Single row — 84px icon · title block (eyebrow + title + description) · vertical divider · performers stack. Smallest hero. Hero ~280px.

**Decision:** _Pending — awaiting user pick of A / B / C._ All three are gated behind `md:` prefixes; mobile stays as-is. Implementation lives entirely inside lines 954–1019 of `src/components/gallery/gallery-page.tsx`. Targeting an isolated PR today.

---

## Responsive Gallery Home (`responsive-gallery-home.html`)

**Problem:** The gallery home doesn't really respond to viewport. `gallery-page.tsx` has some Tailwind responsive prefixes (cloud-tile grid, project card grid, search row), but the five hero variants (`hero-discover`, `hero-persona`, `hero-task`, `hero-surface`, `hero-discover`) and `gallery-browse-strip` have **zero** — they're written for desktop widths only. On a phone, the "Show me how X capture data on Y" sentence either wraps unpredictably or runs off-screen, and the browse strip pills fight for room with the page edges.

**Behavior questions answered:**
- **HeroDiscover sentence on phone:** stacked sentence (each pill on its own line, with connector words "Show me how" / "on" preserved between them). Rejected: 3 labeled fields (loses the brand voice), bottom-sheet selector (too modal for the home page).
- **Browse strip on phone:** hamburger dropdown labeled with the active mode (e.g. "≡ Discover ▾"). Rejected: horizontal scroll (felt forced for navigation), two-row wrap (broke the visual rhythm).
- **Mockup chrome:** bare viewports at 375 / 480 / 768 / 1024 — no iPhone/iPad frames. Engineering clarity over presentation polish.

**Breakpoint plan:** sticking with Tailwind defaults (sm:640 / md:768 / lg:1024 / xl:1280). The 480px target lands inside the default→sm band, which is fine — the sentence-stacking behavior is identical at 375 and 480.

**Status:** Mockup awaiting user review on branch `mobile-gallery-home`. Implementation will follow once direction is approved.

---

## Status Pill (`mockups-status-pill.html`)

**Problem:** The design confidence/status indicator in the detail view was a full-width progress bar that felt disconnected from the surrounding metadata pills.

**Options explored:**
- **A — Segmented mini-bar:** Wider bar segments (14px) inside a pill, with the stage label beside them.
- **B — Fraction badge:** Stage label + a colored "4/5" badge inside the pill.
- **C — Progress ring:** A small radial SVG indicator + label.
- **D — Tinted pill:** Colored background pill with dot icon + "4 of 5" text.
- **E — Mini track with label:** Stacked layout — bar on top, label below, inside a slightly taller pill.

**Decision:** We chose **A (segmented mini-bar)**. It reads quickly at small sizes, doesn't introduce a new visual language (rings, badges), and fits naturally into the existing pills row without drawing too much attention.

---

## Status Tooltip (`mockups-status-tooltip.html`)

**Problem:** The mini-bar alone doesn't explain what each stage means. We needed a way to show the full progress track + a definition of the current stage on hover.

**Options explored:**
- **Dark tooltip:** High-contrast dark background, white text, full segmented track with labels, divider, and stage definition.
- **Light tooltip:** White background with subtle border, same internal layout.

**Decision:** We chose the **dark tooltip**. It creates a clear visual layer separation — the tooltip feels like a focused "inspector" that doesn't blend into the page. The light version felt ambiguous against the white card backgrounds.

---

## Detail Layout (`mockups-layout.html`)

**Problem:** The Overview section (description, JTBD, links, status) had grown organically and the information architecture wasn't clear. We explored how to restructure it.

**Options explored:**
- **Option 1 — Metadata sidebar:** Description + JTBD left, status stepper + links + actions in a right sidebar.
- **Option 2 — Status inline in pills:** Confidence indicator lives in the pills row, all links unified in one flat row below.
- **Option 3 — Card blocks:** Chunked info in a 3-column grid (status card, links card, JTBD card).

**Decision:** We chose elements from **Option 2** — specifically, the inline status pill approach. We split the pills into two groups: tappable topic pills (personas, tags) above the hero, and non-interactive status pills (size, status, confidence, date) below the hero. This keeps the page scannable without adding new structural elements like sidebars or card grids.

---

## Related Section (`mockups-related.html`)

**Problem:** The "Related Projects" section subtitle listed all matching JTBDs inline (e.g., "Teams also working on X, Y, Z") which became a run-on sentence with 3+ matches. Also unclear when different cards matched for different reasons.

**Options explored:**
- **Single JTBD match:** "Teams also working on [JTBD]" — works fine.
- **Two JTBD matches:** Still readable as a comma list.
- **Three+ matches:** Gets too long, becomes a wall of text.
- **Generic label + JTBD chips:** "Related by shared goals" heading + tappable JTBD chip row above the grid.
- **Per-card match reason:** Generic heading + each card shows its own JTBD reason as a chip.
- **No JTBD match (persona only):** "Other projects for [Persona]" — different label pattern.

**Decision:** We chose **per-card match reason**. Each related card shows a small chip indicating WHY it's related (which JTBD it shares). This scales cleanly regardless of match count and is more informative than a single aggregated label — especially when different cards match for different reasons. The chips use neutral styling (not cloud-colored) to avoid implying they're cloud identifiers.

---

## Mobile Responsive (`mockups-mobile-responsive.html`)

**Problem:** The gallery had minimal responsive handling. At phone widths (375px), the filter popover overflowed off-screen, the form classification row was unreadable, carousels had no touch support, and the cloud banner wasted 75% of the viewport with fixed height.

**Issues audited:**
1. Filter popover (520px fixed) clips on mobile
2. Form classification row (6-column grid) unusable on phone
3. No touch/swipe on carousels
4. Cloud banner height fixed at 520px
5. "New Gallery Item" button text overflows topbar
6. Confidence tooltip hover-only (unreachable on touch)
7. Particle canvas performance cost on mobile
8. No small-phone breakpoint (≤480px)

**Fixes implemented:**
- **Filter popover:** Full-screen sheet at ≤768px with header/close button and scrollable content
- **Form row:** Reflows to 2-col → 3-col → full-width stacked rows
- **Carousel:** Touch swipe events (50px threshold) on detail carousel + lightbox
- **Cloud banner:** `height: auto` on mobile, reduced padding, smaller title/icon
- **Topbar:** Icon-only add button (text hidden in span)
- **Confidence tooltip:** Tap-to-toggle via click handler on touch devices, max-width constrained
- **Particles:** Skipped entirely on `innerWidth < 768`
- **480px breakpoint:** Added for hero cloud buttons, form row full-stack, smaller detail title

**Decision:** Prioritized usability over visual richness on mobile — particles are decorative and costly, the popover needed a full rethink as a sheet pattern, and the banner needed to respect content height rather than forcing a fixed viewport percentage.

---

## Persona Poster Hero — parked exploration (`persona-poster-hero.html`, `personas-on-detail.html`, `personas-details-density.html`)

**Idea:** When a designer filters the gallery by a single persona (or taps a persona pill on a detail page), the hero zone transforms into a "poster" for that persona — artwork, brief description, stats — and the grid below filters to relevant items. Modeled on the teams browse mode's treatment of clouds.

**Status — parked.** Not in any current PR. Depends on the contributors-personas split (PR #5) being merged and given some real-world use first, plus design conversations around persona content (description, artwork, stats) and the cross-cloud color question (e.g., what color does the "Admin" persona inherit when it appears in multiple clouds).

**What's already explored:**
- `persona-poster-hero.html` — five hero treatments (side-by-side, centered banner, full-bleed cloud color, compact strip, image-led split) plus cross-cloud color variations.
- `personas-on-detail.html` — six placement options for the persona section on a project detail page (eyebrow row, sentence in Overview, sidebar callout, tinted band beneath hero, card in Details grid, floating glance card).
- `personas-details-density.html` — sparse-vs-dense scenarios for the Details grid once a persona card joins the mix.

**Decisions taken from those mockups (already shipped in PR #5):**
- Personas live in a full-width card below the existing Open items / Design Feedback Loop 2-up row in Details. Card hidden when no personas exist.
- Pills use the cloud-tinted treatment (faint cloud-color background, dot, cloud-color text and border). Smooth 240ms ease-in-out hover that deepens the tint.
- Tap-to-filter behavior — clicking a persona pill navigates to `/?personas=<name>`. The persona-as-destination idea (poster hero) is the larger follow-up.

**Open questions for future-you (or Kavya):**
- Filter URL (`/?personas=Dispatcher`) with hero takeover, or a real `/persona/<name>` route?
- What stats matter? "Active items," "total items," "releases" are easy. "Top topics within persona" needs aggregation work.
- Multi-persona behavior — fall back to Discover hero when 2+ are selected?
- Cross-cloud personas (Admin spans Slack/Platform/Service/Marketing) — which cloud color? Primary cloud disambiguator?
- Where does persona content live — hardcoded in `legacy-gallery-data.ts` (current pattern), or a richer DB-backed schema so it's editable without code deploys?
- Artwork at scale — 32+ canonical personas. Start with letter glyphs and selectively upgrade?

**Next step:** discuss with Kavya once PRs #3–#6 are reviewed and merged. Add as a topic to `kavya-discussion.html` when ready to formalize.

---

## Cross Cloud entry point on Team hero (`team-hero-cross-cloud.html`)

**Problem:** The Teams browse mode shows 10 cloud tiles ("pick a cloud to dive into"), but Cross Cloud work has no entry point in the hero. Cross Cloud isn't an 11th cloud — it's a meta-filter that crosses the cloud taxonomy — so any affordance has to communicate that distinction without lying about it being a peer choice.

**Options explored:**
- **A — Calm white-glass pill, centered below tiles:** Same surface treatment as the tiles, smaller pill shape. Quietest option.
- **B — Wide gradient pill:** Carries the established Cross Cloud gradient (rose → violet → sky) at low alpha. Centered below the tiles. Verb-first label ("See Cross Cloud work →").
- **C — Inline phrase with embedded chip:** "Or, work that spans multiple clouds — [Cross Cloud →]". Teaches the concept on the spot.
- **D — Eleventh tile:** Same shape as cloud tiles but with the gradient. Maximum discoverability, maximum conceptual confusion.

**Decision:** We chose **B (wide gradient pill)**. Three reasons:
- **Visual continuity** — same gradient already used on card footer chip, detail eyebrow chip, and active filter chip. Users see one consistent Cross Cloud signal across surfaces.
- **Conceptual honesty** — a pill below the tiles physically says "this comes after the clouds, separately." Option D's tile-in-grid would imply Cross Cloud is one of the clouds.
- **Action language earns the size** — "See Cross Cloud work →" makes it explicit it's a CTA, not a category. The gradient + ✦ + label + arrow combine for enough weight to not feel orphaned, without competing with the tile row.

Why not D: same gesture as cloud tiles, very different destination (cross-cloud filter view, not `/cloud/{key}`). That's the kind of thing that builds quiet user confusion.

**Implementation notes:** depends on PR #12 (`arapp/cross-cloud-filter`) being merged first — the button's destination (`/?crossCloud=true`) doesn't filter anything until that lands. Will live on its own branch (`arapp/team-hero-cross-cloud`) cut from main once #12 merges.

---

## Required field indicators in the New / Edit form (`required-fields-and-internal-items.html`, `form-required-iteration.html`)

**Problem:** The New / Edit Gallery Item form had no visual signal of which fields were required, so submitting a half-filled form returned API errors with no upfront warning. The tension: we want a high quality bar, but the gallery hosts both customer-facing prototypes (cloud + persona) and internal tools (this app itself, design system tools, etc.) where cloud and persona don't apply.

**Options explored:**
- **A — Asterisk + "required" badge** — conventional but doubly-marked, visually busy.
- **B — Two-tier badge system** — "Required" (red) + "Encouraged" / "Recommended" (blue) labels, each with an inline value-explanation hint.
- **C — Required-only tag, hints in placeholders** — only required fields get a label tag. Optional/encouraged fields rely on the absence of the tag plus richer placeholder text to communicate value.

**Decision:** **C — required-only tag, hints in placeholders.** Three reasons:
- Cleanest visually — matches the pattern in Linear, Notion, GitHub Issues. The absence of "required" is itself the signal.
- The two-tier system added vocabulary noise without adding clarity. "Encouraged" was too soft, "Recommended" was conventional but didn't carry the *why*.
- Placeholders can carry the value-explanation: "Add a cloud — drives card color, browse, filters" teaches in the moment without adding a third visual layer.

**Required (gating, tag visible):** Title, Cover image, Description.
**Soft (no tag, placeholder explains value):** Clouds, Job Performers, Links.
**Optional (no tag, no explanation):** everything else.

**The internal-item question (parked):** Cloud and Persona are intentionally *not* required because the gallery hosts internal tools that don't fit the cloud taxonomy. The card treatment for these items (e.g., "Internal Tool" pill) is a separate, larger design conversation — see `required-fields-and-internal-items.html` section B for sketches. Not part of the required-fields PR.

---

## Versions vs Forks (`version-fork-treatment.html`, `version-fork-detail-variations.html`, `forks-vs-related-treatment.html`, `forks-on-gallery-grid.html`)

**Problem:** When a non-contributor wants to evolve someone else's project, they can't make a new version (versioning is contributor-only — see Version Snapshot Model). They need a different mechanism: a fork. We had to decide what a fork actually *is* in the data model, how it appears on detail pages alongside versions, and how it's surfaced in the browse grid.

### Core principle

**Forks are not versions.** They are separate projects with a lineage link to a source. They have their own version timeline, their own contributors, their own gallery card. The source's version timeline only ever contains its own versions.

### Detail page

- The source's detail page shows its own version timeline plus a separate **"Forks of this work"** strip listing fork cards.
- The fork's detail page shows a **lineage banner at the top** ("Forked from Pipeline Dashboard Refresh · v3 · by @arapp") and then its own clean version timeline.
- Considered but rejected: branch markers on the timeline (visually conflates versions and forks), full lineage tree (over-engineered for expected fork frequency).

### Card treatment (used in Forks strip and gallery grid)

Forks share the same card primitive as everything else — same shape, same proportions, same scan rhythm — but with two additions:
- **Corner tag:** A small "↰ Fork" badge on the thumbnail (green for first fork, purple for second, etc.).
- **Source reference:** "↰ from Pipeline Dashboard Refresh · v3" line in the meta area. Source name + version provides full context, especially valuable on search results pages.

### Gallery grid

- **Fork cards** carry the fork tag and source reference (as above).
- **Source cards** get a small "N forks" badge in the lower-right of the thumbnail when forks exist.
- Lineage is visible from both directions without disrupting the grid's regular rhythm.
- Considered but rejected: invisible (forces a click to learn lineage), family clusters (breaks grid rhythm, demotes forks to half-size, falls apart under sort/filter changes).

### Behavior decisions

- **No "Forks" filter chip** — toolbar stays simple; forks always appear in the grid, identified by their tag.
- **Click on source's "N forks" badge** navigates to the source detail page and scrolls to the Forks strip. No hover popover.
- **Re-forking allowed** — any project can be forked, including forks. Lineage is just a parent pointer.
- **Sort by recency uses the fork's own most-recent update**, not the source's.
- **Identical treatment across all browse modes** (Discover, Teams, Persona, Task, Surface).
- **Fork count badge shows the exact number** (no truncation), accepting some badge-width variance for honesty.
- **Anyone with gallery access can fork.** Forks are how non-contributors propose evolution. Source team isn't affected by the fork's existence.
- **No signal on the fork when source advances past the fork point.** Fork is its own project; source's later progress doesn't change the fork's history.
- **Fork list is publicly visible on the source's detail page.** Matches the gallery's open-by-default norms; helps source team see how their thinking propagates.

### Why this matters

The whole forks-vs-versions distinction exists to prevent **project hijacking** — without it, any designer could "make a new version of" someone else's project and lock the original author out. By splitting the concept (versioning is for contributors, forking is for everyone else), we keep authorship boundaries clean while still letting work build on work.

---

## Fork CTA Placement on Detail Page (`fork-cta-placement.html`, `fork-cta-by-role.html`)

**Problem:** "Fork this work" needs an entry point on every project's detail page. We first explored five generic placements (`fork-cta-placement.html`), then realized the menu-versus-button question depends on viewer role — creators don't fork (they version), so the menu contents differ (`fork-cta-by-role.html`).

**Options explored — placement (generic):**
- **A — In the actions menu (⋯ dropdown):** Lowest visual weight; familiar pattern from GitHub/Notion.
- **B — Outline button next to the title:** First-class but quiet; echoes the green ↰ used on cards.
- **C — Primary green button next to the title:** Maximum visibility; risks being aggressive for a niche verb.
- **D — Card in the Details grid:** Room to explain what forking means; below the fold.
- **E — Persistent sidebar action panel:** Always visible; restructures the page layout (most invasive).

**Options explored — by role:**
- **Option 1 — Role-split CTA:** Creators keep the `⋯` menu (Edit/Delete/Version). Non-creators get Fork as a visible outline button next to the title.
- **Option 2 — Universal menu:** Render the `⋯` menu for everyone. Items vary by role: creator sees Edit/Delete/Version, non-creator sees Fork, guest sees Fork (sign-in flow).

**Decision:** We chose **Option 2 — Universal menu** (Variant A placement). The `⋯` menu is the canonical home for project-level actions; we keep the page chrome consistent across roles and just swap the menu contents based on viewer permissions. Creator menu = Edit / Publish new version / Delete. Non-creator menu = Fork this work. Guest menu = Fork this work (routes to sign-in, then back to the fork action).

The single-item menu for non-creators is a known discoverability cost, but it's outweighed by visual consistency and the fact that future verbs (Share, Open in tool) will naturally fill that menu over time.

---

## Forks Strip on Source Detail Page (`forks-strip-rendering.html`, `forks-strip-hybrid.html`, `detail-page-with-forks-strip.html`)

**Problem:** When a project has been forked, viewers landing on the source's detail page need a way to see the forks. The "↰ N forks" badge on the source's gallery card only conveys count — clicking through to the detail page should let users actually see and visit the forks themselves.

**Options explored:**
- **A — Count-only badge** in the metadata pills row.
- **B — Section header** with count + contributor avatar stack + "View all" link.
- **C — Row list** with thumbnail, title, contributor, recency.
- **D — Card grid** (3-up, like Related Projects).
- **E — Horizontal scroll strip** of cards.

**Decision:** We chose a **B + E hybrid** with a **secondary count pill** (Variant A) in the header. Specifically:

- A **"↰ N forks" pill** in the existing metadata pills row, which scrolls down to the Forks section when clicked. Lightweight secondary entry point.
- A **Forks section** between Contributors and Related, with the heading carrying count + avatar stack (capped at 3, with "+N" overflow), and a horizontal-scrolling strip of fork cards below it.
- A **"View all" link** in the heading appears when fork count exceeds what fits in the strip (≥ 4); hidden at low counts (1–3).
- **Section ordering**: At a Glance → Overview → Details → Contributors → Forks → Related.
- **TOC sidebar** gets a "Forks" entry (only rendered when the section exists, mirroring the existing pattern for Contributors and Related).

**Empty state:** None. When `forkCount === 0`:
- The "↰ N forks" pill is not rendered.
- The TOC entry is not rendered.
- The Forks section itself is not rendered.

The page composition for unforked projects stays visually identical to today — the feature only manifests once forks exist.

**Why this wins on responsive:**
- One pattern (horizontal scroll strip) renders on every device size. Card width adjusts (240px desktop / 200px mobile), eyebrow truncates ("Field Service · v3" → "v3"), but no breakpoint-specific layout fork.
- Constant-height section regardless of fork count. Whether 1 or 50 forks, the rest of the page doesn't shift.
- Horizontal swipe is a native mobile gesture. The 3-up grid (Variant D) was rejected primarily for its mobile breakpoint cost.

---

## Version Timeline — Mobile Adaptive (`version-timeline-mobile-adaptive.html`)

**Problem:** The existing segmented pill row works on desktop but breaks below ~640px. The fit-detection math under-counts pill widths (causing the rightmost pill to clip past the viewport edge), and even when the math is right the "+older / +newer" overflow caps consume so much space that the visible window collapses to "mystery, p1, p2, mystery." Multiple attempts to tune the constants and even rewrite the measurement to use real DOM widths failed to make the pattern look right at 360px — the design fundamentally needs ~500px of horizontal room to earn its complexity.

**Options explored:**
- **A — Tune the existing fit math:** Bump `APPROX_PILL_WIDTH` and `APPROX_CAP_WIDTH` constants. Tried 96→104→110→120 px and 88→105→115 px; rightmost pill kept clipping past the viewport edge.
- **B — Measurement-based rewrite:** Use refs + `getBoundingClientRect` on real pills, dynamically loop until they fit. Worked correctly in theory but at 360px the visible window still degenerated to "+older, active, +newer" — three pills' worth of value, none of which is timeline-shaped.
- **C — Horizontal scroll fallback:** `overflow-x-auto` on the row. Broke button hit areas and turned the timeline into a scroll-jail; rejected after one attempt.
- **D — Adaptive: pill row on desktop, dropdown on mobile (chosen):** Render two presentations of the same state. Pill row inside `hidden sm:flex`, full-width dropdown picker inside `flex sm:hidden`. The dropdown shows the active version + position ("4 of 6") in a single tap target; tapping opens a vertical menu of all versions. Eliminates the fit-detection problem entirely below 640px.

**Decision:** We chose **D — Adaptive**. Below ~640px the timeline metaphor stops paying for itself; the dropdown's two-tap cost is cheaper than a clipped or collapsed timeline. Above 640px the pill row stays — adjacent versions visible, dates underneath, overflow caps for cadence.

**Why this wins:**
- One source of state, two presentations swapped by media query — no JavaScript breakpoint logic, no measurement edge cases.
- Dropdown handles ANY label length, ANY version count (scrollable menu) — robust where the pill row was fragile.
- "4 of 6" position indicator preserves the at-a-glance value the timeline was designed for.

**Tradeoffs accepted:** Lose adjacent-version preview on mobile; switching takes two taps instead of one. Both are acceptable given the alternatives broke worse.

---

## Versions + Forks — Phase 1 Schema (`versions-and-forks-combined-plan.html`)

**Problem:** The combined versions + forks plan needed three architectural calls before Phase 1 (the foundational migration) could ship. Each had different blast radius, and they interlock — the choice on storage shape changes the cost of including more fields, which changes the cost of the lineage migration.

**Resolved on the 2026-05-28 sync (Adrian + Kavya):**

### 1. How per-version content overrides are stored — Option B

Each version may carry its own `summary`, `media`, `successCriteria`, and `workType` (the 5-stage confidence scale). Today these live across `stories` (1:1, with `project_id` as PK), `project_links`, `success_criteria`, and `project_metadata.work_type` — none keyed by version.

- **Chosen — Option B:** Add a nullable `version_id` FK on each affected child table (`stories`, `project_links`, `success_criteria`). For `workType`, move the existing `project_metadata.work_type` column onto `prototype_versions.work_type`. Backfill existing rows to each project's seed version.
- **Rejected — Option A** (composite PKs `(project_id, version_id)`): every query and join in the app would have to absorb the change. Schema-pure but largest blast radius.
- **Rejected — Option C** (overlay table with override columns or JSONB): smallest immediate footprint but introduces fallback logic and schema-on-read for the override fields.

**Implication 1 — read-side guard:** every read site that joins these tables now needs a `version_id` filter; missing the filter silently returns mixed-version rows. Add a query helper or lint guard early in Phase 1 to prevent that footgun.

**Implication 2 — `stories` PK restructure:** `stories.project_id` is currently the table's primary key (enforcing 1:1 per project). To support per-version stories without contradicting Option A's rejected composite-PK shape, drop the `project_id` PK, add a separate `id` PK, and add a unique constraint on `(project_id, version_id)`. This brings `stories` in line with the existing content-bearing 1:many pattern used by `project_links`, `success_criteria`, and `project_contributors`. The other affected tables (`project_links`, `success_criteria`) already follow this pattern and just gain a `version_id` column.

### 2. Which fields swap per version — four (workType, not the legacy status enum)

- **Chosen:** `summary`, `media`, `successCriteria`, and `workType` are all per-version. Project-level fields (clouds, personas, contributors, JTBDs, cover image) stay shared.
- **`workType` is the user-visible 5-stage confidence scale** (`Gathering Info → First Draft → Fully Defined → Refined → Final`), rendered as the segmented confidence pill on cards + detail. It already exists as a real column (`project_metadata.work_type`) and moves to `prototype_versions.work_type` in this phase.
- **Not migrated:** the legacy 4-state `ProjectStatus` enum (`exploring | validated | handed-off | shipped`). It exists in `domain/types.ts` and the DB but has no rendered UI surface — `statusLabel`/`statusVariant` in `gallery-page.tsx` are computed and never used; the Filters drawer doesn't expose status; only a hand-typed `?status=` URL param reaches it. Migrating dead code locks in shape that may want a redesign if it's ever revived. Leave the column alone for now.
- Picking four fields (rather than a smaller starter set) commits to the full per-version UI in Phase 2, not a phased rollout.

**Open follow-up — confidence rollup:** With per-version `workType`, the gallery card and search results need a rule for the project's overall confidence stage when versions disagree. Mockup at `status-rollup-rules.html` recommends Rule A (active version's workType). Not a Phase 1 schema decision; it lands in Phase 5 (cards) or Phase 6 (polish).

### 3. Lineage columns — rename + add

The repo already has `parent_project_id` on `projects`, used by an existing `forkProject()` helper.

- **Chosen — rename + add:** Rename `parent_project_id` → `forked_from_project_id`, add `forked_from_version_id`. Update `forkProject()` and every other reference in the same PR.
- **Rejected — reuse `parent_project_id` as-is:** smaller migration, but the generic name doesn't make fork semantics explicit, and we'd live with that ambiguity in a now-named domain.

**Implication:** the rename touches every call site that reads `parent_project_id`. Audit the repo before writing the migration so the PR ships atomically (rename + all references in one diff).

### Why this combination matters

The three resolutions together describe the largest migration shape on the menu — Option B + 4 fields + a rename. That moves Phase 1's estimate from ~3 days to ~4–5 days · 1 PR. It also means **Phase 5 (card & grid surfaces) no longer needs to ship in parallel as a hedge**; the natural Phase 4 → 5 sequence resumes.

Plan corrections that still apply: migration filename is `0004_*` (not `0023`); the table is `prototype_versions` in code (not `versions`).

---

## Phase 3 — Version Creation Flow (`phase-3-version-creation-flow.html`, `phase-3-version-display.html`)

**Note (May 31, 2026):** What started as one mockup grew into two related but distinct tracks. Split into two files: `phase-3-version-creation-flow.html` for the *creation* UX (Path A CTA + modal, Path B intake-time detection prompt) and `phase-3-version-display.html` for *display & navigation* on the detail page once versions exist (where the "what changed" note shows up, how it integrates into the Overview, where the version switcher lives, and where the inline "+ New version" shortcut sits). Both are referenced together below; each file links to the other.

**Problem:** Phase 1 shipped per-version content storage; Phase 2 wired version-switching into the detail page. Phase 3 is the moment a new version is *created* — and once it exists, the detail page has to display it well. The conceptual two paths from `version-snapshot-model.html` (explicit "New version" CTA, or system-detected match during intake) needed UI: where the CTA lives, what the modal looks like, what the inline match prompt looks like during intake, how each role branches, and what to do when the non-contributor branch points at a fork flow that isn't built yet. Separately, the detail page needed an answer for how the active version's "what changed" note surfaces, how users move between versions, and where the inline shortcut to create the next version sits.

**Path A (explicit) — exploration:**
- **CTA placement: trailing slot in the version timeline (proposed).** Sits after the active version pill, dashed accent border so it reads as "next, not yet existing." Visible to contributors only; the slot collapses cleanly for non-contributors so the row doesn't reflow on role change.
- Considered: in the `⋯` menu next to the prototype CTA (consistent with where fork lives per `fork-cta-by-role.html`). Open question — possibly both, treating timeline as the primary affordance and the menu as a redundant entry point.
- **Modal:** opens in place; per-version fields prefill from the active version (summary, media, success criteria, workType, personas, JTBDs, tags, contributors); shared fields (title, cloud, surface) shown locked with an "edits apply to all versions" tag. Soft opinion: drop confidence one stage on default (Validated → Exploring) since creating a new version usually means the work is in flux again.
- **"What changed" note — hybrid (proposed).** Checking the toggle reveals an editable textarea pre-seeded with an auto-generated field diff ("Summary edited · cover replaced · 1 contributor added"). User can keep the seed, edit it, or clear and write their own narrative. Reasoning: the system knows *what* changed, the user knows *why* — seeding lowers friction without forcing the mechanical phrasing on people who have a sharper narrative ready. Becomes the version's tooltip/feed snippet on save.

**Path B (detected) — exploration:**
- **Match signal:** ≥3 identifying attributes overlap (fuzzy title + cloud + ≥1 shared persona). Trigger fires on attribute commit (chip add), not keystroke — avoids noisy banner flips.
- **Inline banner, not blocking modal.** Recommendation is to keep the banner soft and let users blow past matches; if telemetry shows that's happening when the match really should have been a version, escalate to a more disruptive treatment.
- **Three role variants of the prompt:**
  1. **Contributor on the matched project** (amber): "Continue as v3 of [match]" or "Start unrelated." The continue path routes into the same modal as Path A, prefilled from the matched project's latest version, with the user's typed title prefilled into the summary so their work isn't lost.
  2. **Non-contributor — Phase 4 target state** (purple): "Fork from [match]" or "Start unrelated." Forking creates a separate project with a lineage link. Authorship guardrail — non-contributors never see "Continue as v3."
  3. **Non-contributor — Phase 3 fallback** (neutral grey): Phase 4 isn't built yet, so the primary action is "Create as a separate project" (today's behavior) with a soft heads-up that fork-with-lineage is coming. Same end-state as today; the chrome upgrades to the Phase 4 variant when the fork flow ships.

**Display & navigation (`phase-3-version-display.html`):**
- **"What changed" note placement:** hover/focus tooltip on each version pill, plus a "See full version history" pill that opens a modal listing every version with its note and a cover-image thumbnail. Keeps the page chrome minimal while scaling to projects with many versions. Considered: always-on side rail (rejected — competes with summary, doesn't compose with future Overview blocks).
- **Integration into the Overview rhythm — Variant 2 picked:** "What's new in v3" lives as an **Overview sub-section** under the summary, using the same body-copy scale and line-height as the summary itself. Reads as a refinement on top of the grounding the summary provides, not as a non-sequitur lede. Considered: italic lede inside Overview (Variant 1, breaks at long notes), magazine-style aside (Variant 3, doesn't compose with future success-criteria/JTBD blocks).
- **Version switcher placement — Option 1 picked:** compact inline ←/→ switcher on the same row as "What's new in v3," with the timeline pill row above the summary dropped entirely. Direct version jumps live in the history modal. Considered: vertical pill stack with the modal as a tail pill (Option 2) and a side-rail stack with N-recent + overflow → modal (Option 3). Both stay in the doc as references if version-discoverability data shows the modal is hard to find.
- **Inline "+ New version" placement — Placement B picked:** the "+ New version" button sits beneath the note in a two-button row alongside "See full version history" — reads as two peer actions ("look back" and "iterate forward"). Considered: trailing slot on the head row next to the switcher (A — strongest semantic adjacency but crowds the head), and a "+" baked into the switcher as a third arrow (C — too easy to misread as "go to next" rather than "create new"). All three placements are gated by authorship; non-contributors see "Fork from this project" in the same slot. The page-level edit menu remains the canonical, always-on entry; this inline button is the in-the-moment shortcut.

**Why this shape:**
- Both creation paths converge on the same data write (prior version freezes, new version becomes active) so the implementation is a single repository function with two callers.
- The Phase 3 fallback is intentionally honest about the future — soft mention of fork primes users for the eventual upgrade without making the fallback feel broken if Phase 4 slips.
- The display side anchors readers in the project before showing what changed — summary first, then "What's new" as a sub-section. This rhythm extends to other Overview blocks we'll add later (success criteria, constraints, JTBD details).

**Open questions captured in the mockup** (decisions still to make):
1. CTA placement — timeline slot only, or also in the `⋯` menu?
2. Workflow on save — make new version active immediately, or stage as draft?
3. Confidence on prefill — opinionated reset (Validated → Exploring), or pure prefill?
4. Match-prompt aggressiveness in Path B — banner vs. modal.
5. Phase 3 fallback copy — mention "fork is coming" or stay silent?
6. Modal block during snapshot — block with spinner (recommended; sub-100ms expected) vs. fire-and-forget.
7. "What changed" note — hybrid (proposed: editable textarea seeded with field diff) vs. pure manual vs. pure auto-generated. Seed phrasing also worth a pass.

**Decision:** Pending review. Mockup ships the proposed defaults so the whole flow can be evaluated end-to-end before any of the six questions get pinned.

---

## Scale & Performance Assessment (`scale-loading-skeletons.html`, `scale-pagination-vs-infinite.html`, `scale-search-as-you-type.html`)

**Problem:** The Gallery is built for tens of projects. We need to know what breaks first as we move toward low thousands → tens of thousands of entries with concurrent authors, browsing, and per-version content. Full assessment lives in the [Scale & Performance Assessment Google Doc](https://docs.google.com/document/d/15PMTk5__w3RK8RL6ZJQxvXdhCt9V28gsJXfOXarJQVw/edit) (May 28, 2026) — these three mockups cover only the user-visible UX surfaces.

**Headline findings (from the assessment):**
- `GET /api/projects` returns the entire catalog with no `LIMIT`. The first thing to break is payload size, not query time. At ~500 projects the response is already ~1.25 MB raw / ~300 KB gzipped (estimate; needs measurement).
- `loadProjectsByIds` fans out into 13 parallel queries, and per-version sidecars (`stories`, `links`, `success_criteria`, `project_personas`, `project_tags`, `project_contributors`) are pulled for **all** versions and filtered to the active one in JS — ~80 % overfetch at 5 versions/project.
- 6 of 8 gallery filters run client-side as sequential `.filter()` passes; persona and JTBD counts recompute every render.
- The detail page's Related strip calls `useProjects(defaultProjectFilters)` — the entire catalog — to render 4 items.
- Card stagger animation uses {% raw %}`style={{ animationDelay: \`${index * 110}ms\` }}`{% endraw %} → the 100th card animates in at 11 s, the 500th at 55 s.
- Missing indexes: `projects.forked_from_project_id` (sequential-scan on every delete), `projects.created_by`, `project_metadata.team`, `project_metadata.product_area`, composite `(status, updated_at DESC)`.

**Mockups:**

### 1. Loading skeletons & filter-change states (`scale-loading-skeletons.html`)

Three transitional states, three different tools.

- **A — Today (`LoadingLine` on empty grid):** Visual lie of nothingness, then a hard pop-in.
- **B — Skeleton grid only:** Predicts grid shape; on filter change still throws away cached cards.
- **C — Skeleton + `placeholderData: keepPrev`:** Cold load shows skeletons; filter change dims the existing cards 45 % with a "Refreshing for #mobile…" banner; load-more shows skeletons at the tail only.

**Decision:** Ship **C**. Cost is ~one React Query option + a banner element. Until paginated lists land, **B** alone is a cheap interim. The current `LoadingLine` stays for in-page status messages — it's just no longer the only loading affordance for the grid.

### 2. Pagination vs. infinite scroll vs. "Load more" (`scale-pagination-vs-infinite.html`)

Three patterns at a 1,247-result catalog.

- **A — Numbered paginator:** Familiar, deep-links to page N, but scroll resets on every page change. Doesn't match the "wall of work" feeling.
- **B — Infinite scroll:** Browsing feels effortless, but refresh / share / back loses position. Footer becomes unreachable. Conflicts with `nuqs` URL-state.
- **C — "Load more" + count:** Manual append; `?limit=120` grows on click. Footer stays reachable; URL captures position.

**Decision:** Ship **C**. It's the only one that satisfies the URL-as-memory constraint we already commit to with `nuqs`. The "60 of 1,247" affordance also doubles as a perceived-perf artifact — it tells the user the catalog is big without requiring them to scroll into a wall. We can layer a true infinite-scroll auto-trigger later if measurement says the click is friction; the URL/cursor state survives that change.

### 3. Search-as-you-type — five states (`scale-search-as-you-type.html`)

Today's search is `ILIKE %term%` with no debounce. Typing "platform" runs 8 sequential scans.

- **States covered:** idle, typing/debouncing (input dirty, URL not yet updated), fetching (server in flight), results (with the dirty-input dim removed), no-result (with typo-distance suggestions like "Did you mean *platform*?").
- **Mechanics:** 200 ms debounce, dim-and-pulse for "input dirty but URL not yet updated", `placeholderData: keepPrev` so the previous results stay rendered while the next request runs.
- **Index strategy:** `pg_trgm` GIN index on the searchable columns past ~5,000 rows; before that, `ILIKE` is fine.

**Decision:** Ship the debounce + dim-and-pulse + `keepPrev` combination as a single PR. Defer `pg_trgm` until measured row counts justify it.

### 4. Rollout plan (`scale-performance-plan.html`)

The plan view of the assessment — what we're doing about scale, in what order, and what each phase buys us. Three phases ordered by leverage and cost.

- **Phase 1 — Cheap & now** (~3 PRs, 1–2 days each): skeleton grid + `placeholderData: keepPrev`, 200 ms search debounce + dim-pulse, cap the per-card stagger, card hover prefetch, missing indexes (one migration: `forked_from_project_id`, `created_by`, `project_metadata.team`, `project_metadata.product_area`, composite `(status, updated_at DESC)`), compress the cloud icon assets. None require new endpoints. Together they pre-empt the "feels broken" experience at ~300–500 projects without touching the architecture. Unlocks: catalog comfortable up to ~1,000 projects.
- **Phase 2 — Medium** (~4 PRs, 2–4 days each): cursor pagination on `/api/projects` (the keystone — the rest of Phase 2 builds on it), fix the N+1 sidecar over-fetch by pushing `(project_id, version_id)` filters into SQL, replace the catalog-fetch-for-Related on the detail page with `GET /api/projects/:id/related`, server-side filtering for the 6 client-side filters (`personas`, `jtbds`, `surfaces`, `category`, `release`, `topic`, `crossCloud`), separate facets endpoint for filter counts, switch card covers to `next/image`. Unlocks: catalog comfortable up to ~10,000 projects.
- **Phase 3 — Larger reshape** (gated by measurement): `pg_trgm` GIN index for search past ~5,000 rows, virtualize the grid past ~1,000 rendered cards, materialized `project_card_view`, image CDN in front of the Bucketeer proxy. Each only earns its keep past a measured threshold; mention them now so the team knows what's *after*, not *during*.

**Sequencing rationale:** Phase 1 first because the cost is hours and the leverage is enormous. Phase 2 is the architectural reshape, sequenced internally by dependency (pagination is the keystone). Phase 3 is gated by Phase 2's measurement plan — we don't ship `pg_trgm` until row count or query latency justifies it. Within each phase, items are independent and can ship in parallel.

**Measurement plan:** one number per phase captured before/after on a deployed Heroku build (not local). Phase 1: time-to-stable-grid on filter change (target: < 250 ms perceived) and search keystrokes per network request (target: 1, down from 8). Phase 2: gallery payload gzipped (< 50 KB per page), detail-page FCP on cold deep-link (< 1.5 s on Fast 3G), per-version sidecar over-fetch ratio (< 1.1× rows fetched vs. rendered, down from ~5×). Phase 3 triggers: search p95 > 200 ms or row count > 5,000 → ship `pg_trgm`; ≥ 1,000 cards in DOM with measurable scroll jank → ship virtualization; any forks parent crosses 50 forks → re-evaluate forks-strip pagination.

**Explicitly deferred (and why):** virtualize the grid right now (only earns its keep past ~1,000 cards in DOM; Phase 1's stagger cap + Phase 2's pagination defer that crossover); switch DBs (no measured signal points there — slow paths are "we wrote the query badly" or "we fetched too much"); optimistic create/fork (writes return in ~200 ms today, defer until Phase 3 measurement says otherwise); replace React Query (`placeholderData: keepPrev` + `useInfiniteQuery` cover Phase 1 and Phase 2 entirely); server-side rendering (AGENTS.md is explicit: "Always use Client Components"; hover prefetch + smaller payloads close most of the SSR gap); read-side denormalization before Phase 2 (adds write-path complexity; revisit only if Phase 2 measurement still shows joins as the bottleneck).

**Decision:** Phase 1 PRs land first as three independent ships (skeleton + keepPrev → search debounce → indexes migration). Phase 2 starts with cursor pagination as PR #4 — the keystone the rest of Phase 2 leans on. Don't pre-build any Phase 3 work; the measurement plan tells us when each item is needed.

---

## Actions Menu — Delete Clarity (`actions-menu-delete-clarity.html`)

**Problem:** Once per-version delete shipped (PR following #30), the kebab on the project page started showing two destructive items in identical visual treatment — "Delete v07" and "Delete project." The blast radius is dramatically different (one prototype version vs. the entire gallery item with all its versions, story snapshots, contributors, links), but the menu doesn't say so. Users have to read carefully to tell the two apart.

**Options explored:**
- **0 — Current (flat list):** Both items in destructive red, no separation. Cheap, but they read as peers.
- **1 — Divider + section labels:** Group by scope ("This version (v07)" / "Project") with a divider in between. Same red on both, but structure does the work.
- **2 — Severity tiers:** Soft rose for version delete, full destructive red for project delete. Pure color signal — fragile for a11y.
- **3 — Icons signal scope:** Clock-arrow glyph on version delete, trash on project delete. Adds redundancy, but our menus are otherwise iconless.
- **4 — Danger zone (tinted footer):** GitHub-style — project delete sits in a tinted-red footer area with a "Danger zone" eyebrow and "(all versions)" tail.
- **5 — Full-bleed destructive footer:** Project delete is a solid-red button stripe at the menu bottom. Boldest and most alarmist; easy to misclick when reaching for version delete above.
- **6 — Submenu drilldown:** Single "Delete…" item opens a submenu where the user picks scope. Forces deliberate choice; costs an extra click; clumsy on touch.
- **7 — Trailing scope tag:** Each destructive row gets a right-aligned scope chip ("v07" / "all"). Smallest change, but "all" is ambiguous without surrounding cues.

**Decision:** **Variant 4 (Danger zone with tinted footer).** Three reasons: (1) physically separating project-delete with both color tint and a section label gives the strongest non-color signal that this is the bigger action; (2) the "(all versions)" parenthetical is a literal answer to "what does this affect?"; (3) the GitHub/Linear/GitLab "Danger zone" pattern is already in users' muscle memory. Variant 1 is the runner-up if the tint feels too loud once we see it in the page chrome. Avoid Variant 5 — the inverted-button treatment fights the kebab's quiet register and invites misclicks.

---

## JTBD Library — Sourced from R&I Job Domains (`jtbd-library-from-rni.html`)

**Problem:** The Gallery's JTBD library is hand-curated from a one-off PDF and a few internal conversations. Salesforce R&I now maintains a per-cloud catalog of Job Domains and Main Jobs (May 2026 compilation: 11+ cloud/industry sources, 200+ Job Domains, hundreds of Main Jobs). Three things break with the current approach: (1) when R&I refreshes a cloud's domains we have no way to ingest the changes; (2) our list and theirs drift, so a project tagged with our "JTBD" can't be cross-referenced against their research; (3) every cloud invents its own term — the same idea is "JTBD" to us, "Job Domain" to most R&I sources, and the 3-level industries (Health, Manufacturing, Automotive, Public Sector, Energy & Utilities) add a "Function" wrapper above it.

**Mapping rule explored:**
- R&I **Job Domain** → Gallery **JTBD** (the top-level browseable card). Stable identity; medium granularity; aligns with how teams actually scope work.
- R&I **Main Job (sometimes labeled "JTBD" in source decks)** → nested **Sub-Job** on the JTBD detail page. Too granular to be the primary browse surface.
- R&I **Function** (Sales, Service, Marketing for 3-level industries) → string field on the JTBD, used for breadcrumb display only — not a separate browseable node. Reason: only some sources have it; modeling it would create an empty level for everyone else.
- R&I **Sector** (e.g. Health → Provider/Payer/Pharma) → not modeled. Reason: it's an industry-vertical concept, orthogonal to "what work is being done." Re-introduce later if the catalog grows large enough that browsing demands it.

**Surfaces explored:**
- **Source manager (`/admin/jtbds/sources`):** Table of every R&I source with status pills — Synced, Refresh available, 3 Domains undefined, Never imported. Per-row Re-import / Review diff / Connect actions. Surfaces Marketing Cloud as having a refresh ready (R&I noted it's about to be refreshed) and Life Sciences MedTech as partially populated (R&D / Quality / Clinical not yet defined in source).
- **Refresh diff modal:** Walks through Marketing Cloud's hypothetical refresh — 5 → 7 Domains, with side-by-side diff (2 New, 2 Renamed, 1 Dropped, 3 Kept) and an impact column showing how many projects reference the dropped one. Renames keep their projects via a stable `source_external_id`; drops require a relink prompt.
- **Library view (`/admin/jtbds`):** Grouped by cloud, reuses the existing `.jtbd-row` pattern from `admin-personas-jtbds.html`. Provenance badges per row — "imported 2 days ago" / "View source" deep-link / "draft (not in source)" for hand-added entries. Filter for "shows projects but no longer in source" (the relink queue).
- **Mapping diagram:** Visual showing both the flat shape (Sales: Domain → Main Job) and the 3-level shape (Health: Function → Domain → Main Job) collapsing into the same Gallery model. Demonstrates that Function is a label, not a node.
- **Schema additions:** `jtbds` gains `source_id`, `source_external_id`, `aliases[]`, `cloud`, `function`, `last_imported_at`, `import_status`. New tables `jtbd_sources` (per-cloud connection record with URL + last-fetch timestamp) and `jtbd_main_jobs` (the nested Sub-Job rows). Drafts and imports coexist via `import_status`.

**Decision:** **Adopt R&I Job Domain as the JTBD source of truth, with Function as a string label rather than a hierarchy level.** Rationale: (1) R&I owns the research, owns the refresh cadence, and is the authoritative voice on what these jobs are — having two systems of record guarantees drift; (2) Function-as-label preserves the breadcrumb signal ("Sales → Account Planning") without inventing an empty layer for the 6+ sources that don't have one; (3) Sector deferred until catalog volume forces it. UI keeps the term "JTBD" because that's what the rest of the app already uses — the rename happens at the data layer, not the user-facing layer. Next step before building: confirm with R&I that we can subscribe to refreshes (right now we can only re-import on demand) and decide whether MedTech's "not yet populated" Domains should be hidden or surfaced as draft.

---

## Follow + Slack Distribution Model (`follow-and-slack-digests.html`)

**Problem:** Gallery work is "publish and forget" today. A team posts a v3 with a meaningful change, and unless someone happens to revisit the page they never see it. The signal-to-noise problem isn't visibility (the grid shows it) — it's *push*. Three constituencies need different things from the same activity stream: a designer who collaborated wants every thoughtful update, a stakeholder wants a weekly roll-up of "things I should know about," and a working group wants relevant new work to land in their channel automatically. A single notification dropdown can't serve all three without becoming noise for everyone.

**Three primitives explored:**
- **Personal Follow** (per-user, per-project): the familiar "watch" affordance. Adds the project to a "Following" feed and gates Slack DMs / digest inclusion. Tier-default: high-tier events (new version, contributor change, deletion warning) → real-time DM; mid-tier (story snapshot, persona/JTBD change) → weekly digest; low-tier (view counts, non-content edits) → silent.
- **Channel Follow** (per-Slack-channel, per-project): a Block Kit card posted to a channel that auto-updates when the project changes. Replaces the "I'll @mention this team every time something ships" muscle. Posting is gated by a slash command (`/foundry follow <project> in #channel`) so only people in the channel can subscribe it.
- **Watchtower** (per-user, per-saved-query): subscribe to the *predicate* rather than the asset. "All Health Cloud work involving the Care Coordinator persona" or "Every project tagged JTBD: Triage Case." Volume-class auto-throttling (low/med/high based on backfill simulation) prevents an over-broad query from turning into a firehose.

**Seven surfaces explored:** split-button + scope picker on the detail page (Personal vs. Channel vs. Watchtower in one menu), grid card chip showing "Following" state, Slack DM per-event with quick-react actions (mute, view, unfollow), Slack channel post with thread-attached version diff, weekly digest email/DM grouped by project, slash command surface (`/foundry follow`, `/foundry digest`, `/foundry watchtowers`), and a notification settings table per user.

**Schema additions:** four new tables (`follows` with `target_type`/`target_id` polymorphism, `activity_events` with `tier` and `idempotency_key`, `watchtowers` with `query_json` + `volume_class`, `deliveries` for outbox/retry), three columns on `users` (`slack_user_id`, `notification_defaults`, `digest_timezone`).

**Decision:** **Ship the three primitives in a four-phase sequence — Personal Follow + activity events first (Phase 1), Slack DM delivery second (Phase 2), Channel Follow + slash command third (Phase 3), Watchtower last (Phase 4).** Rationale: (1) the three primitives are not three projects — they share the activity-event spine and the delivery outbox, so building them in sequence reuses 80% of the plumbing; (2) Personal Follow stand-alone delivers value on day one (a Following feed + email digest) without Slack at all, which de-risks the integration; (3) Slack as the *primary* push surface (vs. email-first) reflects how the actual users live — they're already in Slack all day, so meeting them there earns more reads per ping than email; (4) Watchtower goes last because the volume-class throttling design needs real activity-event volume to calibrate. Risks documented inline include notification fatigue (mitigated by tier defaults + per-channel mute), watchtower fan-out (mitigated by volume class auto-throttle to digest-only beyond a threshold), Slack rate limits (mitigated by outbox + idempotency keys), and channel-spam concerns (mitigated by slash-command gate so only members can subscribe).

---

## Pilot Splash Gating (`pilot-splash.html`)

Goal: gate the gallery behind a brief welcome that sets pilot expectations *before* people see content. Three things to convey in every option: (1) this is a pilot — bugs are likely; (2) feedback goes in `#xf-gallery-pilot` via the `/feedback` workflow; (3) content will be wiped before production launch.

Five framings explored, ordered loosest-to-tightest on friction:

1. **Marquee takeover** — full-bleed dark welcome matching the gallery hero. Three labeled facets, single primary CTA. Low friction, brand-forward. Risk: easy to dismiss without absorbing.
2. **Modal over dimmed gallery** — light dialog with the gallery blurred behind it. Compact list of three "must-knows" and a Slack link. Reduces wall-feel by previewing the destination. Same dismissal risk as any modal.
3. **Acknowledgement checklist (gated)** — three explicit checkboxes; the "Enter" button stays disabled until all three are ticked. Highest comprehension. Best when the "wipe before launch" point genuinely matters and a surprised user is a bad outcome. Tradeoff: can feel legalistic without warm copy.
4. **Two-column briefing** — left column = state of the world (rough edges, content wipe), right column = what to do (Slack channel + 3-step participation guide). Treats feedback mechanics as a first-class panel, not a footnote. Needs a stacked mobile variant.
5. **Two-step wizard** — splash split into two beats (rough edges → feedback). Each step has a single focal point. Onboarding-flow polish. Justified for high-stakes audiences (SLT, execs); over-engineered for a small internal pilot.

**Pending decisions:**
- Pick a direction (1–5).
- Once-only vs. on-every-visit (recommend once-only, with a help-menu re-open).
- Final copy + Slack channel name + workflow command (`#xf-gallery-pilot` / `/feedback` are placeholders).
- Whether to pair the splash with a persistent in-app banner (e.g. small "PILOT — feedback in #xf-gallery-pilot" strip) for ongoing awareness.

**Why a splash at all:** the alternative is a banner inside the gallery, which most users will tune out. A one-time gate forces the three core points into view without becoming a chronic annoyance.

### Mobbin-style restyle of Option 1 (`pilot-splash-mobbin.html`)

User picked Option 1 (marquee takeover) and asked to see it restyled in the visual language of mobbin.com. Same structure, different palette + typography:

- **Background:** warm cream (`#f5f1ea`) instead of dark navy
- **Headline:** Inter, 64px, weight 600, tight tracking. A single rust-colored word ("in pilot") carries the emphasis — no italic, no serif
- **Icon bubbles:** earthy low-saturation tints (terracotta, plum, rust) on white cards instead of translucent neon-on-dark
- **CTA:** black pill on cream — same shape as the original, inverted contrast
- **Borders:** ~5–8% opacity throughout; depth comes from soft shadows and tonal contrast, not lines

Earlier explorations included a Cormorant Garamond serif headline with an italicized accent word, and a faded "gallery peek" strip below the fold. Both were dropped: the italic + serif felt out of step with the rest of the type system, and the peek strip pulled focus from the message.

### Final direction: Option 1 layout + cream palette (`pilot-splash-light.html`)

After landing on Option 1's layout and the Mobbin exploration's palette, this mockup is the merge point: the original Option 1 typography, sizes, copy, and structure (geometric sans headline at 56px, three labeled facets, primary + secondary CTA), with the cream background, white cards, earthy icon bubbles, and black pill primary CTA from the light treatment. No serif, no italic, no gallery peek. This is the candidate to wire up.

Tradeoff: the cream/editorial aesthetic departs from the gallery's dark hero. If we go this direction, the splash and the gallery will feel like distinct moments — that's actually fine for a one-time gate (it signals "you're not in the gallery yet"), but it's a deliberate choice we should confirm before building.

### XF logo placement options (`pilot-splash-logo-placements.html`)

Once the splash was implemented, we explored where the XF maze mark should sit on the page. The asset is a white-outlined maze-style XF on transparent — converted to dark ink via `filter: invert(1)` so it reads on the cream background. Four placements, each rendered as a full browser-frame stage with the existing splash content (headline, lede, three facet cards, CTAs):

- **A · Hero mark above the headline** (96px tall, centered) — most reverent treatment. Reads as "this is the Experience Foundry" before any words land. Risk: stacks vertical real estate; pushes the lede further down.
- **B · Top-left lockup with wordmark** (26px logo + "Experience Foundry" wordmark) — anchors brand without competing with the headline. Familiar app-shell pattern. Risk: implies a navigable shell on a page that has none, and adds a second instance of the word "Experience Foundry" near the headline.
- **C · Watermark behind the headline** (540px, 7% opacity, centered behind the title) — atmospheric; the mark becomes texture rather than a logo. Best when we want brand presence without brand assertion. Risk: at low opacity it can read as a printing artifact; needs a confident size to feel intentional.
- **D · Bottom-right wax-seal** (130px, 35% opacity, rotated -12°) — editorial, signature-like. Treats the mark as a sign-off rather than a header. Risk: most stylized of the four; reads as "branding moment" which may be at odds with the splash's matter-of-fact tone.

Each variant is followed by a vibe / risk / best-when block, with an at-a-glance comparison table at the bottom. Awaiting a pick before we apply one to `experience-foundry/src/components/pilot-splash/pilot-splash.tsx`.

### Pilot page (`pilot-page.html`, `pilot-page-splash-link.html`, `pilot-page-profile-menu.html`)

After the splash shipped, we wanted a place users could go to see *what we already know about* (so they can avoid duplicate reports) and *what's coming next* (so they can set expectations against a moving roadmap). Three mockups together show the page and how to reach it.

**The page itself** — a standalone route at `/pilot` with two stacked sections:

- **Known issues** — rows with severity dots (major / annoying / minor), short title, longer detail, and a reported date. Hierarchy is severity-first so the worst stuff floats up. Not a bug tracker — it's a "we know about this" acknowledgement page that points to Slack for new reports.
- **What's next** — rows with status pills (in progress / queued / shipped). "Shipped" rows stay visible so users see velocity and recognize fixes against bugs they may have flagged. Soft green pill keeps shipped distinct from active work.

The page reuses the gallery topbar (brand left, profile right) so it feels native — not a marketing detour. Single 880px column. A "Last updated" timestamp under the lede signals this is a living page. Bottom of the page mirrors the splash with a Slack callout: "Don't see your issue? Drop it in #experience-foundry-gallery-feedback."

**Why two visual languages (dots for issues, pills for queue):** keeps the two sections from blending visually. Severity is a property of the *thing*; status is a property of *where it is in the workflow* — they shouldn't share treatment.

**Linked from two surfaces:**

1. **Splash** (`pilot-page-splash-link.html`) — a tertiary underlined link below the CTA row: "See known issues & what's next →". Not a third button — that would imply equivalent weight with "Got it" and "Open Slack." Underlined link sits at tertiary, discoverable but quiet. Placement is below CTAs, above the "you'll see this once" footnote, so the hierarchy reads action → action → reference → meta.

2. **Profile menu** (`pilot-page-profile-menu.html`) — a "Known issues" entry inserted between the identity card and the Sign out item. Today the menu only has those two slots, so the new entry visually owns the space above the divider. Soft Salesforce-blue tint + small "Pilot" badge marks it as time-bound — after the pilot ends, drop the tint/badge and either rename ("Changelog") or remove. Treating it as scaffolding signals it's not permanent furniture.

**Open copy question:** "Known issues" vs. "Pilot status." The first is concrete and matches what users come for; the second is broader and matches what the page actually contains (issues + roadmap + recent ships). Decide before wiring.

**Splash footnote update:** the current splash says "Re-open from the help menu anytime" — but there is no help menu. Either update copy to "Re-open from the profile menu," or build a help menu later and move this entry there. Lower-effort path is updating copy.

**Content maintenance:** the rows live in a TypeScript file in the repo (e.g., `src/components/pilot-page/content.ts`), updated via PR. Considered pulling from GitHub Issues (auto-updating, but surfaces issue-tracker language) and from a Google Sheet (easy non-engineer edits, but adds fetch + auth setup). Repo-edit wins for a 2-week pilot — fastest to ship, smallest surface area.

---

## Design Principles Applied

1. **Mockup before coding** — Static HTML mockups let us compare options side-by-side without the overhead of wiring up real data or worrying about interactions.
2. **Start with the content model** — Decisions about layout followed from understanding what information is most/least important to the user at each moment.
3. **Prefer inline over structural** — Adding sidebars, cards, or sections creates new visual weight. When possible, we embed information into existing patterns (pills, chips, tooltips).
