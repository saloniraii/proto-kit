# Flow — Post to Foundry

Assembles an Experience Foundry gallery post from proto-kit's own data, lets the user review and
complete it, and hands off a ready-to-paste package they apply in their already-SSO'd browser. It
covers **creating** a new gallery entry, **updating** the linked one, and **linking** a project to a
pre-existing entry. This is the read/assemble/hand-off companion to
[publish-preview.md](publish-preview.md) — Foundry is where a published prototype gets *showcased*.

**User says:** "post to foundry," "post this to Foundry," "add this to the gallery,"
"share to foundry," "update my foundry entry," "push updates to foundry," "refresh my foundry post,"
"link this to foundry `<url>`," "link this project to Foundry."

> **Claude does not submit anything to Foundry.** Foundry is behind Salesforce SSO and there is no
> browser-automation tool here, so this flow *assembles and hands off* — it never claims a post went
> live. The user pastes the block into Foundry themselves. Never say "I posted it" / "I updated it";
> say "here's the block — paste it into the page I opened."

## What this flow touches — and what it never touches

- It **reads** `project.yaml`, `.claude/execute-state.yaml`, and `git config user.*`, and probes
  `gh-pages` read-only to find the project-branch preview URL.
- The only file it ever **writes** is the root `project.yaml` `foundry:` block (link capture / sync
  date) — and only when the user accepts the offer. It **never commits** that edit; committing is a
  separate [commit-and-push.md](commit-and-push.md) step (hard rule #9).
- It **never** touches `app-shell/`, never opens a PR, never pushes, never writes an SSO secret
  anywhere, and never marks the project `ready_for_review` (that's its own concern).
- Against Foundry it is **read-only** — at most an unauthenticated `curl` reachability probe. No
  credentials, no session cookie, in V1.

## Environment

- `GH_HOST=git.soma.salesforce.com` (export if unset).
- Foundry base URL: `https://experience-foundry-5d759c060763.herokuapp.com`.
  - Create form: `/new`. Read-only entry detail: `/project/<id>`.
- Pages URL root (for the Prototype link): `https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/`.
- macOS is the primary contributor platform; clipboard via `pbcopy` (Linux/WSL: `wl-copy` or `xclip`).

## Why hand-off, not direct submission (the constraints that shape this flow)

These are *why* the flow works the way it does — read them before "fixing" it to post directly.

> **The live form is the source of truth, not the repo.** The deployed `/new` form (verified via
> screenshots, 2026-07-21) is materially richer than `kmanupati/experience-foundry`'s `main` branch
> — the deploy is ahead of the repo. Both `/` and `/new` redirect to SSO (HTTP 307), so the live
> internals can't be read programmatically — but the Quick Fill section publishes its own schema and
> enums (confirmed 2026-07-21), so the contract *is* known. Design against the screenshots + that
> schema, not the repo.

1. **Auth is Salesforce SSO.** Claude can't complete SSO and no browser-automation tool is available
   here, so it cannot submit on the user's behalf. The flow assembles; the user pastes.
2. **Foundry has a native "Quick Fill with AI" affordance** ("Generate form data using Claude or
   Cursor," directly under Title) — purpose-built for this flow. It accepts a **JSON object matching a
   published schema** (Step 2: "paste the generated JSON here… the form will auto-fill"). Generating
   that JSON is the **primary** hand-off — see [Quick Fill hand-off](#quick-fill-hand-off) for the
   confirmed schema, enums, and rules.
3. **Images & Video are REQUIRED** ("first image is the cover"). Claude can't carry images through a
   copy-paste or a JSON payload, so **every** post/update needs a manual in-browser image step. The
   flow must always say so and never imply a post is complete without it.
4. **"Links" is a repeater** ("+ Add Link"), so an entry *can* hold multiple links — but we
   deliberately feature **only the primary project branch (`p/<project>`) `base` preview** as the
   Prototype link and let proto-kit's own project index page remain the rev browser. We don't fan
   revs out into multiple links in V1.
5. **Update = full replace (PUT /api/projects/<id>), not PATCH**, and requires the Foundry id. In the
   hand-off model an update means "open the entry and re-apply the changed fields" — see
   [Future: direct submission](#future-direct-submission) for the designed-in upgrade path.

## The `foundry:` link (in `project.yaml`)

The core model is **one proto-kit project ↔ at most one Foundry gallery entry**. The link is
recorded in the project's root `project.yaml`, git-tracked so it travels with the project across
clones and contributors:

```yaml
foundry:
  id: "<foundry project id>"          # the id from the /project/<id> URL
  url: "https://experience-foundry-5d759c060763.herokuapp.com/project/<id>"
  last_synced: "2026-07-21"           # YYYY-MM-DD of the last create/update hand-off
```

- **Present (`foundry.id` set)** → the project is already linked → **update mode**.
- **Absent** → **create mode** (or **link mode** if the user is pasting an existing entry's URL).
- "Selecting which Foundry entry to update" is achieved by *being on that project branch* — there is
  no SSO listing and no free-form id-picking for routine updates.

Writing this block is always **offered, never forced**, and never committed by this flow.

## Use cases

| UC | When | What the flow does |
|---|---|---|
| **Create** | "post this to Foundry" and the project has **no** `foundry:` link | Assemble → review → hand off the `/new` URL + a **Quick Fill JSON object** to paste. Afterward, offer to capture the link (paste the resulting `/project/<id>` URL). |
| **Update** | "update my Foundry entry" / "push updates" and the project **has** a `foundry:` link | Re-assemble from current data → review, **flagging what changed since `last_synced`** → hand off the `/project/<id>` URL + the **full** Quick Fill JSON (update is a full replace). Then bump `last_synced`. |
| **Link** | "link this project to Foundry `<url>`" | Parse `/project/<id>` from the pasted URL, validate the shape, offer to write the `foundry:` block. Then it behaves as Update. This is the **only** place a URL is pasted to establish the link. |

Out of scope for V1: listing/browsing arbitrary Foundry projects (SSO-gated), delete, image-upload
automation, and fanning revs out into multiple Links — the repeater *allows* it (constraint #4) but
we feature the project branch only and let proto-kit's project index page remain the rev browser.

## Step sequence

### 1. Branch-shape gate

`current=$(git symbolic-ref --short HEAD)`. Resolve identity exactly as
[publish-preview.md](publish-preview.md) does:

- `p/<project>` → `project` is the segment after `p/`.
- `rev/<project>/<user>/<rev>` → `project` is the 2nd segment.
- `main`, `u/*`, `bootstrap/*`, anything else → **refuse plainly**: *"Foundry posts come from a
  project you're working on, not from `main`/a tooling branch. Say 'work on `<project>`' first, then
  'post to Foundry'."*

The Prototype link always features the **project branch**, so the project identity is what matters
here even when the user happens to be on a rev branch.

### 2. Read sources

- Root `project.yaml` — including any existing `foundry:` block.
- `.claude/execute-state.yaml` — `current_project`, `projects.<project>.*`, `recent_flows`.
- `git config user.name` / `git config user.email`.

### 3. Determine mode

- `project.yaml` has `foundry.id` → **update mode**.
- No `foundry:` link **and** the user's message contains a Foundry `/project/<id>` URL → **link
  mode**: extract the id, validate it matches `…/project/<id>` against the Foundry base URL, then
  **offer** to write the `foundry:` block. Once written, continue as update mode.
- No `foundry:` link otherwise → **create mode**.

### 4. Preview gate (warn-but-allow)

The Prototype link features the **primary project-branch (`base`) preview**. Compute it
deterministically:
`https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/<project>/base/`

Confirm a `base` publish actually exists — don't trust `execute-state.yaml`'s `last_published_urls`
alone (it records whatever was published *last*, which may be a rev, not `base`):

```
git fetch origin gh-pages
git ls-tree --name-only "origin/gh-pages:<project>"        # look for a base/ entry
```

- `base/` present → use the computed URL as the Prototype link.
- `base/` absent (only rev previews, or nothing published) → **warn, but allow**: *"We point the
  Foundry Prototype link at the project's main preview — but `<project>` hasn't published its project
  branch yet. Want me to walk you through 'publish preview' from the project branch first? (A rev-only
  publish won't fill this in.) Or I can leave the Prototype link blank for now and you add it later."*
  Proceed with a blank/placeholder link if the user insists.

### 5. Pre-fill

Build the [field map](#field-map) — auto-fill everything derivable from the sources in step 2 plus
the Prototype URL from step 4. In **update mode**, treat the values captured at `last_synced` as the
baseline so step 7 can flag what changed.

### 6. Ask only for gaps

Use `AskUserQuestion`. Ask **only** for what can't be inferred — everything derivable is *shown in
the review*, not re-asked. The gaps:

- **Title** — *always confirmed*, even though it's pre-filled from `name`. `name` can be terse or
  slug-like, and the gallery title is public-facing. Offer: keep `<name>` as the title, or type a
  more human-readable one.
- **Clouds** — from the fixed enum: sales, service, marketing, commerce, field-service, industries,
  slack, tableau, platform, data, revenue-cloud, mulesoft. Suggest from `tags`/`description`; confirm.
- **Category** — Release or Vision. **Default Release.**
  - **Conditional follow-up:** if **Release**, ask for a **Release Number or Month** (e.g. "262" or
    "August" — some teams ship monthly). If **Vision**, skip the release question entirely.
- **Surface** (Lightning · Mobile · Headless · Slack · Setup) and **Design Status** (Gathering Info ·
  First Draft · Fully Defined · Refined · Final) — suggest a best guess (Surface from enabled
  `app_shells`; Design Status from `project.yaml` `status`) and confirm.
- **Job Performers** (personas) and **Jobs to be Done** — offer best-effort guesses from
  `tags`/`description`; the user edits.
- Any **required field** still missing (e.g. Contributors, if git identity + `team[]` yielded
  nothing).

Title is the one deliberate exception to "don't re-ask derivable fields," because it's public-facing.

### 7. Review (the final check before hand-off)

Present the complete post **field-by-field, in the live form's visual order**, tagging each value:

- `[auto]` — pulled from proto-kit data.
- `[you provided]` — from step 6.
- `[blank]` — intentionally empty (e.g. a link with no matching artifact).
- `[add in browser]` — **always** shown for **Images & Video** (required, can't auto-carry). Never
  present a post as complete-once-pasted; the cover image is a manual step every time.
- **update mode only:** `[changed]` — differs from the last synced value; show old → new so the
  user sees the diff.

This is the "final ask for review before publishing." Wait for approval.

### 8. Hand-off

On approval, produce the package. **The primary path is a Quick Fill JSON object** — build it against
the confirmed schema in [Quick Fill hand-off](#quick-fill-hand-off):

- **Create:** generate the full JSON, copy it to the clipboard, and tell the user: open `/new` →
  expand **Quick Fill with AI** → paste into **Step 2** → the form auto-fills → then add a cover image
  and fill Jobs to be Done / Impact in the browser → **Publish to Gallery**.
- **Update:** regenerate the **full** JSON from current data (Foundry's update is a full replace) and
  point the user at `/project/<id>`; if the detail page offers no Quick Fill paste, they re-apply the
  changed fields by hand. Note in the review which fields changed since `last_synced`.

Copy the JSON with `pbcopy` (fall back to `wl-copy`/`xclip`; a missing clipboard tool is non-fatal —
also print it). **Always** state what the JSON can't carry — **Images & Video (required — add a cover
in the browser)**, plus **Jobs to be Done** and **Impact** (not in the schema) — and that **Claude did
not submit**: the user pastes, adds the image, fills the extras, and clicks Publish.

**Fallback:** if Quick Fill isn't available, emit the human-readable per-field block (live-form order)
instead.

### 9. Capture / refresh the link

- **Create mode:** after hand-off, offer — *"Once you've saved it in Foundry, paste the gallery URL
  (the `…/project/<id>` one) and I'll remember it for next time."* On paste, parse the id and
  **offer** to write `project.yaml` `foundry: {id, url, last_synced: <today>}`.
- **Update mode:** offer to bump `foundry.last_synced` to today.
- Writing `project.yaml` is *offered*, not automatic; **committing is a separate
  [commit-and-push.md](commit-and-push.md) step** (hard rule #9). Tell the user the edit is staged in
  their working tree and they can "commit and push" when ready.

### 10. Update state + report

Append a `recent_flows` entry to `.claude/execute-state.yaml`:

```yaml
- flow: post-to-foundry
  mode: create            # create | update | link
  project: "<project>"
  rev: "<current branch>"
  foundry_id: "<id or null>"
  preview_url: "<the base preview URL or null>"
  at: "<YYYY-MM-DD>"
```

Do **not** mark the project `ready_for_review` — that's a separate concern.

## Field map

Maps each **Quick Fill JSON key** (the [schema](#quick-fill-hand-off)) to its proto-kit source.
Pre-fill everything derivable; ask for the rest (step 6); leave non-schema fields for the browser.

| JSON key | Auto-fill from | Notes |
|---|---|---|
| `title` | `project.yaml` → `name` | **Always confirm** (step 6) — `name` can be slug-like; offer a more human-readable title. |
| `visibility` | default `"public"` | UI toggle "Shared" = `"public"`; confirm. |
| `description` | `project.yaml` → `description` | rich-text HTML ok. |
| `links.prototype` | project-branch `base` preview `.../<project>/base/` | the core bridge. Single string ⇒ **primary branch only** (constraint #4). Verify `base/` exists (step 4). |
| `links.{feedback,v2mom,prd,deck,video,figma,github}` | `project.yaml` `artifacts[]` best-effort | `video`→`video`, `doc`→`prd`/`deck` by label, figma→`figma`; else `""`. |
| `clouds` | ask (suggest from `tags`/`description`) | enum: sales · service · marketing · commerce · field-service · industries · slack · tableau · platform · data · revenue-cloud · mulesoft. Never invent values. |
| `jobPerformers` | best-effort from `tags`/`description`; else ask | **max 5**; must match gallery taxonomy — unknowns dropped on import. |
| `category` | ask — **default Release** | Release → set `release`; Vision → omit it. |
| `release` | ask **only if Release** | e.g. "262" / "August". |
| `topics` | `project.yaml` → `tags` | **max 8**. |
| `surface` | derive from enabled `app_shells` + confirm | enum: Lightning · Mobile · Headless · Slack · Setup (lex-slds→Lightning, slack→Slack). |
| `designStatus` | map `project.yaml` `status` + confirm | enum: Gathering Info · First Draft · Fully Defined · Refined · Final (draft→First Draft, in_progress→Fully Defined, ready_for_review→Refined). |
| `contributors` | `git config user.name` + `project.yaml` `team[]` | object of role→names for design/pm/engineering/cx/research/content. **Real names only, else `[]`**; git user → best-guess role (default `design`), confirm. |
| `openItems` | `""` / ask | rich-text HTML; don't fabricate. |
| `validationStatus` | `""` / ask | rich-text HTML; ≈ the form's "Design Feedback Loop". |
| `imageUrls` | **`[]`** | we have no image URLs → always `[]`; user uploads a cover in-browser. |

**Not in the schema → manual in-browser (flag every time):** **Jobs to be Done** and **Impact** (on
the form, no Quick Fill key) and **Images & Video** (required; `imageUrls` takes only URLs we lack).

## Quick Fill hand-off

The live `/new` form has a **"Quick Fill with AI — Generate form data using Claude or Cursor"**
section under Title. It's a two-step affordance whose own instructions say *"Paste this into Claude
Code, Claude.ai, or Cursor along with your project details"* — i.e. it is built for exactly this
flow. So the hand-off is: **the flow generates one JSON object matching the schema below; the user
pastes it into Quick Fill Step 2 and the whole form auto-fills.** No per-field copy-paste.

**How the user applies it (state this in the hand-off):**
1. Open `/new`, expand **Quick Fill with AI**.
2. Paste the JSON the flow produced into **Step 2: "Paste the generated JSON here."** The form
   auto-fills once the JSON is valid.
3. **Add a cover image** under Images & Video (required — never in the JSON).
4. Fill **Jobs to be Done** and **Impact** in the browser (not in the schema — see below).
5. Review and click **Publish to Gallery**. (Claude does not submit.)

**The schema the flow generates** (confirmed from the in-app prompt, 2026-07-21 — keys and enums are
exact; don't drift from them):

```json
{
  "title": "string",
  "clouds": ["sales|service|marketing|commerce|field-service|industries|slack|tableau|platform|data|revenue-cloud|mulesoft"],
  "jobPerformers": ["existing gallery role — max 5; unknowns are dropped on import"],
  "category": "Release|Vision",
  "release": "262",                       // only if category = Release
  "visibility": "public|private",         // UI toggle 'Shared' = public
  "description": "string (rich-text HTML ok)",
  "topics": ["keyword — max 8"],
  "surface": "Lightning|Mobile|Headless|Slack|Setup",
  "designStatus": "Gathering Info|First Draft|Fully Defined|Refined|Final",
  "contributors": {
    "design": [], "pm": [], "engineering": [], "cx": [], "research": [], "content": []
  },
  "openItems": "",                        // rich-text HTML; "" if none
  "validationStatus": "",                 // rich-text HTML; "" if none (≈ 'Design Feedback Loop')
  "links": {
    "prototype": "", "feedback": "", "v2mom": "", "prd": "",
    "deck": "", "video": "", "figma": "", "github": ""
  },
  "imageUrls": []                         // real URLs only; we have none → always []
}
```

**Rules the flow must honor when generating** (from Foundry's own critical-rules block):

- `contributors`: **real individual names only**, else `[]`. Never "TBD", team names, or group
  descriptions. Since proto-kit can't classify roles reliably, put `git config user.name` (and any
  `team[]` names) under a best-guess role — default `design` — and confirm; leave the rest `[]`.
- `jobPerformers`: **max 5**, and only roles that exist in the gallery's taxonomy — **unknowns are
  silently dropped on import**, so surface a best-effort guess and let the user correct it in-browser.
- `clouds`: only the 12 enum values above; never invent one.
- `topics`: max 8. `openItems` / `validationStatus`: `""` if unknown — don't fabricate.
- `links.prototype`: the project-branch `base` preview (step 4). `imageUrls`: always `[]` (we have no
  URLs). Other `links.*`: best-effort from `project.yaml` `artifacts[]`, else `""`.

**Fields NOT in the schema → manual in-browser (call these out every time):** **Jobs to be Done** and
**Impact** are on the form but have no Quick Fill key; **Images & Video** are required and only take
URLs we don't have. These never ride along in the JSON.

**Fallback (Quick Fill unavailable):** emit a human-readable per-field block instead, in the live-form
order, for the user to paste field-by-field.

## Hard NOTs

- **Never** claim the post/update was submitted — Claude only assembles and hands off.
- **Never** store or transmit an SSO secret or session cookie in V1.
- **Never** touch `app-shell/`; **never** open a PR; **never** push.
- **Only ever *offer*** to edit `project.yaml` (the `foundry:` block) — never commit it silently.
- Against Foundry, stay **read-only** — an unauthenticated reachability `curl` at most.
- **Never** mark the project `ready_for_review` from this flow.

## Success criteria

- The user gets a complete, reviewed Foundry post (create) or a changed-fields block + entry URL
  (update), on their clipboard and printed.
- The Prototype link is the project-branch (`base`) preview URL, or an explicitly-accepted blank.
- Only-derivable fields were shown, not re-asked; title, clouds, category (+ conditional release),
  surface, and design status were confirmed; **Images & Video were flagged as a required in-browser
  step**.
- If a link was captured, `project.yaml` has a well-formed `foundry:` block **staged, not committed**.
- `git status` shows at most that one offered `project.yaml` edit; no PR, no push, `app-shell/`
  untouched, no secret written anywhere.

## Common failures

- **On `main` / a steward branch** — refuse (step 1); ask which project they meant.
- **No project-branch preview yet** — the warn-but-allow gate (step 4). Offer `publish-preview` from
  the project branch; a rev-only publish won't populate `base/`.
- **User pastes a non-`/project/<id>` URL in link mode** — don't write a malformed `foundry:` block.
  Say the URL doesn't look like a Foundry entry detail page (`…/project/<id>`) and ask them to open
  the entry and copy the address-bar URL.
- **Update with unknown changes** — if there's no `last_synced` baseline (link was captured but never
  synced), skip the `[changed]` diff and hand off the full JSON, noting the update is a full replace.
- **User asks Claude to "just post it" directly** — explain plainly: Foundry is behind SSO and there's
  no browser automation here, so you generate the Quick Fill JSON and they paste it into the form.
  Point at [Future: direct submission](#future-direct-submission) for the eventual no-paste path.
- **Quick Fill rejects the JSON / a field doesn't stick** — the form auto-fills only on **valid** JSON
  matching the schema. Re-check enum spelling (`clouds`, `surface`, `designStatus`), that
  `jobPerformers` matches the gallery taxonomy (unknowns are silently dropped), and that `contributors`
  is the role→array object (not a flat list). Regenerate; don't hand-edit the pasted JSON in the form.
- **User expects images to appear** — they never do: `imageUrls` is always `[]` (we have no URLs).
  Restate that the cover image is a manual upload every time.

## Future: direct submission

Designed-in, **not built in V1** (pending contract confirmation and a security review of secret
handling). The live API surface (probed via HTTP verb status codes, all SSO-gated):

- **Create:** `POST /api/projects`
- **Update:** `PUT /api/projects/<id>` (full replace — no PATCH), requires the Foundry id.

An opt-in, **gitignored** `.claude/foundry-session.json` holding a captured session cookie, plus a
confirmed request contract, would let the flow submit/update directly instead of handing off. This
stays unimplemented until (a) the request body contract is confirmed and (b) the SSO-secret handling
is reviewed — the V1 hard NOT against storing a secret holds until then. Cross-reference the "Not yet
specified" pattern in `CLAUDE.md`; treat this the same way — don't half-build it.

Note the nearer-term upgrade is [Quick Fill hand-off](#quick-fill-hand-off), which needs **no** stored
secret (the user stays in their own browser session) — that is the preferred next step over direct
API submission.
