# Flow — Check preview status

Tells the user what previews are currently published and whether each one is actually live,
without publishing anything. This is the read-only companion to
[publish-preview.md](publish-preview.md).

**User says:** "is my preview live?", "is my preview still up?", "what's published for this
project?", "show me my preview links," "check the previews."

> This flow never builds, never commits, never pushes. If the user actually wants to (re)publish,
> that's [publish-preview.md](publish-preview.md).

## Scope

- On a `p/<project>` or `rev/<project>/<user>/<rev>` branch → default to **this project**
  (so a contributor sees every rev of the project they're in, not just their own).
- If the user says "everything" / "all projects" → scope to all projects on `gh-pages`.
- On `main` or a steward branch → ask which project, or default to all.

## Steps

1. `git fetch origin gh-pages`. If `gh-pages` doesn't exist on origin → report "Nothing has been
   published yet — say 'publish preview' from a project or rev branch." and stop.
2. **Enumerate published revs from the branch itself** (the filesystem on `gh-pages` is the source
   of truth — this also surfaces revs the current user didn't author):
   - All projects: `git ls-tree --name-only origin/gh-pages` → top-level dirs (skip `_assets`,
     `.nojekyll`, `index.html`, `manifest.json`, `404.html`).
   - One project: `git ls-tree --name-only "origin/gh-pages:<project>"` → its `<rev>` dirs.
3. For each `<project>/<rev>`, compute the URL deterministically:
   `https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/<project>/<rev>/`
   and probe it:
   `curl -fsSL --max-time 5 -o /dev/null -w "%{http_code}" <URL>`
   - `200` → live.
   - `404` → published in git but not served. Either Pages is still building (recent publish) or
     the project was archived/pruned between branch state and now. Read
     `.claude/execute-state.yaml` `projects.<project>.last_published_at` for context.
   - connection error → run the **two-probe diagnostic** from `publish-preview.md` and report the
     matching network message instead of a per-row status (the problem is the viewer's network,
     not the preview).
4. Optionally enrich each row with `built_at` by reading the rev's manifest from the branch:
   `git show "origin/gh-pages:<project>/<rev>/manifest.json"` (parse `built_at`).
5. Report a small table, the current project first:

   ```
   acme/base               ✓ live   built 2 days ago   https://…/proto-kit/acme/base/
   acme/sbutterfield-r1    ✓ live   built 3 hours ago  https://…/proto-kit/acme/sbutterfield-r1/
   acme/jess-r2            ✗ 404    (archived 3d ago)  https://…/proto-kit/acme/jess-r2/
   ```

6. If exactly one rev matches and the user asked "is *my* preview live," lead with that rev's URL
   and offer to copy it (`pbcopy`).

## Success criteria

- Accurate live/not-live status per published rev, derived from the actual `gh-pages` tree (not a
  cache), with shareable URLs.
- No build, no commit, no push, no PR.

## Common failures

- **`gh-pages` exists but the project has no dir** — report "No previews published for
  `<project>` yet." Don't error.
- **All rows 404 but git shows them** — likely Pages isn't enabled yet, or is still building.
  Point at `publish-preview.md` step 1 (first-run Pages setting) or say "give it a few minutes."
- **`curl` connection failures across the board** — viewer-side network. Emit the two-probe
  diagnostic message; do not mark every preview "down."
