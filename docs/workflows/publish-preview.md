# Flow — Publish a preview

Builds the project's enabled app-shells and publishes them to proto-kit's `gh-pages`
branch so reviewers can click through an interactive preview in the browser. This is
**the bridge until launchpad ships** — no Heroku dyno, no third-party host, just
GitHub Pages on `git.soma.salesforce.com`.

**User says:** "publish preview," "publish a preview," "share this preview,"
"share with the team," "share with `<name>`," "give me a preview link," "get me a
preview URL," "deploy gh-pages," "push the preview," "republish," "update the
preview," "refresh the preview."

Two adjacent requests are **different flows** — do not run this one for them:

- "is my preview live?" / "what's published for this project?" → [check-preview-status.md](check-preview-status.md).
- "unpublish" / "take that preview down" → not built yet (see Common failures).

## What this flow touches — and what it never touches

- It **builds** the app-shells in your working tree, then copies the built output to a
  **separate `gh-pages` branch** checked out in a throwaway worktree at
  `.cache/proto-kit-pages/`. Your project/rev branch is never committed to by this flow.
- Publishing is **not** committing your source (that's [commit-and-push.md](commit-and-push.md))
  and is **not** opening a PR (that's [open-pr.md](open-pr.md)). Per hard rule #9 this flow
  never calls `gh pr create` and never commits your working tree.
- It **never force-pushes.** `gh-pages` is append/merge-only, exactly like `p/*`.
- It only ever pushes to `origin/gh-pages` — never to a project, rev, or app-shell remote.

## Environment

- `GH_HOST=git.soma.salesforce.com` (export if unset).
- Pages URL root: `https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/`.
- Worktree (gitignored): `.cache/proto-kit-pages/`. Build staging (gitignored): `.cache/publish-preview/staging/`.
- macOS is the primary contributor platform; clipboard via `pbcopy` (Linux/WSL: `wl-copy` or `xclip`).

## Pre-flight gates — refuse with a plain explanation if any fail

1. **Branch shape.** `current=$(git symbolic-ref --short HEAD)`. Must be `p/<project>` or
   `rev/<project>/<user>/<rev>`.
   - `main` → refuse: "Previews publish from a project or rev branch, not from `main`. Say 'work on <project>' first."
   - `u/*`, `bootstrap/*`, `feat/*`, anything else → refuse the same way.
2. **Clean working tree.** `git status --porcelain` must be empty. If not, refuse:
   *"You have uncommitted changes. A preview always matches a real commit, so let's commit
   first — say 'commit and push' — then 'publish preview'."* Do **not** commit for them
   (separate flow, separate decision — hard rule #9).
3. **Enabled shells.** Read `project.yaml`; collect shells under `app_shells:` with
   `enabled: true`. If none, refuse and point at `project.yaml`.
4. **npm packages.** Read `.claude/execute-state.yaml` → `machine_ready.npm_packages.status`.
   The preview build (`npm run build:preview`) only pulls public-scope packages, so:
   - `ready` → proceed.
   - `nexus_broken` → the user's Nexus token is dead, but proto-kit needs only public
     packages. Offer the project-scoped public fallback (write `app-shell/<shell>/.npmrc`
     → public npm) or route to [setup-nexus-npm.md](setup-nexus-npm.md), then resume.
   - `unreachable` / `probe_failed` / `missing` → route to
     [setup-nexus-npm.md](setup-nexus-npm.md), then resume here.
5. **Network + Pages reachability.** Read `machine_ready.proto_kit_pages` (populated by the
   SessionStart hook).
   - `ready` or `pending_first_run` → proceed.
   - `corp_network_down` / `git_soma_down` / `repo_access_denied` → re-run the
     **two-probe diagnostic** (below) once in case the network recovered. If it still
     fails, emit the matching row from the failure table and stop.

## Resolve identity

- `project` — for `p/<project>` it is the segment after `p/`; for a rev it is the 2nd
  segment of `rev/<project>/<user>/<rev>`.
- `rev` — `"base"` when on `p/<project>`; otherwise `"<user>-<slug(rev-name)>"`
  (slug: lowercase, non-alphanumerics → `-`, collapse repeats).
- `git_sha=$(git rev-parse --short HEAD)`.

## Step sequence

### 1. First-run check — does `gh-pages` exist on origin?

`git ls-remote --exit-code --heads origin gh-pages`

- **Exists** → go to step 2.
- **Missing** → one-time first-run setup:
  1. `git worktree add --detach .cache/proto-kit-pages`
  2. `git -C .cache/proto-kit-pages checkout --orphan gh-pages`
  3. `git -C .cache/proto-kit-pages rm -rf . >/dev/null 2>&1 || true` (empty the tree)
  4. Create `.cache/proto-kit-pages/.nojekyll` (empty — stops Pages running Jekyll, so
     `_assets/` and dot-prefixed files are served verbatim).
  5. Copy `_template/gh-pages-wrapper/{styles.css,proto-kit-mark.svg,proto-kit-banner.js}`
     into `.cache/proto-kit-pages/_assets/`; copy `404.html`; write a placeholder root
     `index.html` + `manifest.json` (zero projects).
  6. `git -C .cache/proto-kit-pages add -A`
     `git -C .cache/proto-kit-pages commit -m "Initialize gh-pages"`
     `git -C .cache/proto-kit-pages push -u origin gh-pages`
  7. **Surface the one manual step that exists in this whole system:** *"I created the
     `gh-pages` branch and pushed it. The only thing I can't do for you: open Settings →
     Pages on `scg-design-engineering/proto-kit`, set Source to the `gh-pages` branch, and
     Save. Want me to open that page?"* (`gh repo view scg-design-engineering/proto-kit --web`
     then `/settings/pages`).
  8. Continue the publish — the site goes live the moment Pages is enabled.

### 2. Prepare or refresh the worktree

- Not yet a worktree → `git fetch origin gh-pages` then
  `git worktree add .cache/proto-kit-pages gh-pages` (DWIM creates a local tracking branch).
- Already a worktree → `git -C .cache/proto-kit-pages fetch origin gh-pages` then
  `git -C .cache/proto-kit-pages reset --hard origin/gh-pages`.

### 3. Build each enabled, preview-ready shell

A shell is **preview-ready** iff its `app-shell/<shell>/package.json` defines a
`build:preview` script. That script is the **build contract** between the shells and proto-kit:
publishing lives only in proto-kit, so each shell exposes exactly one script that emits a
sub-path-portable `dist/`, and proto-kit decides where it goes. (Durable capability signal —
when the slack PR that adds `build:preview` lands and is pulled into the subtree, slack starts
building automatically with no change here. lex-slds ships it from day one.)

**Per-shell build contract — the differences are encapsulated inside each `build:preview`:**

| Shell | `build:preview` runs | base | routing |
|---|---|---|---|
| lex-slds | `prebuild-icons` + `vite build --mode preview` | `./` | hash (`--mode preview` → `.env.preview` → `VITE_ROUTER_MODE=hash`) so deep links survive on static hosting |
| slack | `tsc -b && vite build` | `process.env.VITE_BASE_PATH ?? './'` | none (no client-side router) |
| ms-teams | (skipped until upstream defines `build:preview`) | — | — |
| spiff | (skipped until upstream defines `build:preview`) | — | — |

proto-kit consumes them **uniformly** — it only needs `dist/`, never how the shell produced it.

For each enabled shell:

- **Not preview-ready** (no `build:preview`) → skip it, record `ok: false` with
  `reason: "not preview-ready"` in the manifest, and tell the user once at the end. Do not
  fail the publish.
- **Preview-ready:**
  - `npm --prefix app-shell/<shell> install` **only if** `app-shell/<shell>/node_modules`
    is missing (first publish in this clone). Use `install`, **not** `ci` — we deliberately
    do not track lockfiles (see `create-new-project.md` §5 + root `.gitignore`), so `ci`
    would fail.
  - `npm --prefix app-shell/<shell> run build:preview` → output in `app-shell/<shell>/dist/`.
  - If the build **errors** (non-zero exit, or `dist/` is empty/missing): **stop the whole
    flow and publish nothing.** Show the last ~20 lines of build output and tell the user to
    fix and re-run. Never publish a manifest that points at a missing shell.

### 4. Stage built output

For each shell that built OK:

- `rsync -a --delete app-shell/<shell>/dist/ .cache/publish-preview/staging/<project>/<rev>/<shell>/`
- **Inject the proto-kit nav banner** into that shell's entry page. The banner is a
  hover-reveal top bar (breadcrumb back to project + rev version-swapper) that overlays the
  live shell without an iframe, so deep links keep working. Append this one line just before
  `</body>` in the shell's `index.html`
  (`.cache/publish-preview/staging/<project>/<rev>/<shell>/index.html`):
  ```html
  <script src="../../../_assets/proto-kit-banner.js"></script>
  ```
  The `../../../` is exact: a shell sits at depth 3 (`<project>/<rev>/<shell>/`), so three
  hops reach the site-root `_assets/`. This depth is the same whether you publish from a
  **rev** branch or a **project** branch — a project-branch publish resolves `<rev>` to the
  literal `base` (see "Resolve identity"), so shells land at `<project>/base/<shell>/`, still
  depth 3. The `base` level is a real directory, never a skipped one. The script is
  self-guarding (`window.__protoKitBanner`) and derives its context from its own URL, so a
  double-inject or an odd SPA route is harmless. If a shell's built `index.html` somehow already contains the line (re-publish of a
  hand-touched tree), do not add a second copy. This is the **only** proto-kit-owned code that
  enters a shell's `dist/`; it changes nothing about how the shell itself was built.

Then:

- Copy `_template/gh-pages-wrapper/rev-index.html` →
  `.cache/publish-preview/staging/<project>/<rev>/index.html`.
- Write `.cache/publish-preview/staging/<project>/<rev>/manifest.json` (schema below).
  `built_at` from `date -u +%Y-%m-%dT%H:%M:%SZ`; author name/email from `git config`;
  `handle` from the `<user>` slug (for `base`, omit author and label it "Project base").

### 5. Auto-prune sweep (archived projects)

Skip if a sweep ran in the last hour (cached in `execute-state.yaml`). Otherwise:

- `git fetch origin '+refs/heads/p/*:refs/remotes/origin/p/*'`
- For each `origin/p/<x>`: `git show origin/p/<x>:project.yaml`, read `status`. Collect any
  with `status: archived`.

### 6. Rsync into the worktree, then prune

- `rsync -a --delete .cache/publish-preview/staging/<project>/<rev>/ .cache/proto-kit-pages/<project>/<rev>/`
  — **`--delete` is scoped strictly to this rev's own directory.** Never run `--delete` at a
  path above `<project>/<rev>/`; that is the one move that could clobber another contributor's
  preview.
- For each archived `<x>` from step 5: `rm -rf .cache/proto-kit-pages/<x>/`.

### 7. Regenerate manifests + landing pages (Claude, from the filesystem)

The filesystem is the single source of truth — there is no separate database, so the index
can never drift from what is actually deployed. After the rsync:

- **Touched project:** list `<rev>/` dirs under `<project>/`, read each `<rev>/manifest.json`,
  write `<project>/manifest.json` and `<project>/index.html` (from `project-index.html`).
  Project `status`/`description`/`owner` come from the most recent `project.yaml` you can read
  for it (the current branch's, or `git show origin/p/<x>:project.yaml`).
- **Root:** list all `<project>/` dirs, read each `<project>/manifest.json`, write root
  `manifest.json` and root `index.html` (from `root-index.html`).
- Ensure the site-root `_assets/` carries every shared asset the templates and the injected
  banner load: `styles.css`, `proto-kit-mark.svg`, and **`proto-kit-banner.js`**. Copy any
  that are missing **or older than** the `_template/gh-pages-wrapper/` source (a stale
  `proto-kit-banner.js` on `gh-pages` would serve old bar chrome to every shell) — this
  self-heals older gh-pages branches. Also ensure `.nojekyll` and `404.html` exist at the root
  (copy from `_template/gh-pages-wrapper/` if missing).

**Write the exact field names in the schemas below.** The landing pages are client-rendered
and read these keys directly; a renamed key (e.g. `project` instead of `name`, or `revisions`
instead of `revs`) renders a blank card whose "Open" link resolves to `href="/"` — a 404. The
templates tolerate the legacy aliases for already-deployed sites, but **new writes MUST use the
canonical keys**, and the step-7.5 gate warns on aliases to keep drift from spreading.

### 7.5. Pre-publish validation gate (automatic — the user need not ask)

**Always run this. Never skip it, never ask permission — it is part of publishing.**
It is offline, dependency-free, and sub-second, so it adds no meaningful latency.

The landing pages are client-rendered from the manifests, and step 7 writes those
manifests by hand — so nothing else verifies that what you just wrote satisfies the
field contract the committed templates read. This gate is that verification. (It exists
because a `name`/`project` field-drift once shipped a site where every "Open" link
resolved to `href="/"` — the git.soma root, a 404.)

Run it against the **staged worktree** (never the live site):

```
node _template/gh-pages-wrapper/validate-site.mjs .cache/proto-kit-pages --json
```

- **Exit 0** → the site is internally consistent. Warnings (if any) are non-blocking;
  mention canonical-schema warnings only if you also had to heal something. **Proceed to step 8.**
- **Exit 1** → **do not push.** The staged tree would render a broken site. Enter the
  **self-heal loop** below. The user did not ask for this and should not have to
  understand it — heal silently, then re-run the gate. Only surface it to the user if a
  heal needs a decision you cannot make, or if two heal attempts do not clear the errors.

If `node` is unavailable (`command -v node` fails), do **not** silently skip: tell the
user "I couldn't run the pre-publish safety check because Node isn't installed, so I'm
holding the publish. Install Node (v18+) or say 'publish anyway' to override." Never push
past a gate you couldn't run without saying so.

#### Self-heal loop (max 2 automated passes, then escalate)

The validator prints one object per problem as `{ "code", "msg" }`. The `msg` is written
for you and already names the fix. Heal by **regenerating from the filesystem** (step 7's
own logic) — never by hand-patching a single field, which just moves the drift. Map each
`code` to an action:

| `code` | What it means | Heal |
|---|---|---|
| `project-no-name` / `rev-no-name` | A manifest entry has no usable name/rev → its card link becomes `href="/"` (the original bug). | Rewrite the **canonical** field: root projects use `name`, project revs use `name`. Regenerate that manifest from the dirs on disk (step 7), not by editing one key. |
| `orphan-dir` | A `<project>/` (or `<project>/<rev>/`) dir exists but no manifest lists it → unreachable from the index. | If it's a real preview, regenerate the parent manifest so it's included. If it's malformed (a shell `dist/` dumped straight into `<project>/` with no `<rev>/` layer and no `manifest.json`), it predates the current layout — ask the user whether to prune it (`rm -rf` that dir in the worktree) or leave it. Never auto-`rm` (hard rule #5/#6 spirit). |
| `project-dir-missing` / `rev-dir-missing` / `shell-dir-missing` | A manifest points at a path that isn't staged → "Open" 404s. | You listed something you didn't stage. Re-run steps 4 + 6 for that rev, or drop the phantom entry and regenerate the manifest from what's actually on disk. |
| `project-manifest-missing` / `rev-manifest-missing` | A dir has an `index.html` but no sibling `manifest.json` → the page shows its "didn't load" fallback. | Regenerate the missing manifest (step 7) from the dirs beneath it. |
| `root-manifest-shape` / `*-unparseable` | Malformed or invalid JSON. | Re-emit that manifest from step 7's logic. Validate your JSON before writing. |
| `shell-no-path` / `shell-no-index` | An `ok:true` shell has no `path`, or the built dir has no `index.html`. | The shell build produced no entry point. Re-check step 3's build output for that shell; if it genuinely didn't build, mark it `ok:false` with a `reason` instead of `ok:true`. |
| `missing-scaffold` | `_assets/` file (`styles.css`, `proto-kit-mark.svg`, `proto-kit-banner.js`), `.nojekyll`, or `404.html` absent at the site root. | Copy from `_template/gh-pages-wrapper/` (step 7's last bullet — the self-healing copy). A missing `proto-kit-banner.js` means every shell's nav-bar `<script>` 404s. |
| `shell-no-banner` (warning) | An `ok` shell's `index.html` has no `proto-kit-banner.js` `<script>` — it opens fine but with no back-to-project / version chrome. | Non-blocking. Re-inject the one line from step 4 (append before `</body>` in that shell's `index.html`). Common on shells published before the banner existed; re-publishing that rev heals it. |
| `template-drift` (warning) | A deployed `index.html` differs from the current template — usually just predates a template update. | Non-blocking. To refresh an older project's chrome, re-copy the matching template over its `index.html`. Skip if the user only asked to publish their own rev. |

After healing, **re-run the gate**. Clear → proceed to step 8. If still failing after **two**
automated passes, stop and show the user the remaining `msg` lines plainly, with what you
tried — this is the systematic-debugging "3+ attempts = question the architecture" backstop.
Do not push a site the gate rejects.

- `git -C .cache/proto-kit-pages add -A`
- `git -C .cache/proto-kit-pages commit -m "Publish <project>/<rev> from <git_sha>"`
- `git -C .cache/proto-kit-pages pull --rebase origin gh-pages`
- `git -C .cache/proto-kit-pages push`
- Push rejected? `pull --rebase` and `push` **once more**. Because every publish writes only
  inside its own disjoint `<project>/<rev>/` directory, a concurrent publisher's commit
  rebases cleanly — no force-push, no stomping. Still rejected after the retry → failure-table
  "push rejected" message.

### 9. Update state + report

- `.claude/execute-state.yaml`: set `projects.<project>.last_published_at`,
  `last_published_rev`, `last_published_urls.{rev,shells.*}`; bump
  `projects.<project>.publishes_this_session`; append a `recent_flows` entry.
- Print the **post-deploy report** (below) and copy the rev URL to the clipboard
  (`pbcopy`; fall back to `wl-copy`/`xclip`; missing clipboard tool is non-fatal — the URL is
  also printed).

## Per-rev `manifest.json`

```json
{
  "schema_version": 1,
  "project": "acme",
  "rev": "sbutterfield-explore-nav",
  "branch": "rev/acme/sbutterfield/explore-nav",
  "git_sha": "ae4d5097",
  "built_at": "2026-05-29T18:42:00Z",
  "author": { "handle": "sbutterfield", "name": "Shawn Butterfield", "email": "..." },
  "shells": [
    { "id": "lex-slds", "label": "Lex (LWC + SLDS)", "path": "lex-slds/", "ok": true },
    { "id": "slack", "label": "Slack", "path": "slack/", "ok": false, "reason": "not preview-ready" }
  ]
}
```

Project- and root-level manifests are derived from these (see step 7).

## Derived `manifest.json` schemas — write these keys exactly

These are the contract the landing-page templates read. The step-7.5 gate enforces them.
**Canonical keys are required for new writes; the parenthesised aliases are tolerated only so
already-deployed sites still render.**

### Root `manifest.json` (site root — read by `root-index.html`)

```json
{
  "schema_version": 1,
  "generated_at": "2026-05-29T18:42:00Z",
  "projects": [
    {
      "name": "acme",                                    // REQUIRED. (alias: project) — the card title AND the link href; if absent the link is href="/" → 404
      "status": "in_progress",                           // draft | in_progress | ready_for_review | archived
      "owner": "sbutterfield@salesforce.com",
      "rev_count": 2,                                     // integer; the template also derives this from revs.length if omitted
      "last_published_at": "2026-05-29T18:42:00Z"         // ISO-8601; newest rev's build time
    }
  ]
}
```

### Project `manifest.json` (`<project>/manifest.json` — read by `project-index.html`)

```json
{
  "schema_version": 1,
  "project": "acme",
  "status": "in_progress",
  "description": "One-paragraph project description (from project.yaml).",
  "owner": "sbutterfield@salesforce.com",
  "last_published_at": "2026-05-29T18:42:00Z",
  "revs": [                                              // REQUIRED array. (alias: revisions)
    {
      "name": "base",                                    // REQUIRED. (alias: rev) — the card title AND the link href; "base" sorts first
      "branch": "p/acme",
      "last_built_at": "2026-05-29T18:42:00Z",           // (alias: built_at)
      "author": { "handle": "sbutterfield", "name": "Shawn Butterfield", "email": "..." },  // omit/null for base
      "shells": [ { "id": "lex-slds", "label": "Lex (LWC + SLDS)", "path": "lex-slds/", "ok": true } ]
    }
  ],
  "foundry": {...},         // OPTIONAL: Merge from docs/foundry-assets/<project>/loom.json if exists
  "gallery": {...},         // OPTIONAL: Merge from loom.json if exists
  "clouds": [...],          // OPTIONAL: Merge from loom.json
  "surfaces": [...],        // OPTIONAL: Auto-detect from enabled shells OR merge from loom.json
  "topics": [...],          // OPTIONAL: Merge from loom.json
  "designStatus": "...",    // OPTIONAL: Merge from loom.json
  "contributors": {...}     // OPTIONAL: Merge from loom.json
}
```

**Merging loom.json data:**
When building the project manifest, if `docs/foundry-assets/<project>/loom.json` exists, merge its Foundry-related fields into the project manifest so the project page can render the Foundry details panel and the "Publish to Foundry" button can generate the Quick Fill JSON.

**Auto-detecting surfaces:**
If `loom.json` exists and has `surfaces` populated, use those values. Otherwise, auto-detect from `project.yaml` enabled shells:
- `lex-slds: {enabled: true}` → add `"Lightning"` to surfaces
- `slack: {enabled: true}` → add `"Slack"` to surfaces
- `ms-teams: {enabled: true}` → add `"MS Teams"` to surfaces (pending Foundry enum update)

## Post-deploy report

```
✅ Preview published — acme / sbutterfield-explore-nav

  Per-rev landing page (now in your clipboard):
    https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/acme/sbutterfield-explore-nav/

  Direct shell links (deep-linkable — paste these for a specific shell):
    • lex-slds  →  https://…/acme/sbutterfield-explore-nav/lex-slds/

  Project index (all revs of acme):
    https://…/acme/

  Slack message template (say "copy slack message" to put it on your clipboard):
    > Preview of the *acme* prototype, rev `sbutterfield-explore-nav`:
    > https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/acme/sbutterfield-explore-nav/
    > _Salesforce-internal — needs the corp network (ZScaler) + access to git.soma. Use the
    > address-bar URL to share a specific screen; it preserves deep links._

  Build: ae4d5097 · lex-slds ✓ · slack — not preview-ready yet · 2026-05-29 11:42
```

- If the user's phrase named a person ("share with Eddie", "show Sona this"), start the Slack
  template with `Hey @Eddie — ` instead of the generic line.
- If a shell was skipped (not preview-ready), say so plainly on the `Build:` line; don't hide it.

## The two-probe diagnostic

Used by this flow (on any `git.soma`-reaching failure) and by the SessionStart hook. Pick the
message that matches **what was actually observed** — never guess "are you on VPN?"

1. Public reachability: `curl -fsS --max-time 4 -o /dev/null https://www.salesforce.com/`
2. `git.soma` reachability: `curl -fsS --max-time 4 -o /dev/null https://git.soma.salesforce.com/`
3. Only if 1+2 pass and the failure was repo-specific:
   `curl -fsS --max-time 4 -o /dev/null https://git.soma.salesforce.com/scg-design-engineering/proto-kit`

| Observed | What Claude says |
|---|---|
| Both 1 + 2 fail | "I can't reach the Salesforce corp network. Check that ZScaler is running and connected — its tray icon should be solid, not red. If it looks fine, your connection may be flapping; try reconnecting ZScaler." |
| 1 passes, 2 fails | "Your corp network is up, but `git.soma.salesforce.com` isn't responding — usually a transient outage. Wait a couple of minutes and try again; if it persists, check [status.it.salesforce.com](https://status.it.salesforce.com)." |
| 1 + 2 pass, 3 is 404/403 | "I can reach `git.soma`, but not `scg-design-engineering/proto-kit` from here. Either your `gh` auth expired (`gh auth status --hostname git.soma.salesforce.com`) or you don't have repo access yet — ask the team owner to add you." |
| `gh-pages` missing on origin | "This is the first publish for proto-kit — I'll create the `gh-pages` branch and walk you through the one-time Pages setting." (→ step 1 first-run) |
| Pushed OK, URL still 404s | "Your push went through, but GitHub Pages is still building. First build can take ~5 min, re-publishes ~30s. I'll print the URL — give it a moment and reload. Still 404 after 5 min? Ping `#help-git-soma`." |
| `npm install` 401s | (auto-route to setup-nexus-npm.md) "Your Nexus npm credentials need refreshing — let me set those up first, then I'll resume." |
| Shell build fails | "The `<shell>` build failed — looks like an error in the prototype. I'm publishing nothing this run. Here's the tail: `<…>`. Fix it and say 'publish preview' again." |
| Push rejected after retry | "Two people published at the same instant and my retry didn't land. Try once more — say 'publish preview'." |
| Pre-publish gate failed (step 7.5) | (heal silently per the self-heal loop; don't push) If it can't be cleared in 2 passes: "I ran the pre-publish safety check and it found something that would render a broken preview: `<msg>`. I tried to fix it automatically but couldn't fully — here's what I attempted. Want me to try `<X>`?" |
| `node` not installed (gate can't run) | "I couldn't run the pre-publish safety check because Node isn't installed, so I'm holding the publish rather than shipping something I can't verify. Install Node (v18+), or say 'publish anyway' to override." |

## Hard NOTs

- Never `gh pr create` (hard rule #9).
- Never push anywhere but `origin/gh-pages`.
- The app-shells ship **no `deploy` script** (publishing lives only in this flow), so there is
  nothing inside a shell that would force-push `gh-pages`. This flow itself only ever does normal
  fast-forward pushes to `origin/gh-pages` — never a force-push.
- Never `rsync --delete` above `<project>/<rev>/`.
- Never `rm -rf` a project directory whose `project.yaml` status is not `archived`.
- Never commit to the user's `p/<project>` or `rev/...` branch (artifacts live only in the
  `.cache/proto-kit-pages/` worktree on `gh-pages`).
- Never push to `gh-pages` without the step-7.5 gate passing (exit 0). A push is the one
  irreversible-ish step (it's what users see); the gate is cheap insurance against shipping a
  broken index. If you couldn't run the gate, say so — don't push silently past it.

## Success criteria

- A `<project>/<rev>/` tree exists on `gh-pages` with each preview-ready shell's `dist/`
  contents and a regenerated `index.html` + `manifest.json`.
- Root and project landing pages list the new rev; manifests match the filesystem exactly.
- **The step-7.5 validation gate passed (exit 0) against the staged worktree before the push.**
- The rev URL is printed and on the clipboard; nothing was force-pushed; no PR was opened; the
  user's source branch has no new commits from this flow.

## Common failures

- **"unpublish my preview" / "take it down."** Not built for V1. Say: *"I haven't built an
  unpublish flow yet. You can set this project's `project.yaml` to `status: archived` and the
  next publish from any project will sweep it. Want me to flip it?"*
- **Worktree already exists from a prior run** — reuse it (`fetch` + `reset --hard
  origin/gh-pages`); don't `git worktree add` a second time.
- **`npm --prefix … run` resolves a script's relative path oddly** — if `prebuild-icons` or
  similar can't find `scripts/`, fall back to a single scoped subshell
  `( cd app-shell/<shell> && npm run build:preview )`. This is a build command, not a git op,
  so it does not trip hard rule #8.
- **User is on `main`** — refuse (gate 1). Ask which project they meant.
